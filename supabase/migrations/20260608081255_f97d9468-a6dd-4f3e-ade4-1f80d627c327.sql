
-- Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated can read profiles" ON public.profiles;
CREATE POLICY "Authenticated can read profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;
CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Roles
CREATE TABLE IF NOT EXISTS public.rc_user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.rc_user_roles TO authenticated;
GRANT ALL ON public.rc_user_roles TO service_role;

ALTER TABLE public.rc_user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.rc_has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.rc_user_roles WHERE user_id = _user_id AND role = _role)
$$;

DROP POLICY IF EXISTS "Authenticated can read roles" ON public.rc_user_roles;
CREATE POLICY "Authenticated can read roles" ON public.rc_user_roles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Owners manage roles" ON public.rc_user_roles;
CREATE POLICY "Owners manage roles" ON public.rc_user_roles
  FOR ALL TO authenticated
  USING (public.rc_has_role(auth.uid(), 'owner'))
  WITH CHECK (public.rc_has_role(auth.uid(), 'owner'));

DROP TRIGGER IF EXISTS rc_profiles_updated_at ON public.profiles;
CREATE TRIGGER rc_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.rc_handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;

  -- Bootstrap: first user becomes owner
  IF NOT EXISTS (SELECT 1 FROM public.rc_user_roles WHERE role = 'owner') THEN
    INSERT INTO public.rc_user_roles (user_id, role) VALUES (NEW.id, 'owner');
    INSERT INTO public.rc_user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_rc ON auth.users;
CREATE TRIGGER on_auth_user_created_rc
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.rc_handle_new_user();
