CREATE OR REPLACE FUNCTION public.block_sensitive_profile_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _role text;
  _is_admin boolean;
BEGIN
  -- Get the current role from JWT
  _role := coalesce(
    current_setting('request.jwt.claim.role', true),
    current_setting('request.jwt.claims', true)::json->>'role',
    'anon'
  );

  -- Allow service_role to update anything
  IF _role = 'service_role' THEN
    RETURN NEW;
  END IF;
  
  -- Allow authenticated admins to update anything
  IF _role = 'authenticated' THEN
    SELECT public.has_role(auth.uid(), 'admin') INTO _is_admin;
    IF _is_admin THEN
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