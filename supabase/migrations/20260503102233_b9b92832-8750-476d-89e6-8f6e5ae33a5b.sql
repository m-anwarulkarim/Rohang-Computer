-- Remove push notification HTTP call from order notification trigger function
CREATE OR REPLACE FUNCTION public.log_order_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, 'created', NEW.customer_name, NEW.phone);
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, NEW.status, NEW.customer_name, NEW.phone);
  END IF;
  RETURN NEW;
END;
$function$;