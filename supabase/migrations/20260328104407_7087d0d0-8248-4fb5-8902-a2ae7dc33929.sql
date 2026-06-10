
CREATE OR REPLACE FUNCTION public.fuzzy_search_products(search_query text, similarity_threshold double precision DEFAULT 0.15, max_results integer DEFAULT 10)
 RETURNS TABLE(id uuid, name text, sku text, regular_price numeric, offer_price numeric, nursery_price numeric, paikari_maximum numeric, stock integer, reserved_stock integer, category text, tag text, short_description text, full_description text, cash_back numeric, product_image text, similarity_score double precision)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  SELECT
    p.id, p.name, p.sku, p.regular_price, p.offer_price,
    p.nursery_price, p.paikari_maximum, p.stock, p.reserved_stock,
    p.category, p.tag, p.short_description, p.full_description,
    p.cash_back, p.product_image,
    GREATEST(
      similarity(search_query, p.name),
      similarity(search_query, COALESCE(p.category, '')),
      similarity(search_query, COALESCE(p.sku, '')),
      similarity(search_query, COALESCE(p.tag, ''))
    )::float AS similarity_score
  FROM public.products p
  WHERE p.is_hidden = false
    AND (
      similarity(search_query, p.name) > similarity_threshold
      OR similarity(search_query, COALESCE(p.category, '')) > similarity_threshold
      OR similarity(search_query, COALESCE(p.sku, '')) > similarity_threshold
      OR similarity(search_query, COALESCE(p.tag, '')) > similarity_threshold
    )
  ORDER BY similarity_score DESC
  LIMIT max_results;
$$;
