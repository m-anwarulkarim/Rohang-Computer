import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ECOMAH_BASE = "https://api.ecomah.com";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
// v3: force redeploy

const normalizePhone = (value: string) => value.replace(/\D/g, "").slice(-11);

const hasCacheableFraudData = (payload: any) => {
  if (!payload || typeof payload !== "object" || payload.error) return false;

  const totalOrders = Number(
    payload.total_orders
      ?? payload.total_parcels
      ?? payload.courierData?.summary?.total_parcels
      ?? payload.courierData?.summary?.total_parcel
      ?? 0,
  );
  const totalReceived = Number(
    payload.total_received
      ?? payload.total_delivered
      ?? payload.courierData?.summary?.successful_deliveries
      ?? payload.courierData?.summary?.success_parcel
      ?? 0,
  );
  const hasCourierBreakdown = Array.isArray(payload.courier_breakdown) && payload.courier_breakdown.length > 0;
  const hasLegacyCouriers = Array.isArray(payload.courierData?.couriers) && payload.courierData.couriers.length > 0;
  const hasMessage = typeof payload.message === "string" && payload.message.trim().length > 0;

  return hasCourierBreakdown || hasLegacyCouriers || totalOrders > 0 || totalReceived > 0 || typeof payload.success_rate === "number" || hasMessage;
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const getApiKey = async () => {
    const { data } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "ecomah_api_key")
      .maybeSingle();
    return data?.value || null;
  };

  const fetchAndCacheFraudData = async (phone: string, apiKey: string) => {
    const res = await fetch(`${ECOMAH_BASE}/fraud-checker`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({ action: "check", phone }),
    });

    const text = await res.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      result = { raw: text };
    }

    const resultData = result?.data || result;
    if (hasCacheableFraudData(resultData)) {
      await supabase
        .from("fraud_data")
        .upsert({
          phone,
          fraudchecker_data: resultData,
          updated_at: new Date().toISOString(),
        }, { onConflict: "phone" });
    }

    return resultData;
  };

  try {
    const url = new URL(req.url);
    let body: any = {};
    try {
      const text = await req.text();
      if (text) body = JSON.parse(text);
    } catch { body = {}; }
    const action = body.action || url.searchParams.get("action");
    const api_key = body.api_key || url.searchParams.get("api_key");
    const phone = body.phone || url.searchParams.get("phone");
    const limit = body.limit || url.searchParams.get("limit");

    if (action === "update_key") {
      if (!api_key) return json({ error: "API Key required" }, 400);

      const { error } = await supabase
        .from("app_settings")
        .upsert({ key: "ecomah_api_key", value: api_key, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (error) throw error;

      await supabase.from("app_settings").delete().in("key", [
        "fraud_checker_api_key", "fraud_checker_api_secret",
        "sms_api_key", "sms_sender_id", "sms_base_url", "sms_balance_endpoint",
        "sms_send_endpoint", "sms_number_param", "sms_message_param",
      ]);

      return json({ success: true });
    }

    if (action === "delete_key") {
      await supabase.from("app_settings").delete().eq("key", "ecomah_api_key");
      return json({ success: true });
    }

    if (action === "backfill_pending") {
      const ecomahKey = await getApiKey();
      if (!ecomahKey) return json({ error: "E-COMAH API key not configured" }, 400);

      const batchLimit = Math.min(Math.max(Number(limit) || 40, 1), 100);
      const { data: pendingOrders, error } = await supabase
        .from("orders")
        .select("phone, created_at")
        .eq("is_deleted", false)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(batchLimit * 2);
      if (error) throw error;

      const uniquePhones = Array.from(new Set((pendingOrders || [])
        .map((row: any) => normalizePhone(row.phone || ""))
        .filter((value: string) => value.length === 11)))
        .slice(0, batchLimit);

      const results: Array<{ phone: string; status: string; detail?: string }> = [];
      for (const targetPhone of uniquePhones) {
        try {
          const payload = await fetchAndCacheFraudData(targetPhone, ecomahKey);
          results.push({
            phone: targetPhone,
            status: hasCacheableFraudData(payload) ? "cached" : "skipped",
            detail: payload?.error || payload?.message || undefined,
          });
        } catch (error) {
          results.push({
            phone: targetPhone,
            status: "failed",
            detail: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }

      return json({
        success: true,
        total: uniquePhones.length,
        cached: results.filter((item) => item.status === "cached").length,
        skipped: results.filter((item) => item.status === "skipped").length,
        failed: results.filter((item) => item.status === "failed").length,
        results,
      });
    }

    if (action === "check" || action === "force_check") {
      const normalizedPhone = normalizePhone(phone || "");
      if (normalizedPhone.length !== 11) return json({ error: "Phone number required" }, 400);

      if (action === "check") {
        const { data: cached } = await supabase
          .from("fraud_data")
          .select("fraudchecker_data, updated_at")
          .eq("phone", normalizedPhone)
          .maybeSingle();

        if (cached?.fraudchecker_data) {
          const age = Date.now() - new Date(cached.updated_at).getTime();
          const stale = age > CACHE_TTL_MS;
          return json({ success: true, data: cached.fraudchecker_data, cached: true, stale });
        }
      }

      const ecomahKey = await getApiKey();
      if (!ecomahKey) return json({ error: "E-COMAH API key not configured" }, 400);

      const resultData = await fetchAndCacheFraudData(normalizedPhone, ecomahKey);
      return json({ success: true, data: resultData, cached: false, stale: false });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return json({ error: msg }, 500);
  }
});
