CREATE OR REPLACE FUNCTION public.manage_order_stock()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  old_category text;
  new_category text;
  item record;
BEGIN
  -- Skip stock management for imported orders (ecomdrive)
  IF NEW.traffic_source = 'ecomdrive' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    old_category := CASE
      WHEN OLD.status IN ('confirmed','printed','entry_done','shipped','hold','pending','in_review','picked','on_the_way') THEN 'reserved'
      WHEN OLD.status IN ('delivered','delivered_approval_pending','partial','partial_delivered','partial_delivered_approval_pending') THEN 'deducted'
      ELSE 'neutral'
    END;
  ELSE
    old_category := 'neutral';
  END IF;

  new_category := CASE
    WHEN NEW.status IN ('confirmed','printed','entry_done','shipped','hold','pending','in_review','picked','on_the_way') THEN 'reserved'
    WHEN NEW.status IN ('delivered','delivered_approval_pending','partial','partial_delivered','partial_delivered_approval_pending') THEN 'deducted'
    ELSE 'neutral'
  END;

  IF old_category = new_category THEN
    RETURN NEW;
  END IF;

  FOR item IN SELECT product_id, quantity FROM public.order_items WHERE order_id = NEW.id
  LOOP
    IF old_category = 'reserved' AND new_category = 'neutral' THEN
      UPDATE public.products SET reserved_stock = GREATEST(0, reserved_stock - item.quantity) WHERE id = item.product_id;
    ELSIF old_category = 'reserved' AND new_category = 'deducted' THEN
      UPDATE public.products SET stock = GREATEST(0, stock - item.quantity), reserved_stock = GREATEST(0, reserved_stock - item.quantity) WHERE id = item.product_id;
    ELSIF old_category = 'neutral' AND new_category = 'reserved' THEN
      UPDATE public.products SET reserved_stock = reserved_stock + item.quantity WHERE id = item.product_id;
    ELSIF old_category = 'neutral' AND new_category = 'deducted' THEN
      UPDATE public.products SET stock = GREATEST(0, stock - item.quantity) WHERE id = item.product_id;
    ELSIF old_category = 'deducted' AND new_category = 'neutral' THEN
      UPDATE public.products SET stock = stock + item.quantity WHERE id = item.product_id;
    ELSIF old_category = 'deducted' AND new_category = 'reserved' THEN
      UPDATE public.products SET stock = stock + item.quantity, reserved_stock = reserved_stock + item.quantity WHERE id = item.product_id;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$function$;