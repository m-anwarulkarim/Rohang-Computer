
-- 1. Recreate visitor_profiles_safe view with security_invoker=off
-- This allows public users to read profile data WITHOUT password_hash
-- even after we remove the public SELECT policy on the base table
DROP VIEW IF EXISTS public.visitor_profiles_safe;
CREATE VIEW public.visitor_profiles_safe
WITH (security_invoker = off)
AS SELECT 
  id, visitor_id, phone, name, address, alt_phone, district, thana,
  bio, age, gender, profile_picture, cover_photo, username, referral_code,
  credit_balance, phone_verified, user_type, last_active_at, last_daily_credit_at,
  created_at, updated_at
FROM public.visitor_profiles;

-- Grant SELECT on the safe view to all roles
GRANT SELECT ON public.visitor_profiles_safe TO anon, authenticated;

-- 2. Drop the overly permissive public SELECT on visitor_profiles
-- This prevents password_hash from being exposed via direct table access
DROP POLICY "Public can read visitor profiles" ON public.visitor_profiles;

-- 3. Add trigger on visitors table to block sensitive field changes by non-admins
CREATE OR REPLACE FUNCTION public.block_visitor_sensitive_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _role text;
BEGIN
  _role := coalesce(
    current_setting('request.jwt.claim.role', true),
    current_setting('request.jwt.claims', true)::json->>'role',
    'anon'
  );
  IF _role = 'service_role' THEN RETURN NEW; END IF;
  IF _role = 'authenticated' AND public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;

  IF NEW.access_allowed IS DISTINCT FROM OLD.access_allowed THEN
    RAISE EXCEPTION 'Cannot modify access_allowed';
  END IF;
  IF NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
    RAISE EXCEPTION 'Cannot modify admin_notes';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_block_visitor_sensitive_updates
  BEFORE UPDATE ON public.visitors
  FOR EACH ROW EXECUTE FUNCTION public.block_visitor_sensitive_updates();
