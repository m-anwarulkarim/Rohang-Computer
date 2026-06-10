CREATE OR REPLACE FUNCTION public.get_confirmed_order_status_counts(
  p_statuses text[],
  p_date_from timestamptz DEFAULT NULL,
  p_search text DEFAULT NULL
)
RETURNS TABLE(status text, cnt bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.status, count(*) as cnt
  FROM public.orders o
  WHERE o.is_deleted = false
    AND o.status = ANY(p_statuses)
    AND (p_date_from IS NULL OR o.created_at >= p_date_from)
    AND (p_search IS NULL OR p_search = '' OR 
         o.order_id ILIKE '%' || p_search || '%' OR 
         o.customer_name ILIKE '%' || p_search || '%' OR 
         o.phone ILIKE '%' || p_search || '%')
  GROUP BY o.status
$$;