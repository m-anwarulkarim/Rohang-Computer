
-- Add visitor_profile_id to orders table
ALTER TABLE public.orders ADD COLUMN visitor_profile_id uuid REFERENCES public.visitor_profiles(id) ON DELETE SET NULL;

-- Update place_order function to accept profile_id
CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_alt_phone text DEFAULT NULL,
  p_note text DEFAULT NULL,
  p_total_amount numeric DEFAULT 0,
  p_visitor_profile_id uuid DEFAULT NULL
)
RETURNS TABLE(id uuid, order_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO public.orders (customer_name, phone, address, alt_phone, note, total_amount, visitor_profile_id)
  VALUES (p_customer_name, p_phone, p_address, p_alt_phone, p_note, p_total_amount, p_visitor_profile_id)
  RETURNING orders.id, orders.order_id;
END;
$$;
