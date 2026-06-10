
CREATE TABLE public.push_prompt_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  context text NOT NULL DEFAULT 'order_confirmed',
  visitor_id text,
  visitor_profile_id uuid,
  order_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.push_prompt_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert push_prompt_events"
  ON public.push_prompt_events FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admins can view push_prompt_events"
  ON public.push_prompt_events FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
