
-- Main visitors table: one row per unique browser fingerprint
CREATE TABLE public.visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fingerprint text UNIQUE NOT NULL,
  ip_addresses text[] DEFAULT '{}',
  first_visit_at timestamptz NOT NULL DEFAULT now(),
  total_active_time_seconds integer NOT NULL DEFAULT 0,
  total_visit_count integer NOT NULL DEFAULT 1,
  admin_notes text,
  access_allowed boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Profiles under a visitor, keyed by phone number
CREATE TABLE public.visitor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE NOT NULL,
  phone text NOT NULL,
  name text,
  alt_phone text,
  address text,
  district text,
  thana text,
  profile_picture text,
  cover_photo text,
  credit_balance numeric NOT NULL DEFAULT 0,
  gender text,
  user_type text DEFAULT 'regular',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(visitor_id, phone)
);

-- Auto-update updated_at
CREATE TRIGGER update_visitors_updated_at
  BEFORE UPDATE ON public.visitors
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_visitor_profiles_updated_at
  BEFORE UPDATE ON public.visitor_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for visitors
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert visitors"
  ON public.visitors FOR INSERT TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can view visitors"
  ON public.visitors FOR SELECT TO public
  USING (true);

CREATE POLICY "Anyone can update visitors"
  ON public.visitors FOR UPDATE TO public
  USING (true);

CREATE POLICY "Admins can delete visitors"
  ON public.visitors FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'));

-- RLS for visitor_profiles
ALTER TABLE public.visitor_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert visitor profiles"
  ON public.visitor_profiles FOR INSERT TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can view visitor profiles"
  ON public.visitor_profiles FOR SELECT TO public
  USING (true);

CREATE POLICY "Anyone can update visitor profiles"
  ON public.visitor_profiles FOR UPDATE TO public
  USING (true);

CREATE POLICY "Admins can delete visitor profiles"
  ON public.visitor_profiles FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'));
