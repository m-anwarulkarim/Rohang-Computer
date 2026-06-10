
CREATE OR REPLACE FUNCTION public.log_order_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_supabase_url text;
  v_anon_key text;
  v_body_text text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, 'created', NEW.customer_name, NEW.phone);

    v_body_text := COALESCE(NEW.customer_name, 'কাস্টমার') || ' - ৳' || NEW.total_amount::text;
    
    IF NEW.district IS NOT NULL AND NEW.district <> '' THEN
      v_body_text := v_body_text || ' | ' || NEW.district;
    END IF;
    
    IF NEW.traffic_source IS NOT NULL AND NEW.traffic_source <> '' AND NEW.traffic_source <> 'direct' THEN
      v_body_text := v_body_text || ' | ' || NEW.traffic_source;
    END IF;

    SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
    SELECT value INTO v_anon_key FROM public.app_settings WHERE key = 'supabase_anon_key' LIMIT 1;

    IF v_supabase_url IS NOT NULL AND v_anon_key IS NOT NULL THEN
      PERFORM net.http_post(
        url := v_supabase_url || '/functions/v1/send-push',
        body := json_build_object(
          'title', '🛒 নতুন অর্ডার: ' || NEW.order_id,
          'body', v_body_text,
          'url', '/mohashin/orders/' || NEW.order_id || '/edit',
          'tag', 'new-order-' || NEW.order_id,
          'send_to_admins', true
        )::jsonb,
        headers := json_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || v_anon_key
        )::jsonb
      );
    END IF;

  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, NEW.status, NEW.customer_name, NEW.phone);
  END IF;
  RETURN NEW;
END;
$function$;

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
      'url', '/mohashin/support/reports/' || NEW.id || '/edit',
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

CREATE OR REPLACE FUNCTION public.notify_new_product_review()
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
  v_customer_name text;
  v_product_name text;
BEGIN
  SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
  SELECT value INTO v_anon_key FROM public.app_settings WHERE key = 'supabase_anon_key' LIMIT 1;

  IF v_supabase_url IS NULL OR v_anon_key IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(name, phone) INTO v_customer_name
  FROM public.visitor_profiles WHERE id = NEW.visitor_profile_id LIMIT 1;

  SELECT name INTO v_product_name
  FROM public.products WHERE id = NEW.product_id LIMIT 1;

  v_title := '⭐ নতুন রিভিউ: ' || COALESCE(v_product_name, 'পণ্য');
  v_body := COALESCE(v_customer_name, 'কাস্টমার') || ' - ' || NEW.rating || ' স্টার';

  PERFORM net.http_post(
    url := v_supabase_url || '/functions/v1/send-push',
    body := json_build_object(
      'title', v_title,
      'body', v_body,
      'url', '/mohashin/reviews',
      'tag', 'review-' || NEW.id,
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
