
CREATE TABLE public.admin_ai_token_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  tokens_used integer NOT NULL DEFAULT 0,
  admin_user_id uuid,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_admin_ai_token_logs_created ON public.admin_ai_token_logs (created_at);
CREATE INDEX idx_admin_ai_token_logs_category ON public.admin_ai_token_logs (category);

ALTER TABLE public.admin_ai_token_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on admin_ai_token_logs"
  ON public.admin_ai_token_logs FOR ALL
  TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Admins can view admin_ai_token_logs"
  ON public.admin_ai_token_logs FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'));
