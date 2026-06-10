
-- Blocked devices/IPs table for admin login security
CREATE TABLE public.blocked_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  block_type text NOT NULL CHECK (block_type IN ('device', 'ip')),
  block_value text NOT NULL,
  reason text,
  blocked_by uuid,
  blocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(block_type, block_value)
);

ALTER TABLE public.blocked_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view blocked devices" ON public.blocked_devices
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert blocked devices" ON public.blocked_devices
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete blocked devices" ON public.blocked_devices
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on blocked_devices" ON public.blocked_devices
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
