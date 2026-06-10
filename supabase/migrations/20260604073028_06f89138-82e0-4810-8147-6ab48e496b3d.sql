CREATE TABLE public.product_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  name text NOT NULL,
  comment text NOT NULL,
  rating integer,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_comments_product ON public.product_comments(product_id, created_at DESC);

GRANT SELECT, INSERT ON public.product_comments TO anon;
GRANT SELECT, INSERT ON public.product_comments TO authenticated;
GRANT ALL ON public.product_comments TO service_role;

ALTER TABLE public.product_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved comments"
  ON public.product_comments FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Anyone can insert comments"
  ON public.product_comments FOR INSERT
  WITH CHECK (
    char_length(trim(name)) BETWEEN 1 AND 60
    AND char_length(trim(comment)) BETWEEN 1 AND 1000
    AND (rating IS NULL OR rating BETWEEN 1 AND 5)
  );

CREATE POLICY "Admins manage comments"
  ON public.product_comments FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));