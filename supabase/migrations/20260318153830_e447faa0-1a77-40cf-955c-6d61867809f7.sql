ALTER TABLE public.orders ADD COLUMN is_printed boolean NOT NULL DEFAULT false;
ALTER TABLE public.orders ADD COLUMN is_courier_entered boolean NOT NULL DEFAULT false;