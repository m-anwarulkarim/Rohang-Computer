import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ECOMAH_BASE = "https://api.ecomah.com";

const sanitizeSmsText = (value: string) =>
  value.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s{2,}/g, " ").trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    const { action, api_key, number, message, reason: smsReason, sent_by_admin } = await req.json();

    // Helper: get ecomah API key from app_settings
    const getApiKey = async () => {
      const { data } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "ecomah_api_key")
        .maybeSingle();
      return data?.value || null;
    };

    // ─── Save API Key ───
    if (action === "update_keys") {
      if (!api_key) {
        return new Response(JSON.stringify({ error: "API Key required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { error } = await supabase
        .from("app_settings")
        .upsert({ key: "ecomah_api_key", value: api_key, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (error) throw error;

      // Clean up old SMS settings
      await supabase.from("app_settings").delete().in("key", [
        "sms_api_key", "sms_sender_id", "sms_base_url", "sms_balance_endpoint",
        "sms_send_endpoint", "sms_number_param", "sms_message_param",
        "fraud_checker_api_key", "fraud_checker_api_secret",
      ]);

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Delete Key ───
    if (action === "delete_keys") {
      await supabase.from("app_settings").delete().eq("key", "ecomah_api_key");
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Check Balance ───
    if (action === "check_balance") {
      const ecomahKey = await getApiKey();
      if (!ecomahKey) {
        return new Response(JSON.stringify({ error: "API key not configured" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const res = await fetch(`${ECOMAH_BASE}/manage-external-api`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check_balance", api_key: ecomahKey }),
      });
      const text = await res.text();
      let balanceData;
      try { balanceData = JSON.parse(text); } catch { balanceData = { raw: text }; }

      return new Response(JSON.stringify({ success: true, balance: balanceData }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Send SMS ───
    if (action === "send_sms") {
      const ecomahKey = await getApiKey();
      if (!ecomahKey) {
        return new Response(JSON.stringify({ error: "SMS API not configured" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!number || !message) {
        return new Response(JSON.stringify({ error: "Number and message required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const safeMessage = sanitizeSmsText(message);

      const res = await fetch(`${ECOMAH_BASE}/sms-api`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ecomahKey,
        },
        body: JSON.stringify({ action: "send_sms", number, message: safeMessage }),
      });

      const text = await res.text();
      let smsResult;
      try { smsResult = JSON.parse(text); } catch { smsResult = { raw: text }; }

      const isSuccess = res.ok && smsResult?.success === true;

      // Log SMS — skip silent reasons (e.g. internal OTPs that should not appear in admin logs)
      const SILENT_REASONS = new Set(["monthly_cost_otp"]);
      if (!SILENT_REASONS.has(String(smsReason || ""))) {
        const { error: logError } = await supabase.from("sms_logs").insert({
          phone: number,
          message: safeMessage,
          reason: smsReason || "manual",
          result: smsResult,
          status: isSuccess ? "sent" : "failed",
          sent_by_admin: sent_by_admin || null,
        });
        if (logError) console.error("Failed to log SMS:", logError);
      }

      return new Response(JSON.stringify({ success: isSuccess, result: smsResult }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
