-- Monthly operating costs tracking table
CREATE TABLE public.monthly_operating_costs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  year integer NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  is_paid boolean NOT NULL DEFAULT false,
  paid_at timestamp with time zone,
  paid_by uuid,
  paid_by_name text,
  note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (year, month)
);

ALTER TABLE public.monthly_operating_costs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage monthly_operating_costs"
  ON public.monthly_operating_costs
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access monthly_operating_costs"
  ON public.monthly_operating_costs
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE TRIGGER trg_monthly_operating_costs_updated_at
  BEFORE UPDATE ON public.monthly_operating_costs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RPC: get monthly cost summary for last N months
CREATE OR REPLACE FUNCTION public.get_monthly_operating_costs(p_months integer DEFAULT 12)
RETURNS TABLE (
  year integer,
  month integer,
  new_orders bigint,
  hosting_fee numeric,
  fraud_fee numeric,
  sms_count bigint,
  sms_fee numeric,
  total_cost numeric,
  is_paid boolean,
  paid_at timestamp with time zone,
  paid_by_name text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  WITH months AS (
    SELECT 
      date_trunc('month', now() AT TIME ZONE 'Asia/Dhaka') - (n || ' months')::interval AS month_start
    FROM generate_series(0, p_months - 1) AS n
  ),
  computed AS (
    SELECT
      EXTRACT(YEAR FROM m.month_start)::integer AS year,
      EXTRACT(MONTH FROM m.month_start)::integer AS month,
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
    ROUND(c.new_orders * 0.31, 2) AS hosting_fee,
    320::numeric AS fraud_fee,
    c.sms_count,
    ROUND(c.sms_count * 0.36, 2) AS sms_fee,
    ROUND(c.new_orders * 0.31 + 320 + c.sms_count * 0.36, 2) AS total_cost,
    COALESCE(mc.is_paid, false) AS is_paid,
    mc.paid_at,
    mc.paid_by_name
  FROM computed c
  LEFT JOIN public.monthly_operating_costs mc
    ON mc.year = c.year AND mc.month = c.month
  ORDER BY c.year DESC, c.month DESC;
$$;