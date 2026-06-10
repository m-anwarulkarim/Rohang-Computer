
-- Drop duplicate trigger (keep only one)
DROP TRIGGER IF EXISTS trg_order_notification ON public.orders;

-- Also drop duplicate stock trigger
DROP TRIGGER IF EXISTS trg_manage_order_stock ON public.orders;

-- Clean up existing bloated data (keep only last 24h)
DELETE FROM public.order_notifications WHERE created_at < now() - interval '24 hours';
