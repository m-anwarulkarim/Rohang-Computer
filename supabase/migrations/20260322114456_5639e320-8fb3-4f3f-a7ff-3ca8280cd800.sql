CREATE POLICY "Public can read own visitor profile"
  ON public.visitor_profiles
  FOR SELECT
  TO public
  USING (true);