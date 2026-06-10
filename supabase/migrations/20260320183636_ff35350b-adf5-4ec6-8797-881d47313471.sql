
-- Drop all overloaded versions first
DROP FUNCTION IF EXISTS public.place_order(text, text, text, text, text, numeric);
DROP FUNCTION IF EXISTS public.place_order(text, text, text, text, text, numeric, uuid);
DROP FUNCTION IF EXISTS public.place_order(text, text, text, text, text, numeric, uuid, uuid);

-- Recreate single unified function with server-side duplicate check
CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_alt_phone text DEFAULT NULL,
  p_note text DEFAULT NULL,
  p_total_amount numeric DEFAULT 0,
  p_visitor_profile_id uuid DEFAULT NULL,
  p_visitor_id uuid DEFAULT NULL
)
RETURNS TABLE(id uuid, order_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_note text := p_note;
  v_dup_count integer := 0;
BEGIN
  -- Check for orders from same phone in last 48 hours
  SELECT count(*) INTO v_dup_count
  FROM public.orders o
  WHERE o.is_deleted = false
    AND o.created_at > now() - interval '48 hours'
    AND (
      o.phone = p_phone
      OR (p_visitor_id IS NOT NULL AND o.visitor_id = p_visitor_id)
    );

  -- If duplicates found, prepend warning tag to note
  IF v_dup_count > 0 THEN
    v_note := '[⚠ ডুপ্লিকেট: ৪৮ঘণ্টায় ' || v_dup_count || 'টি অর্ডার আছে] ' || COALESCE(p_note, '');
  END IF;

  RETURN QUERY
  INSERT INTO public.orders (customer_name, phone, address, alt_phone, note, total_amount, visitor_profile_id, visitor_id)
  VALUES (p_customer_name, p_phone, p_address, p_alt_phone, v_note, p_total_amount, p_visitor_profile_id, p_visitor_id)
  RETURNING orders.id, orders.order_id;
END;
$$;
