DROP POLICY IF EXISTS "Admins can view development costs" ON public.daily_development_costs;
DROP POLICY IF EXISTS "Admins can insert development costs" ON public.daily_development_costs;
DROP POLICY IF EXISTS "Admins can update development costs" ON public.daily_development_costs;
DROP POLICY IF EXISTS "Admins can delete development costs" ON public.daily_development_costs;

CREATE POLICY "Staff can view development costs"
  ON public.daily_development_costs FOR SELECT
  USING (has_role(auth.uid(),'admin'::app_role) OR has_role(auth.uid(),'moderator'::app_role));

CREATE POLICY "Staff can insert development costs"
  ON public.daily_development_costs FOR INSERT
  WITH CHECK (has_role(auth.uid(),'admin'::app_role) OR has_role(auth.uid(),'moderator'::app_role));

CREATE POLICY "Staff can update development costs"
  ON public.daily_development_costs FOR UPDATE
  USING (has_role(auth.uid(),'admin'::app_role) OR has_role(auth.uid(),'moderator'::app_role));

CREATE POLICY "Staff can delete development costs"
  ON public.daily_development_costs FOR DELETE
  USING (has_role(auth.uid(),'admin'::app_role) OR has_role(auth.uid(),'moderator'::app_role));