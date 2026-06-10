DROP POLICY IF EXISTS "Public can read footer settings" ON public.app_settings;
CREATE POLICY "Public can read footer settings"
ON public.app_settings
FOR SELECT
TO anon, authenticated
USING (key = ANY (ARRAY['footer_quick_links'::text, 'footer_categories'::text, 'footer_contact'::text, 'navbar_menu_items'::text]));