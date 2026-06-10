
CREATE TABLE public.incomplete_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text,
  phone text NOT NULL,
  address text,
  visitor_id text,
  reason text NOT NULL,
  attempt_count integer NOT NULL DEFAULT 1,
  cart_snapshot jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.incomplete_orders ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (from checkout)
CREATE POLICY "Anyone can insert incomplete orders"
ON public.incomplete_orders FOR INSERT TO public
WITH CHECK (true);

-- Anyone can update (increment attempt_count from checkout)
CREATE POLICY "Anyone can update incomplete orders"
ON public.incomplete_orders FOR UPDATE TO public
USING (true) WITH CHECK (true);

-- Anyone can select (to check existing incomplete from checkout)
CREATE POLICY "Anyone can select incomplete orders"
ON public.incomplete_orders FOR SELECT TO public
USING (true);

-- Admins can delete
CREATE POLICY "Admins can delete incomplete orders"
ON public.incomplete_orders FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Admins can view
CREATE POLICY "Admins can view incomplete orders"
ON public.incomplete_orders FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'));
