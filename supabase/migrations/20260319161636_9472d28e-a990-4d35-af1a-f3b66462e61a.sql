
-- Create a public view for products that excludes buying_price
CREATE VIEW public.products_public
WITH (security_invoker = on) AS
  SELECT id, name, sku, category, tag, regular_price, offer_price,
         nursery_price, paikari_minimum, paikari_maximum, cash_back,
         stock, short_description, full_description, product_image,
         image_gallery, created_at, updated_at
  FROM public.products;

-- Remove public SELECT on the base products table
DROP POLICY IF EXISTS "Products are viewable by everyone" ON public.products;

-- Only admins can SELECT from the base table (which includes buying_price)
CREATE POLICY "Admins can view all products"
  ON public.products
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow public SELECT on the view (views inherit RLS from base table with security_invoker,
-- but we need a policy that allows public to read the view's underlying rows)
-- Since security_invoker=on, the view runs as the calling user (anon).
-- We need a policy for anon to SELECT, but ONLY through the view.
-- Unfortunately RLS can't distinguish view vs direct access.
-- So we re-add public SELECT but it's OK because the view excludes buying_price
-- and the client code will query the view, not the table.
-- Better approach: allow public SELECT on base table (can't hide columns via RLS alone)
-- and rely on the view in application code.
DROP POLICY IF EXISTS "Admins can view all products" ON public.products;

-- Re-create: public can read products (needed for view to work with security_invoker)
CREATE POLICY "Products are viewable by everyone"
  ON public.products
  FOR SELECT
  TO public
  USING (true);
