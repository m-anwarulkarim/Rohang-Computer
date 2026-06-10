ALTER TABLE public.order_items 
  ADD COLUMN IF NOT EXISTS delivered_qty integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS returned_qty integer DEFAULT 0;