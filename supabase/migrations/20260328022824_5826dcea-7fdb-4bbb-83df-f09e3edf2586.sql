
-- Add user_id column to push_subscriptions for admin subscriptions
ALTER TABLE public.push_subscriptions ADD COLUMN IF NOT EXISTS user_id uuid;

-- Allow admins to insert/update/delete their own push subscriptions
CREATE POLICY "Admins can delete own push_subscriptions"
ON public.push_subscriptions FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- Update log_order_notification to also send push notification to admins via pg_net
CREATE OR REPLACE FUNCTION public.log_order_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_supabase_url text;
  v_service_key text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, 'created', NEW.customer_name, NEW.phone);

    -- Send push notification to admins for new orders
    SELECT value INTO v_supabase_url FROM public.app_settings WHERE key = 'supabase_url' LIMIT 1;
    SELECT value INTO v_service_key FROM public.app_settings WHERE key = 'supabase_service_role_key' LIMIT 1;

    IF v_supabase_url IS NOT NULL AND v_service_key IS NOT NULL THEN
      PERFORM net.http_post(
        url := v_supabase_url || '/functions/v1/send-push',
        body := json_build_object(
          'title', '🛒 নতুন অর্ডার: ' || NEW.order_id,
          'body', COALESCE(NEW.customer_name, 'কাস্টমার') || ' - ৳' || NEW.total_amount::text,
          'url', '/admin/orders/' || NEW.order_id || '/edit',
          'tag', 'new-order-' || NEW.order_id,
          'send_to_admins', true
        )::jsonb,
        headers := json_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || v_service_key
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
