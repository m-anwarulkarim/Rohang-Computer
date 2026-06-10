
-- Flagged keywords table for monitoring
CREATE TABLE public.flagged_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text NOT NULL UNIQUE,
  severity text NOT NULL DEFAULT 'warning',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.flagged_keywords ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage flagged_keywords" ON public.flagged_keywords
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on flagged_keywords" ON public.flagged_keywords
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Message flags table  
CREATE TABLE public.message_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.direct_messages(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  severity text NOT NULL DEFAULT 'warning',
  reviewed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.message_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage message_flags" ON public.message_flags
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on message_flags" ON public.message_flags
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Index for fast lookups
CREATE INDEX idx_message_flags_message_id ON public.message_flags(message_id);
CREATE INDEX idx_message_flags_reviewed ON public.message_flags(reviewed) WHERE reviewed = false;

-- Insert default flagged keywords
INSERT INTO public.flagged_keywords (keyword, severity) VALUES
  ('ভালোবাসি', 'warning'),
  ('love', 'warning'),
  ('প্রেম', 'warning'),
  ('ডেট', 'warning'),
  ('date', 'warning'),
  ('kiss', 'critical'),
  ('চুম্বন', 'critical'),
  ('নম্বর দাও', 'warning'),
  ('number দাও', 'warning'),
  ('imo', 'warning'),
  ('whatsapp', 'warning');
