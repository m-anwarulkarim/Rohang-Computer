
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_coupon_id uuid, p_discount_amount numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = used_count + 1,
      total_discount_given = total_discount_given + p_discount_amount
  WHERE id = p_coupon_id;
END;
$$;
