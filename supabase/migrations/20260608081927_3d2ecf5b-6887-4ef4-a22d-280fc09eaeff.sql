
-- rc_orders
CREATE TABLE IF NOT EXISTS public.rc_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  whatsapp text,
  service_name text NOT NULL,
  quantity text,
  size text,
  has_design boolean NOT NULL DEFAULT false,
  delivery_location text,
  instructions text,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.rc_orders TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.rc_orders TO authenticated;
GRANT ALL ON public.rc_orders TO service_role;

ALTER TABLE public.rc_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can create rc_orders" ON public.rc_orders;
CREATE POLICY "Public can create rc_orders" ON public.rc_orders
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admins read rc_orders" ON public.rc_orders;
CREATE POLICY "Admins read rc_orders" ON public.rc_orders
  FOR SELECT TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Admins update rc_orders" ON public.rc_orders;
CREATE POLICY "Admins update rc_orders" ON public.rc_orders
  FOR UPDATE TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'))
  WITH CHECK (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Admins delete rc_orders" ON public.rc_orders;
CREATE POLICY "Admins delete rc_orders" ON public.rc_orders
  FOR DELETE TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP TRIGGER IF EXISTS rc_orders_updated_at ON public.rc_orders;
CREATE TRIGGER rc_orders_updated_at BEFORE UPDATE ON public.rc_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- rc_quotations
CREATE TABLE IF NOT EXISTS public.rc_quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  service text,
  details text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.rc_quotations TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.rc_quotations TO authenticated;
GRANT ALL ON public.rc_quotations TO service_role;

ALTER TABLE public.rc_quotations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can create rc_quotations" ON public.rc_quotations;
CREATE POLICY "Public can create rc_quotations" ON public.rc_quotations
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admins read rc_quotations" ON public.rc_quotations;
CREATE POLICY "Admins read rc_quotations" ON public.rc_quotations
  FOR SELECT TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Admins update rc_quotations" ON public.rc_quotations;
CREATE POLICY "Admins update rc_quotations" ON public.rc_quotations
  FOR UPDATE TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'))
  WITH CHECK (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Admins delete rc_quotations" ON public.rc_quotations;
CREATE POLICY "Admins delete rc_quotations" ON public.rc_quotations
  FOR DELETE TO authenticated
  USING (public.rc_has_role(auth.uid(), 'admin') OR public.rc_has_role(auth.uid(), 'owner'));

DROP TRIGGER IF EXISTS rc_quotations_updated_at ON public.rc_quotations;
CREATE TRIGGER rc_quotations_updated_at BEFORE UPDATE ON public.rc_quotations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
