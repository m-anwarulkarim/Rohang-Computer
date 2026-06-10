
-- Add referral_code to visitor_profiles
ALTER TABLE public.visitor_profiles ADD COLUMN IF NOT EXISTS referral_code text UNIQUE;

-- Create referrals table
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  referred_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  referrer_credited boolean NOT NULL DEFAULT false,
  referred_credited boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(referrer_id, referred_id)
);
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read referrals" ON public.referrals FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert referrals" ON public.referrals FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Service role full access on referrals" ON public.referrals FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Create saved_addresses table
CREATE TABLE public.saved_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'বাড়ি',
  address text NOT NULL,
  district text,
  thana text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.saved_addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can manage own addresses" ON public.saved_addresses FOR ALL TO public USING (true) WITH CHECK (true);

-- Create product_reviews table
CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(visitor_profile_id, product_id, order_id)
);
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read reviews" ON public.product_reviews FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert reviews" ON public.product_reviews FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update own reviews" ON public.product_reviews FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on reviews" ON public.product_reviews FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
