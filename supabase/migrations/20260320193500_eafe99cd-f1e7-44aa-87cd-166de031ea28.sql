
-- Add reserved_stock column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS reserved_stock integer NOT NULL DEFAULT 0;

-- Create a function that manages stock based on order status transitions
CREATE OR REPLACE FUNCTION public.manage_order_stock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  old_category text;
  new_category text;
  item record;
BEGIN
  -- Determine stock category for OLD status
  IF TG_OP = 'UPDATE' THEN
    old_category := CASE
      WHEN OLD.status IN ('confirmed','printed','entry_done','shipped') THEN 'reserved'
      WHEN OLD.status = 'delivered' THEN 'deducted'
      ELSE 'neutral'
    END;
  ELSE
    old_category := 'neutral';
  END IF;

  -- Determine stock category for NEW status
  new_category := CASE
    WHEN NEW.status IN ('confirmed','printed','entry_done','shipped') THEN 'reserved'
    WHEN NEW.status = 'delivered' THEN 'deducted'
    ELSE 'neutral'
  END;

  -- Skip if no category change
  IF old_category = new_category THEN
    RETURN NEW;
  END IF;

  -- Apply stock changes for each order item
  FOR item IN SELECT product_id, quantity FROM public.order_items WHERE order_id = NEW.id
  LOOP
    -- Leaving reserved: unreserve
    IF old_category = 'reserved' AND new_category = 'neutral' THEN
      UPDATE public.products SET reserved_stock = GREATEST(0, reserved_stock - item.quantity) WHERE id = item.product_id;
    
    -- Leaving reserved to deducted (delivered): move from reserved to actual stock deduction
    ELSIF old_category = 'reserved' AND new_category = 'deducted' THEN
      UPDATE public.products SET stock = GREATEST(0, stock - item.quantity), reserved_stock = GREATEST(0, reserved_stock - item.quantity) WHERE id = item.product_id;
    
    -- Entering reserved from neutral
    ELSIF old_category = 'neutral' AND new_category = 'reserved' THEN
      UPDATE public.products SET reserved_stock = reserved_stock + item.quantity WHERE id = item.product_id;
    
    -- Entering deducted from neutral (rare: direct to delivered)
    ELSIF old_category = 'neutral' AND new_category = 'deducted' THEN
      UPDATE public.products SET stock = GREATEST(0, stock - item.quantity) WHERE id = item.product_id;
    
    -- Leaving deducted to neutral (return/cancel after delivery)
    ELSIF old_category = 'deducted' AND new_category = 'neutral' THEN
      UPDATE public.products SET stock = stock + item.quantity WHERE id = item.product_id;
    
    -- Leaving deducted to reserved (unlikely but handle)
    ELSIF old_category = 'deducted' AND new_category = 'reserved' THEN
      UPDATE public.products SET stock = stock + item.quantity, reserved_stock = reserved_stock + item.quantity WHERE id = item.product_id;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$;

-- Create trigger on orders table for status changes
DROP TRIGGER IF EXISTS trg_manage_order_stock ON public.orders;
CREATE TRIGGER trg_manage_order_stock
  BEFORE UPDATE OF status ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.manage_order_stock();
