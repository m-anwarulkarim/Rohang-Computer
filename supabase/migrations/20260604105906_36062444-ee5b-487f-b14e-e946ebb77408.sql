CREATE OR REPLACE FUNCTION public.can_review_product(p_product_id uuid, p_phone text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.phone = p_phone
      AND o.status IN ('delivered','partial_delivered')
      AND o.is_deleted = false
      AND oi.product_id = p_product_id
  );
$$;

GRANT EXECUTE ON FUNCTION public.can_review_product(uuid, text) TO anon, authenticated;