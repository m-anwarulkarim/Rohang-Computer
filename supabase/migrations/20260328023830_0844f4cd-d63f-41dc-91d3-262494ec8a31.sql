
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

    -- Build notification body with extra details
    v_body_text := COALESCE(NEW.customer_name, 'কাস্টমার') || ' - ৳' || NEW.total_amount::text;
    
    IF NEW.district IS NOT NULL AND NEW.district <> '' THEN
      v_body_text := v_body_text || ' | ' || NEW.district;
    END IF;
    
    IF NEW.traffic_source IS NOT NULL AND NEW.traffic_source <> '' AND NEW.traffic_source <> 'direct' THEN
      v_body_text := v_body_text || ' | ' || NEW.traffic_source;
    END IF;

    -- Send push notification to admins for new orders
    SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
    SELECT value INTO v_anon_key FROM public.app_settings WHERE key = 'supabase_anon_key' LIMIT 1;

    IF v_supabase_url IS NOT NULL AND v_anon_key IS NOT NULL THEN
      PERFORM net.http_post(
        url := v_supabase_url || '/functions/v1/send-push',
        body := json_build_object(
          'title', '🛒 নতুন অর্ডার: ' || NEW.order_id,
          'body', v_body_text,
          'url', '/admin/orders/' || NEW.order_id || '/edit',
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
