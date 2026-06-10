
-- Enable pg_trgm extension for fuzzy text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create fuzzy product search function using trigram similarity
CREATE OR REPLACE FUNCTION public.fuzzy_search_products(
  search_query text,
  similarity_threshold float DEFAULT 0.15,
  max_results int DEFAULT 10
)
RETURNS TABLE(
  id uuid,
  name text,
  sku text,
  regular_price numeric,
  offer_price numeric,
  nursery_price numeric,
  paikari_maximum numeric,
  stock int,
  reserved_stock int,
  category text,
  tag text,
  short_description text,
  full_description text,
  cash_back numeric,
  product_image text,
  similarity_score float
)
LANGUAGE sql
STABLE
SECURITY DEFINER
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
  WHERE
    similarity(search_query, p.name) > similarity_threshold
    OR similarity(search_query, COALESCE(p.category, '')) > similarity_threshold
    OR similarity(search_query, COALESCE(p.sku, '')) > similarity_threshold
    OR similarity(search_query, COALESCE(p.tag, '')) > similarity_threshold
  ORDER BY similarity_score DESC
  LIMIT max_results;
$$;
