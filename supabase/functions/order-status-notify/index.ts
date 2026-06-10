// 🔒 DO_NOT_MODIFY_START — order-status-notify edge function (SMS + Push notifications)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface NotifyPayload {
  order_id: string; // UUID
  new_status: string;
  old_status?: string;
}

const sanitizeSmsText = (value: string) =>
  value.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s{2,}/g, " ").trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const { order_id, new_status, old_status }: NotifyPayload = await req.json();
    if (!order_id || !new_status) return json({ error: "order_id and new_status required" }, 400);

    // Skip if same status
    if (old_status === new_status) return json({ skipped: true });

    // Fetch order details
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, order_id, phone, customer_name, total_amount, tracking_code, consignment_id, pre_date, visitor_id, visitor_profile_id")
      .eq("id", order_id)
      .maybeSingle();

    if (orderErr || !order) return json({ error: "Order not found" }, 404);

    // Fetch notification toggle settings + custom messages
    const { data: toggleSettings } = await supabase
      .from("app_settings")
      .select("key, value")
      .in("key", [
        "sms_on_pending", "sms_on_no_response", "sms_on_confirmed", "sms_on_entry_done",
        "sms_msg_pending", "sms_msg_no_response", "sms_msg_confirmed", "sms_msg_entry_done",
      ]);
    const toggleMap: Record<string, string> = {};
    toggleSettings?.forEach((s: any) => { toggleMap[s.key] = s.value; });
    const isOn = (key: string) => toggleMap[key] === undefined ? true : toggleMap[key] === "true";
    const getMsg = (key: string, fallback: string) => toggleMap[key] || fallback;

    // Determine SMS message
    let smsMessage: string | null = null;
    let smsReason: string | null = null;
    let sendSms = false;

    // Push notification message
    let pushMessage: string | null = null;

    const orderId = order.order_id;
    const total = order.total_amount;
    const TRACKING_BASE_URL = "https://steadfast.com.bd/t/";
    const trackingLink = order.tracking_code ? `${TRACKING_BASE_URL}${order.tracking_code}` : null;

    // Helper to replace variables in custom messages
    const replaceVars = (msg: string) =>
      msg.replace(/\{order_id\}/g, orderId)
         .replace(/\{total\}/g, String(total))
         .replace(/\{tracking_link\}/g, trackingLink || "");

    switch (new_status) {
      case "pending":
        smsMessage = replaceVars(getMsg("sms_msg_pending", `${orderId} অর্ডার সফল হয়েছে, টোটাল ${total} টাকা। ধন্যবাদ! - Shikder Seeds`));
        smsReason = "order_created";
        sendSms = isOn("sms_on_pending");
        pushMessage = `আপনার ${orderId} অর্ডার সফলভাবে গৃহীত হয়েছে!`;
        break;

      case "no_response":
      case "good_but_no_response":
      case "busy":
        smsMessage = replaceVars(getMsg("sms_msg_no_response", `আপনাকে কল করে পাওয়া যায়নি, অনুগ্রহ করে 01915140153 নাম্বারে যোগাযোগ করুন`));
        smsReason = "no_response";
        sendSms = isOn("sms_on_no_response");
        pushMessage = `আপনাকে কল করে পাওয়া যায়নি, অনুগ্রহ করে 01915140153 নাম্বারে যোগাযোগ করুন।`;
        break;

      case "confirmed":
        smsMessage = replaceVars(getMsg("sms_msg_confirmed", `অভিনন্দন! অর্ডারটি কনফার্ম হয়েছে। টোটাল ${total} টাকা।`));
        smsReason = "order_confirmed";
        sendSms = isOn("sms_on_confirmed");
        pushMessage = `অভিনন্দন! আপনার ${orderId} অর্ডারটি কনফার্ম হয়েছে!`;
        break;

      case "entry_done":
        smsMessage = replaceVars(getMsg("sms_msg_entry_done", `যেকোনো প্রয়োজনে মেসেজ করুন- shikderseeds.com/help`));
        smsReason = "courier_entry";
        sendSms = isOn("sms_on_entry_done");
        pushMessage = trackingLink
          ? `আপনার অর্ডার ${orderId} কুরিয়ারে হস্তান্তর হয়েছে। ট্র্যাকিং: ${trackingLink}`
          : `আপনার অর্ডার ${orderId} কুরিয়ারে হস্তান্তর করা হয়েছে।`;
        break;

      default:
        break;
    }

    const results: Record<string, unknown> = {};
    const pushSentSuccessfully = false;

    // ─── Send SMS ───
    if (smsMessage && sendSms && order.phone && !pushSentSuccessfully) {
      try {
        const { data: keyRow } = await supabase
          .from("app_settings")
          .select("value")
          .eq("key", "ecomah_api_key")
          .maybeSingle();

        const ecomahKey = keyRow?.value;
        const safeSmsMessage = sanitizeSmsText(smsMessage);

        if (ecomahKey) {
          const res = await fetch("https://api.ecomah.com/sms-api", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-api-key": ecomahKey },
            body: JSON.stringify({ action: "send_sms", number: order.phone, message: safeSmsMessage }),
          });
          const text = await res.text();

          let smsResult;
          try { smsResult = JSON.parse(text); } catch { smsResult = { raw: text }; }

          const isSuccess = res.ok && smsResult?.success === true;

          // Log SMS
          await supabase.from("sms_logs").insert({
            phone: order.phone,
            message: safeSmsMessage,
            reason: smsReason || "status_change",
            result: smsResult,
            status: isSuccess ? "sent" : "failed",
          });

          results.sms = { sent: isSuccess, fallback: true };
        } else {
          results.sms = { sent: false, reason: "SMS not configured" };
        }
      } catch (e) {
        console.error("SMS send error:", e);
        results.sms = { sent: false, error: String(e) };
      }
    } else if (pushSentSuccessfully) {
      results.sms = { skipped: true, reason: "Push notification sent instead" };
    }

    return json({ success: true, results });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return json({ error: msg }, 500);
  }
});
// 🔒 DO_NOT_MODIFY_END
