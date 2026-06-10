
CREATE TABLE public.login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_or_email text NOT NULL,
  attempted_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert login attempts" ON public.login_attempts
  FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Anyone can read login attempts" ON public.login_attempts
  FOR SELECT TO public USING (true);

CREATE POLICY "Service role can delete login attempts" ON public.login_attempts
  FOR DELETE TO public USING (auth.role() = 'service_role'::text);

CREATE INDEX idx_login_attempts_email_time ON public.login_attempts (ip_or_email, attempted_at);
