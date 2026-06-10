
-- OTP table for admin 2FA
CREATE TABLE public.admin_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL,
  otp_code text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_otps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on admin_otps" ON public.admin_otps
  FOR ALL TO public USING (auth.role() = 'service_role'::text) WITH CHECK (auth.role() = 'service_role'::text);

CREATE POLICY "Anyone can read admin_otps" ON public.admin_otps
  FOR SELECT TO public USING (true);

CREATE INDEX idx_admin_otps_phone ON public.admin_otps (phone, expires_at);
