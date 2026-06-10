import { supabase } from "@/integrations/supabase/client";

export const ECOMAH_SETTING_KEY = "ecomah_api_key";

const LEGACY_ECOMAH_KEYS = [
  "fraud_checker_api_key",
  "fraud_checker_api_secret",
  "sms_api_key",
  "sms_sender_id",
  "sms_base_url",
  "sms_balance_endpoint",
  "sms_send_endpoint",
  "sms_number_param",
  "sms_message_param",
];

export async function saveEcomahApiKey(apiKey: string) {
  const trimmedKey = apiKey.trim();

  const { error } = await supabase
    .from("app_settings")
    .upsert(
      {
        key: ECOMAH_SETTING_KEY,
        value: trimmedKey,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );

  if (error) throw error;

  const { error: cleanupError } = await supabase
    .from("app_settings")
    .delete()
    .in("key", LEGACY_ECOMAH_KEYS);

  if (cleanupError) throw cleanupError;

  return trimmedKey;
}

export async function deleteEcomahApiKey() {
  const { error } = await supabase
    .from("app_settings")
    .delete()
    .eq("key", ECOMAH_SETTING_KEY);

  if (error) throw error;
}