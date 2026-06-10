CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_alt_phone text DEFAULT NULL,
  p_note text DEFAULT NULL,
  p_total_amount numeric DEFAULT 0,
  p_visitor_profile_id uuid DEFAULT NULL,
  p_visitor_id text DEFAULT NULL,
  p_traffic_source text DEFAULT NULL,
  p_discount numeric DEFAULT 0,
  p_delivery_charge numeric DEFAULT NULL
)
RETURNS TABLE(id uuid, order_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_note text := p_note;
  v_dup_count integer := 0;
  v_is_banned boolean := false;
  v_traffic_source text;
  v_visitor_uuid uuid;
BEGIN
  -- Cast visitor_id to uuid if provided
  IF p_visitor_id IS NOT NULL AND p_visitor_id <> '' THEN
    BEGIN
      v_visitor_uuid := p_visitor_id::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      v_visitor_uuid := NULL;
    END;
  END IF;

  -- Check if visitor is banned
  IF v_visitor_uuid IS NOT NULL THEN
    SELECT NOT access_allowed INTO v_is_banned
    FROM public.visitors
    WHERE visitors.id = v_visitor_uuid;

    IF v_is_banned THEN
      RAISE EXCEPTION 'ACCESS_DENIED: আপনার অ্যাক্সেস বন্ধ করা হয়েছে';
    END IF;
  END IF;

  -- Resolve traffic source
  v_traffic_source := p_traffic_source;
  IF v_traffic_source IS NULL AND v_visitor_uuid IS NOT NULL THEN
    SELECT v.traffic_source INTO v_traffic_source
    FROM public.visitors v
    WHERE v.id = v_visitor_uuid;
  END IF;

  -- Check for orders from same phone in last 48 hours
  SELECT count(*) INTO v_dup_count
  FROM public.orders o
  WHERE o.is_deleted = false
    AND o.created_at > now() - interval '48 hours'
    AND (
      o.phone = p_phone
      OR (v_visitor_uuid IS NOT NULL AND o.visitor_id = v_visitor_uuid)
    );

  IF v_dup_count > 0 THEN
    v_note := '[⚠ ডুপ্লিকেট: ৪৮ঘণ্টায় ' || v_dup_count || 'টি অর্ডার আছে] ' || COALESCE(p_note, '');
  END IF;

  RETURN QUERY
  INSERT INTO public.orders (customer_name, phone, address, alt_phone, note, total_amount, discount, delivery_charge, visitor_profile_id, visitor_id, traffic_source)
  VALUES (p_customer_name, p_phone, p_address, p_alt_phone, v_note, p_total_amount, p_discount, p_delivery_charge, p_visitor_profile_id, v_visitor_uuid, v_traffic_source)
  RETURNING orders.id, orders.order_id;
END;
$$;