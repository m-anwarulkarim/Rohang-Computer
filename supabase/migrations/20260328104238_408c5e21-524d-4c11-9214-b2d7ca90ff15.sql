
CREATE OR REPLACE VIEW public.products_public AS
SELECT
  id, name, sku, slug,
  regular_price, offer_price, nursery_price,
  paikari_minimum, paikari_maximum,
  cash_back, category, tag,
  product_image, image_gallery,
  short_description, full_description,
  position, created_at, updated_at,
  (stock - reserved_stock) > 0 AS in_stock
FROM public.products
WHERE is_hidden = false;
