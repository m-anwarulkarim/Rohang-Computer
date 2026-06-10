
-- Allow public to read footer link settings
DROP POLICY IF EXISTS "Public can read footer settings" ON public.app_settings;
CREATE POLICY "Public can read footer settings"
ON public.app_settings
FOR SELECT
TO anon, authenticated
USING (key = ANY (ARRAY['footer_quick_links'::text, 'footer_categories'::text, 'footer_contact'::text]));

GRANT SELECT ON public.app_settings TO anon;

-- Seed defaults if not present
INSERT INTO public.app_settings (key, value) VALUES
  ('footer_quick_links', '[{"label":"হোম","href":"/"},{"label":"ক্যাটাগরি","href":"/categories"},{"label":"অফার","href":"/"},{"label":"সাহায্য","href":"/help"}]'),
  ('footer_categories', '[{"label":"সবজির বীজ","href":"/categories"},{"label":"ফুলের বীজ","href":"/categories"},{"label":"ফলের বীজ","href":"/categories"},{"label":"ঔষধি বীজ","href":"/categories"}]')
ON CONFLICT (key) DO NOTHING;
