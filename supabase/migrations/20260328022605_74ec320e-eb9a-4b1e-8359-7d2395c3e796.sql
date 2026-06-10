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
  v_supabase_url text;
  v_anon_key text;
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
    SELECT COALESCE(vp.name, vp.phone) INTO sender_name
    FROM public.visitor_profiles vp
    WHERE vp.id = NEW.sender_id
    LIMIT 1;

    -- Get config from app_settings
    SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
    SELECT value INTO v_anon_key FROM public.app_settings WHERE key = 'supabase_anon_key' LIMIT 1;

    IF v_supabase_url IS NOT NULL AND v_anon_key IS NOT NULL THEN
      PERFORM net.http_post(
        url := v_supabase_url || '/functions/v1/notify-critical-flag',
        body := json_build_object(
          'keyword', critical_keyword,
          'severity', 'critical',
          'sender_name', COALESCE(sender_name, 'Unknown'),
          'message_preview', left(NEW.message, 100)
        )::jsonb,
        headers := json_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || v_anon_key
        )::jsonb
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;