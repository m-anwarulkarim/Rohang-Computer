-- OTP table for Mark as Paid verification (no expiry)
CREATE TABLE public.monthly_cost_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL,
  month integer NOT NULL,
  otp_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz,
  used_by_name text,
  requested_by_name text
);

CREATE INDEX idx_monthly_cost_otps_lookup
  ON public.monthly_cost_otps (year, month, used_at);

ALTER TABLE public.monthly_cost_otps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage monthly_cost_otps"
  ON public.monthly_cost_otps
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can manage monthly_cost_otps"
  ON public.monthly_cost_otps
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'moderator'::app_role))
  WITH CHECK (has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Service role full access monthly_cost_otps"
  ON public.monthly_cost_otps
  FOR ALL
  TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Reminder rate-limit column
ALTER TABLE public.monthly_operating_costs
  ADD COLUMN IF NOT EXISTS last_reminder_sent_at timestamptz;
