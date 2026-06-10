-- 1. Drop the dangerous broad public UPDATE policy on visitor_profiles
DROP POLICY IF EXISTS "Public can update visitor profiles" ON public.visitor_profiles;

-- 2. Create a trigger to block sensitive column updates from non-service-role
CREATE OR REPLACE FUNCTION public.block_sensitive_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow service_role to update anything
  IF current_setting('request.jwt.claim.role', true) = 'service_role' THEN
    RETURN NEW;
  END IF;
  
  -- Allow authenticated admins to update anything
  IF current_setting('request.jwt.claim.role', true) = 'authenticated' THEN
    IF public.has_role(auth.uid(), 'admin') THEN
      RETURN NEW;
    END IF;
  END IF;

  -- Block sensitive column changes for public/anon users
  IF NEW.credit_balance IS DISTINCT FROM OLD.credit_balance THEN
    RAISE EXCEPTION 'Cannot modify credit_balance directly';
  END IF;
  
  IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
    RAISE EXCEPTION 'Cannot modify password_hash directly';
  END IF;
  
  IF NEW.phone_verified IS DISTINCT FROM OLD.phone_verified THEN
    RAISE EXCEPTION 'Cannot modify phone_verified directly';
  END IF;
  
  IF NEW.last_daily_credit_at IS DISTINCT FROM OLD.last_daily_credit_at THEN
    RAISE EXCEPTION 'Cannot modify last_daily_credit_at directly';
  END IF;
  
  IF NEW.user_type IS DISTINCT FROM OLD.user_type THEN
    RAISE EXCEPTION 'Cannot modify user_type directly';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_block_sensitive_profile_updates
BEFORE UPDATE ON public.visitor_profiles
FOR EACH ROW
EXECUTE FUNCTION public.block_sensitive_profile_updates();

-- 3. Create restricted public UPDATE policy
CREATE POLICY "Public can update safe profile fields"
ON public.visitor_profiles
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- 4. Remove public SELECT from login_attempts
DROP POLICY IF EXISTS "Public can read login attempts" ON public.login_attempts;

-- 5. Allow service role to read login_attempts  
CREATE POLICY "Service role can read login attempts"
ON public.login_attempts
FOR SELECT
TO public
USING (auth.role() = 'service_role'::text);