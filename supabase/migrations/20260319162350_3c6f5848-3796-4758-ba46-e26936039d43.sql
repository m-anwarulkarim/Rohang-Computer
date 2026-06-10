
-- Add position column to categories (default 0, lower number = higher priority)
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

-- Add position column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

-- Update the products_public view to include position
DROP VIEW IF EXISTS public.products_public;

CREATE VIEW public.products_public
WITH (security_invoker = on) AS
  SELECT id, name, sku, category, tag, regular_price, offer_price,
         nursery_price, paikari_minimum, paikari_maximum, cash_back,
         short_description, full_description, product_image,
         image_gallery, created_at, updated_at, position,
         CASE WHEN stock > 0 THEN true ELSE false END AS in_stock
  FROM public.products;
