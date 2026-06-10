DO $$
DECLARE
  r RECORD;
  new_url TEXT;
  new_urls TEXT[];
  gallery_url TEXT;
BEGIN
  FOR r IN SELECT id, product_image, image_gallery FROM products WHERE product_image LIKE 'https://bij-bd.com%' LOOP
    new_url := 'https://afwshccobrpdhzcwtgvs.supabase.co/storage/v1/object/public/product-images/' || LEFT(MD5(r.product_image), 12) || '.webp';
    UPDATE products SET product_image = new_url WHERE id = r.id;
    
    IF r.image_gallery IS NOT NULL THEN
      new_urls := ARRAY[]::TEXT[];
      FOREACH gallery_url IN ARRAY r.image_gallery LOOP
        IF gallery_url LIKE 'https://bij-bd.com%' THEN
          new_urls := array_append(new_urls, 'https://afwshccobrpdhzcwtgvs.supabase.co/storage/v1/object/public/product-images/' || LEFT(MD5(gallery_url), 12) || '.webp');
        ELSE
          new_urls := array_append(new_urls, gallery_url);
        END IF;
      END LOOP;
      UPDATE products SET image_gallery = new_urls WHERE id = r.id;
    END IF;
  END LOOP;
END $$;