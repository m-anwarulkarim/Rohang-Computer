
-- Add incoming_stock column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS incoming_stock integer NOT NULL DEFAULT 0;

-- Create function to get low stock products based on last 30 days sales
CREATE OR REPLACE FUNCTION public.get_low_stock_products()
RETURNS TABLE(
  product_id uuid,
  product_name text,
  product_sku text,
  current_stock integer,
  reserved_stock integer,
  available_stock integer,
  incoming_stock integer,
  last_30d_sold bigint,
  product_image text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.id AS product_id,
    p.name AS product_name,
    p.sku AS product_sku,
    p.stock AS current_stock,
    p.reserved_stock,
    (p.stock - p.reserved_stock) AS available_stock,
    p.incoming_stock,
    COALESCE(s.total_sold, 0) AS last_30d_sold,
    p.product_image
  FROM public.products p
  LEFT JOIN (
    SELECT oi.product_id, SUM(oi.quantity) AS total_sold
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE o.status = 'delivered'
      AND o.updated_at >= now() - interval '30 days'
      AND o.is_deleted = false
    GROUP BY oi.product_id
  ) s ON s.product_id = p.id
  WHERE (p.stock - p.reserved_stock) <= COALESCE(s.total_sold, 0)
    AND COALESCE(s.total_sold, 0) > 0
  ORDER BY 
    CASE WHEN p.incoming_stock > 0 THEN 1 ELSE 0 END,
    (p.stock - p.reserved_stock) - COALESCE(s.total_sold, 0) ASC;
$$;

-- Create trigger to auto-reduce incoming_stock when stock increases
CREATE OR REPLACE FUNCTION public.reduce_incoming_stock_on_restock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.stock > OLD.stock AND OLD.incoming_stock > 0 THEN
    NEW.incoming_stock := GREATEST(0, OLD.incoming_stock - (NEW.stock - OLD.stock));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reduce_incoming_stock ON public.products;
CREATE TRIGGER trg_reduce_incoming_stock
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.reduce_incoming_stock_on_restock();
