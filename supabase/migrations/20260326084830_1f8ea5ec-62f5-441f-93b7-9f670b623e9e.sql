
-- Populate slugs from SKU + short UUID
UPDATE public.products
SET slug = LOWER(
  REGEXP_REPLACE(
    REGEXP_REPLACE(
      REGEXP_REPLACE(
        REGEXP_REPLACE(sku, '[^\w\s-]', '', 'g'),
        '\s+', '-', 'g'
      ),
      '-+', '-', 'g'
    ),
    '(^-+|-+$)', '', 'g'
  )
) || '-' || SUBSTR(id::text, 1, 6)
WHERE slug IS NULL;

-- Unique index
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_unique ON public.products (slug) WHERE slug IS NOT NULL;

-- Drop and recreate view with slug
DROP VIEW IF EXISTS public.products_public;
CREATE VIEW public.products_public AS
SELECT
  id, name, sku, slug,
  regular_price, offer_price,
  nursery_price, paikari_minimum, paikari_maximum,
  cash_back, category, tag,
  product_image, image_gallery,
  short_description, full_description,
  position, created_at, updated_at,
  (stock - reserved_stock) > 0 AS in_stock
FROM public.products;

-- Auto slug trigger
CREATE OR REPLACE FUNCTION public.auto_generate_product_slug()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := LOWER(
      REGEXP_REPLACE(
        REGEXP_REPLACE(
          REGEXP_REPLACE(
            REGEXP_REPLACE(COALESCE(NEW.sku, NEW.name), '[^\w\s-]', '', 'g'),
            '\s+', '-', 'g'
          ),
          '-+', '-', 'g'
        ),
        '(^-+|-+$)', '', 'g'
      )
    ) || '-' || SUBSTR(NEW.id::text, 1, 6);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_slug ON public.products;
CREATE TRIGGER trg_auto_slug
BEFORE INSERT ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.auto_generate_product_slug();
