-- Remove duplicate triggers on orders table
-- Keep on_order_change, drop trg_log_order_notification (both call log_order_notification)
DROP TRIGGER IF EXISTS trg_log_order_notification ON public.orders;

-- Keep trigger_manage_order_stock, drop on_order_stock_change (both call manage_order_stock)
DROP TRIGGER IF EXISTS on_order_stock_change ON public.orders;

-- Keep trigger_orders_updated_at, drop update_orders_updated_at (both call update_updated_at_column)
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;

-- Clean up existing duplicate notifications
DELETE FROM order_notifications a
USING order_notifications b
WHERE a.id > b.id
  AND a.order_number = b.order_number
  AND a.action = b.action
  AND a.created_at = b.created_at;