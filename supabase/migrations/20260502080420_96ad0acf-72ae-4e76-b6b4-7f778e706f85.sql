-- Remove HN prefix from order_id default
ALTER TABLE public.orders ALTER COLUMN order_id SET DEFAULT nextval('order_number_seq'::regclass)::text;

-- Strip HN from existing demo/test orders
UPDATE public.orders SET order_id = REPLACE(order_id, 'HN', '') WHERE order_id LIKE 'HN%';