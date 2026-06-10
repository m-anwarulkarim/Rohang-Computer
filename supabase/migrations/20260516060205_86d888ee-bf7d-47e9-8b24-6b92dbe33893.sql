CREATE TABLE IF NOT EXISTS public.daily_development_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cost_date date NOT NULL UNIQUE,
  amount numeric(12,2) NOT NULL DEFAULT 0,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_development_costs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view development costs"
ON public.daily_development_costs FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert development costs"
ON public.daily_development_costs FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update development costs"
ON public.daily_development_costs FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete development costs"
ON public.daily_development_costs FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_daily_dev_costs_updated
BEFORE UPDATE ON public.daily_development_costs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_daily_dev_costs_date ON public.daily_development_costs(cost_date);