CREATE OR REPLACE FUNCTION public.get_monthly_operating_costs(p_months integer DEFAULT 12)
 RETURNS TABLE(year integer, month integer, new_orders bigint, hosting_fee numeric, fraud_fee numeric, sms_count bigint, sms_fee numeric, total_cost numeric, is_paid boolean, paid_at timestamp with time zone, paid_by_name text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH months AS (
    SELECT 
      date_trunc('month', now() AT TIME ZONE 'Asia/Dhaka') - (n || ' months')::interval AS month_start
    FROM generate_series(0, p_months - 1) AS n
  ),
  computed AS (
    SELECT
      EXTRACT(YEAR FROM m.month_start)::integer AS year,
      EXTRACT(MONTH FROM m.month_start)::integer AS month,
      EXTRACT(DAY FROM (m.month_start + interval '1 month' - interval '1 day'))::integer AS days_in_month,
      COALESCE((
        SELECT count(*) FROM public.orders o
        WHERE o.is_deleted = false
          AND o.created_at >= m.month_start
          AND o.created_at < m.month_start + interval '1 month'
      ), 0) AS new_orders,
      COALESCE((
        SELECT count(*) FROM public.sms_logs s
        WHERE s.created_at >= m.month_start
          AND s.created_at < m.month_start + interval '1 month'
      ), 0) AS sms_count
    FROM months m
  )
  SELECT
    c.year,
    c.month,
    c.new_orders,
    ROUND(c.new_orders * 0.465, 2) AS hosting_fee,
    ROUND(11.98 * c.days_in_month, 2) AS fraud_fee,
    c.sms_count,
    ROUND(c.sms_count * 0.36, 2) AS sms_fee,
    ROUND(c.new_orders * 0.465 + 11.98 * c.days_in_month + c.sms_count * 0.36, 2) AS total_cost,
    COALESCE(mc.is_paid, false) AS is_paid,
    mc.paid_at,
    mc.paid_by_name
  FROM computed c
  LEFT JOIN public.monthly_operating_costs mc
    ON mc.year = c.year AND mc.month = c.month
  ORDER BY c.year DESC, c.month DESC;
$function$;