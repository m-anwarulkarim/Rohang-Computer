ALTER TABLE public.orders 
  ADD COLUMN courier_note text DEFAULT NULL,
  ADD COLUMN courier_total_lot integer DEFAULT NULL,
  ADD COLUMN courier_delivery_type integer DEFAULT NULL;