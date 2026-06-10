
-- Customer SELECT policy
CREATE POLICY "Customers can view own support_reports"
ON public.support_reports
FOR SELECT
TO public
USING (visitor_profile_id IS NOT NULL);

-- Trigger function
CREATE OR REPLACE FUNCTION public.notify_new_support_report()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_supabase_url text;
  v_anon_key text;
  v_title text;
  v_body text;
BEGIN
  SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
  SELECT value INTO v_anon_key FROM public.app_settings WHERE key = 'supabase_anon_key' LIMIT 1;

  IF v_supabase_url IS NULL OR v_anon_key IS NULL THEN
    RETURN NEW;
  END IF;

  v_title := '📋 নতুন অভিযোগ: ' || COALESCE(NEW.subject, NEW.report_type);
  v_body := COALESCE(NEW.customer_name, 'কাস্টমার') || ' - ' || COALESCE(NEW.report_type, 'other');

  PERFORM net.http_post(
    url := v_supabase_url || '/functions/v1/send-push',
    body := json_build_object(
      'title', v_title,
      'body', v_body,
      'url', '/admin/support/reports/' || NEW.id || '/edit',
      'tag', 'support-report-' || NEW.id,
      'send_to_admins', true
    )::jsonb,
    headers := json_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_anon_key
    )::jsonb
  );

  RETURN NEW;
END;
$function$;

-- Attach trigger
CREATE TRIGGER trg_notify_new_support_report
  AFTER INSERT ON public.support_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_support_report();
