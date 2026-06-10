
-- Recreate view without stock column
DROP VIEW IF EXISTS public.products_public;

CREATE VIEW public.products_public
WITH (security_invoker = on) AS
  SELECT id, name, sku, category, tag, regular_price, offer_price,
         nursery_price, paikari_minimum, paikari_maximum, cash_back,
         short_description, full_description, product_image,
         image_gallery, created_at, updated_at,
         CASE WHEN stock > 0 THEN true ELSE false END AS in_stock
  FROM public.products;
