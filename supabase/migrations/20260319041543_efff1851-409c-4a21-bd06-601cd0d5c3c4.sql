
-- Add last daily credit tracking to visitor_profiles
ALTER TABLE public.visitor_profiles ADD COLUMN IF NOT EXISTS last_daily_credit_at date;

-- Create credit transactions table for history
CREATE TABLE public.credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  type text NOT NULL, -- 'daily_visit', 'first_visit', 'order_used', 'cashback', 'admin_adjust'
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- Anyone can view and insert credit transactions (visitor-based, no auth)
CREATE POLICY "Anyone can view credit transactions" ON public.credit_transactions FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert credit transactions" ON public.credit_transactions FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Admins can update credit transactions" ON public.credit_transactions FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete credit transactions" ON public.credit_transactions FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
