
-- Add visitor_id to orders (direct link to visitor, independent of profile)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS visitor_id uuid REFERENCES public.visitors(id);

-- Add created_by_admin_id to orders (tracks which admin created the order)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS created_by_admin_id uuid;

-- Add avg_page_load_ms to visitors (average page load time in milliseconds)
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS avg_page_load_ms integer;

-- Update place_order functions to include visitor_id
CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text, p_phone text, p_address text, 
  p_alt_phone text DEFAULT NULL, p_note text DEFAULT NULL, 
  p_total_amount numeric DEFAULT 0, p_visitor_profile_id uuid DEFAULT NULL,
  p_visitor_id uuid DEFAULT NULL
)
RETURNS TABLE(id uuid, order_id text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO public.orders (customer_name, phone, address, alt_phone, note, total_amount, visitor_profile_id, visitor_id)
  VALUES (p_customer_name, p_phone, p_address, p_alt_phone, p_note, p_total_amount, p_visitor_profile_id, p_visitor_id)
  RETURNING orders.id, orders.order_id;
END;
$$;
