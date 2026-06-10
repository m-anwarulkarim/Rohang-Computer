-- Enable pg_net extension for HTTP calls from triggers
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Update auto_flag_message to call notify-critical-flag for critical keywords
CREATE OR REPLACE FUNCTION public.auto_flag_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  kw RECORD;
  has_critical boolean := false;
  critical_keyword text := '';
  sender_name text := '';
  supabase_url text;
  service_key text;
BEGIN
  FOR kw IN SELECT keyword, severity FROM public.flagged_keywords
  LOOP
    IF position(lower(kw.keyword) in lower(NEW.message)) > 0 THEN
      INSERT INTO public.message_flags (message_id, keyword, severity)
      VALUES (NEW.id, kw.keyword, kw.severity);
      
      IF kw.severity = 'critical' AND NOT has_critical THEN
        has_critical := true;
        critical_keyword := kw.keyword;
      END IF;
    END IF;
  END LOOP;

  -- If critical keyword found, send push notification via edge function
  IF has_critical THEN
    -- Get sender name
    SELECT COALESCE(name, phone) INTO sender_name
    FROM public.visitor_profiles
    WHERE id = NEW.sender_id
    LIMIT 1;

    -- Get Supabase URL and service key from vault or env
    supabase_url := current_setting('app.settings.supabase_url', true);
    IF supabase_url IS NULL OR supabase_url = '' THEN
      supabase_url := (SELECT value FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1);
    END IF;

    service_key := current_setting('app.settings.service_role_key', true);

    -- Call edge function via pg_net if URL is available
    IF supabase_url IS NOT NULL AND supabase_url != '' AND service_key IS NOT NULL AND service_key != '' THEN
      PERFORM extensions.http_post(
        url := supabase_url || '/functions/v1/notify-critical-flag',
        body := json_build_object(
          'keyword', critical_keyword,
          'severity', 'critical',
          'sender_name', COALESCE(sender_name, 'Unknown'),
          'message_preview', left(NEW.message, 100)
        )::jsonb,
        headers := json_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || service_key
        )::jsonb
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;