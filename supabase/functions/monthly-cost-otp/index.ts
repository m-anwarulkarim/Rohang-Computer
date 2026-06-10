import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const OTP_RECIPIENT = "01410136900";
const BN_MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function generateOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);

  // Auth check (any admin/moderator with valid JWT)
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Verify role
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "moderator"]);
  if (!roles || roles.length === 0) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const { action, year, month, otp_code, total_amount } = body;
    const requesterName = user.email?.split("@")[0] || "Admin";

    // ─── Send OTP ───
    if (action === "send_otp") {
      if (!year || !month) {
        return new Response(JSON.stringify({ error: "year and month required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Invalidate any existing unused OTPs for this month
      await supabase
        .from("monthly_cost_otps")
        .update({ used_at: new Date().toISOString(), used_by_name: "superseded" })
        .eq("year", year).eq("month", month).is("used_at", null);

      const code = generateOtp();
      const { error: insErr } = await supabase
        .from("monthly_cost_otps")
        .insert({ year, month, otp_code: code, requested_by_name: requesterName });
      if (insErr) throw insErr;

      const monthLabel = `${BN_MONTHS_EN[month - 1]} ${year}`;
      const amt = total_amount != null ? ` | Amount: BDT ${Number(total_amount).toFixed(2)}` : "";
      const message = `Ecomah Operating Cost Payment OTP: ${code} | Month: ${monthLabel}${amt}`;

      // Send via existing sms-api function
      const smsRes = await supabase.functions.invoke("sms-api", {
        body: { action: "send_sms", number: OTP_RECIPIENT, message, reason: "monthly_cost_otp", sent_by_admin: requesterName },
      });

      // Console log for debug
      console.log(`[monthly-cost-otp] OTP for ${monthLabel}: ${code} (requested by ${requesterName})`);

      return new Response(JSON.stringify({
        success: true,
        sent_to: OTP_RECIPIENT,
        debug_otp: code, // visible in browser console for debug
        sms_result: smsRes.data,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ─── Verify OTP & mark paid ───
    if (action === "verify_otp") {
      if (!year || !month || !otp_code) {
        return new Response(JSON.stringify({ error: "year, month, otp_code required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: otps } = await supabase
        .from("monthly_cost_otps")
        .select("id, otp_code")
        .eq("year", year).eq("month", month).is("used_at", null)
        .order("created_at", { ascending: false }).limit(1);

      if (!otps || otps.length === 0 || otps[0].otp_code !== String(otp_code).trim()) {
        return new Response(JSON.stringify({ success: false, error: "Invalid OTP" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Mark OTP used
      await supabase.from("monthly_cost_otps")
        .update({ used_at: new Date().toISOString(), used_by_name: requesterName })
        .eq("id", otps[0].id);

      // Mark month paid
      const { error: payErr } = await supabase
        .from("monthly_operating_costs")
        .upsert({
          year, month, is_paid: true,
          paid_at: new Date().toISOString(),
          paid_by: user.id,
          paid_by_name: requesterName,
        }, { onConflict: "year,month" });
      if (payErr) throw payErr;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
