CREATE OR REPLACE VIEW public.products_public AS
SELECT id, name, sku, category, tag, regular_price, offer_price, nursery_price,
       paikari_minimum, paikari_maximum, cash_back, short_description, full_description,
       product_image, image_gallery, created_at, updated_at, position,
       CASE WHEN (stock - reserved_stock) > 0 THEN true ELSE false END AS in_stock
FROM public.products;