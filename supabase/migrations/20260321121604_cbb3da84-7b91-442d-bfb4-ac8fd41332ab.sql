CREATE POLICY "Public can read own visitor"
  ON public.visitors
  FOR SELECT
  TO public
  USING (true);