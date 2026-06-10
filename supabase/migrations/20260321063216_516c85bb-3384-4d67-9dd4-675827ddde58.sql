
-- Create wishlists table
CREATE TABLE public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(visitor_profile_id, product_id)
);

-- Enable RLS
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (customer auth is phone-based, not supabase auth)
CREATE POLICY "Anyone can insert wishlists" ON public.wishlists FOR INSERT WITH CHECK (true);

-- Anyone can delete wishlists
CREATE POLICY "Anyone can delete wishlists" ON public.wishlists FOR DELETE USING (true);

-- Anyone can view wishlists (filtered by visitor_profile_id in app)
CREATE POLICY "Anyone can view wishlists" ON public.wishlists FOR SELECT USING (true);

-- Admins full access
CREATE POLICY "Admins full access on wishlists" ON public.wishlists FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
