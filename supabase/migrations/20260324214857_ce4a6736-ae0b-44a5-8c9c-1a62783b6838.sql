CREATE TABLE public.import_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'ecomdrive',
  current_invoice integer NOT NULL DEFAULT 1,
  max_invoice integer NOT NULL DEFAULT 39000,
  total_imported integer NOT NULL DEFAULT 0,
  total_skipped integer NOT NULL DEFAULT 0,
  total_errors integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'paused',
  batch_size integer NOT NULL DEFAULT 25,
  started_at timestamptz,
  last_run_at timestamptz,
  error_log jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.import_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage import_progress" ON public.import_progress
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on import_progress" ON public.import_progress
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');