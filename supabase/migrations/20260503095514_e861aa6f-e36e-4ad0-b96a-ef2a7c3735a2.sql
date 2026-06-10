CREATE OR REPLACE FUNCTION public.block_sensitive_profile_updates()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _role text;
  _is_admin boolean;
  _is_moderator boolean;
BEGIN
  _role := coalesce(
    current_setting('request.jwt.claim.role', true),
    current_setting('request.jwt.claims', true)::json->>'role',
    'anon'
  );
  IF _role = 'service_role' THEN RETURN NEW; END IF;
  IF _role = 'authenticated' THEN
    SELECT public.has_role(auth.uid(), 'admin') INTO _is_admin;
    IF _is_admin THEN RETURN NEW; END IF;
    SELECT public.has_role(auth.uid(), 'moderator') INTO _is_moderator;
    IF _is_moderator THEN
      IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
        RAISE EXCEPTION 'Moderators cannot modify password_hash directly';
      END IF;
      RETURN NEW;
    END IF;
  END IF;
  IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
    RAISE EXCEPTION 'Cannot modify password_hash directly';
  END IF;
  IF NEW.phone_verified IS DISTINCT FROM OLD.phone_verified THEN
    RAISE EXCEPTION 'Cannot modify phone_verified directly';
  END IF;
  IF NEW.user_type IS DISTINCT FROM OLD.user_type THEN
    RAISE EXCEPTION 'Cannot modify user_type directly';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TABLE IF EXISTS public.credit_transactions CASCADE;

DROP VIEW IF EXISTS public.visitor_profiles_safe CASCADE;

ALTER TABLE public.visitor_profiles DROP COLUMN IF EXISTS credit_balance CASCADE;
ALTER TABLE public.visitor_profiles DROP COLUMN IF EXISTS last_daily_credit_at CASCADE;

CREATE OR REPLACE VIEW public.visitor_profiles_safe AS
SELECT id, visitor_id, phone, name, alt_phone, district, thana, address,
       gender, age, bio, profile_picture, cover_photo, username, referral_code,
       user_type, phone_verified, last_active_at, created_at, updated_at
FROM public.visitor_profiles;

GRANT SELECT ON public.visitor_profiles_safe TO anon, authenticated;