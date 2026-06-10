
CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(endpoint)
);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert push subscriptions" ON public.push_subscriptions
  FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Anyone can update own push subscriptions" ON public.push_subscriptions
  FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access on push_subscriptions" ON public.push_subscriptions
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Admins can view push_subscriptions" ON public.push_subscriptions
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
