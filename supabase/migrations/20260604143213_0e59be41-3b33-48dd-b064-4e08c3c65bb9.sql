
-- Update trigger to recognise new super admin email
CREATE OR REPLACE FUNCTION public.assign_super_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.email = 'agroseed.bd@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$function$;

-- Wipe all existing admin/moderator roles
DELETE FROM public.user_roles WHERE role IN ('admin','moderator');

-- Promote existing agroseed.bd@gmail.com user (if any) to admin
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'agroseed.bd@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;
