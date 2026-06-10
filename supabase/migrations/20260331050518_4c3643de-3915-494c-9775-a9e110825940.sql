
CREATE TABLE public.fraud_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL UNIQUE,
  fraudchecker_data jsonb,
  steadfast_data jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_fraud_data_phone ON public.fraud_data (phone);

ALTER TABLE public.fraud_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view fraud_data" ON public.fraud_data
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view fraud_data" ON public.fraud_data
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Service role full access on fraud_data" ON public.fraud_data
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
