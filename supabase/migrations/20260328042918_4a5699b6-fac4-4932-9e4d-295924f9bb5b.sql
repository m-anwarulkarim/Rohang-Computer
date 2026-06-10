
-- Trigger function to notify admins when a new product review is inserted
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

  -- Get customer name
  SELECT COALESCE(name, phone) INTO v_customer_name
  FROM public.visitor_profiles WHERE id = NEW.visitor_profile_id LIMIT 1;

  -- Get product name
  SELECT name INTO v_product_name
  FROM public.products WHERE id = NEW.product_id LIMIT 1;

  v_title := '⭐ নতুন রিভিউ: ' || COALESCE(v_product_name, 'পণ্য');
  v_body := COALESCE(v_customer_name, 'কাস্টমার') || ' - ' || NEW.rating || ' স্টার';

  PERFORM net.http_post(
    url := v_supabase_url || '/functions/v1/send-push',
    body := json_build_object(
      'title', v_title,
      'body', v_body,
      'url', '/admin/reviews',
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

-- Create trigger on product_reviews table
CREATE TRIGGER trg_notify_new_product_review
  AFTER INSERT ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_product_review();
