CREATE OR REPLACE FUNCTION public.cleanup_old_notifications()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM public.order_notifications WHERE created_at < now() - interval '24 hours';
  DELETE FROM public.sms_logs WHERE created_at < now() - interval '30 days';
END;
$function$;