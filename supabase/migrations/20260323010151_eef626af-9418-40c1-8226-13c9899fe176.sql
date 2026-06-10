CREATE POLICY "Public can read tracking settings"
ON public.app_settings
FOR SELECT
TO public
USING (key IN ('meta_pixel_id', 'gtm_id'));