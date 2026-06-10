CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_alt_phone text DEFAULT NULL,
  p_note text DEFAULT NULL,
  p_total_amount numeric DEFAULT 0
)
RETURNS TABLE(id uuid, order_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO public.orders (customer_name, phone, address, alt_phone, note, total_amount)
  VALUES (p_customer_name, p_phone, p_address, p_alt_phone, p_note, p_total_amount)
  RETURNING orders.id, orders.order_id;
END;
$$;