
-- Fix orders: only admins can SELECT
DROP POLICY IF EXISTS "Anyone can view orders" ON public.orders;
CREATE POLICY "Admins can view orders" ON public.orders
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Fix order_items: only admins can SELECT
DROP POLICY IF EXISTS "Anyone can view order items" ON public.order_items;
CREATE POLICY "Admins can view order items" ON public.order_items
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Fix visitor_profiles: only admins can SELECT
DROP POLICY IF EXISTS "Anyone can view visitor profiles" ON public.visitor_profiles;
CREATE POLICY "Admins can view visitor profiles" ON public.visitor_profiles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Fix visitors: only admins can SELECT
DROP POLICY IF EXISTS "Anyone can view visitors" ON public.visitors;
CREATE POLICY "Admins can view visitors" ON public.visitors
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
