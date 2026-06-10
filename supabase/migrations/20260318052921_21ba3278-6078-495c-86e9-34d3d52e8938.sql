
CREATE TABLE public.tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text NOT NULL DEFAULT 'Tag',
  color text NOT NULL DEFAULT 'gray',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tags are viewable by everyone" ON public.tags
  FOR SELECT TO public USING (true);

CREATE POLICY "Admins can insert tags" ON public.tags
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update tags" ON public.tags
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete tags" ON public.tags
  FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));
