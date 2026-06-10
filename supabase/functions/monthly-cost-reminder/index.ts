import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const REMINDER_RECIPIENT = "01915140153";
const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const HOSTING_RATE_PER_VISITOR = 0.0236;

// Compute what total_cost should be for a fully-elapsed past month
async function computeFinalMonthTotal(supabase: any, year: number, month: number): Promise<number> {
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = new Date(Date.UTC(year, month, 0, 23, 59, 59));
  // Full-month period (previous month always elapsed by reminder time)

  const { count } = await supabase
    .from("visitors")
    .select("*", { count: "exact", head: true })
    .gte("first_visit_at", monthStart.toISOString())
    .lte("first_visit_at", monthEnd.toISOString());

  const hosting = Math.round((count || 0) * HOSTING_RATE_PER_VISITOR * 100) / 100;
  const fraud = 320; // full month
  return Math.round((hosting + fraud) * 100) / 100;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);

  try {
    // Current date in BST (UTC+6)
    const now = new Date();
    const bstNow = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    const bstDay = bstNow.getUTCDate();

    // HARD GUARD #1: Only run on the 1st of the month (BST)
    if (bstDay !== 1) {
      return new Response(JSON.stringify({ skipped: true, reason: "not_first_of_month", bst_day: bstDay }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Determine the previous month (BST)
    let prevYear = bstNow.getUTCFullYear();
    let prevMonth = bstNow.getUTCMonth(); // 0-indexed current month → previous month (1-12)
    if (prevMonth === 0) { prevMonth = 12; prevYear -= 1; } // Jan → Dec last year

    // Check existing record
    const { data: existing } = await supabase
      .from("monthly_operating_costs")
      .select("is_paid, last_reminder_sent_at")
      .eq("year", prevYear).eq("month", prevMonth).maybeSingle();

    if (existing?.is_paid) {
      return new Response(JSON.stringify({ skipped: true, reason: "already_paid" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // HARD GUARD #2: Never repeat — if any reminder was ever sent for this month, skip
    if (existing?.last_reminder_sent_at) {
      return new Response(JSON.stringify({
        skipped: true,
        reason: "already_sent_once",
        last_sent: existing.last_reminder_sent_at,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Compute amount
    const totalAmount = await computeFinalMonthTotal(supabase, prevYear, prevMonth);
    const monthLabel = `${EN_MONTHS[prevMonth - 1]} ${prevYear}`;
    const message = `Reminder: Ecomah operating cost for ${monthLabel} (BDT ${totalAmount.toFixed(2)}) is unpaid. Please mark as paid in the admin panel.`;

    // Send SMS via sms-api
    const smsRes = await supabase.functions.invoke("sms-api", {
      body: { action: "send_sms", number: REMINDER_RECIPIENT, message, reason: "monthly_cost_reminder", sent_by_admin: "system" },
    });

    // Upsert with rate-limit timestamp
    await supabase.from("monthly_operating_costs").upsert({
      year: prevYear,
      month: prevMonth,
      last_reminder_sent_at: now.toISOString(),
    }, { onConflict: "year,month" });

    return new Response(JSON.stringify({
      success: true,
      sent_to: REMINDER_RECIPIENT,
      month: monthLabel,
      amount: totalAmount,
      sms_result: smsRes.data,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    console.error("[monthly-cost-reminder] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
