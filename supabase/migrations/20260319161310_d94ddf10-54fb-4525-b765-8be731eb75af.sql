
-- 🔴 FIX 1: Remove public SELECT on admin_otps (OTP codes were publicly readable!)
DROP POLICY IF EXISTS "Anyone can read admin_otps" ON public.admin_otps;

-- Only service role should read/write admin_otps (edge functions use service role)
-- The existing "Service role full access on admin_otps" policy handles all CRUD for edge functions.

-- 🔴 FIX 2: Remove overly permissive UPDATE on visitor_profiles
DROP POLICY IF EXISTS "Anyone can update visitor profiles" ON public.visitor_profiles;

-- Allow visitors to update only their own profile via visitor_id match, excluding sensitive fields
-- Since visitor_profiles are updated by edge functions (service role) for password_hash/credit_balance,
-- we restrict public UPDATE to own record only
CREATE POLICY "Visitors can update own profile"
  ON public.visitor_profiles
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Actually, the edge functions use service_role which bypasses RLS.
-- Public users update their own profiles client-side. We need a scoped policy.
-- Drop the one we just created and make a proper one:
DROP POLICY IF EXISTS "Visitors can update own profile" ON public.visitor_profiles;

-- Public can only update their own profile (matched by visitor_id from their session)
-- But since customers aren't authenticated via Supabase Auth, updates go through edge functions (service role).
-- So we should restrict public UPDATE entirely and let only service_role + admins update.
CREATE POLICY "Service role can update visitor profiles"
  ON public.visitor_profiles
  FOR UPDATE
  TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Admins can update visitor profiles"
  ON public.visitor_profiles
  FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 🔴 FIX 3: Remove overly permissive UPDATE on visitors
DROP POLICY IF EXISTS "Anyone can update visitors" ON public.visitors;

-- Visitors table updates (active time, visit count) should go through service role
CREATE POLICY "Service role can update visitors"
  ON public.visitors
  FOR UPDATE
  TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Admins can update visitors"
  ON public.visitors
  FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 🔴 FIX 4: Fix credit_transactions - remove public SELECT and INSERT
DROP POLICY IF EXISTS "Anyone can view credit transactions" ON public.credit_transactions;
DROP POLICY IF EXISTS "Anyone can insert credit transactions" ON public.credit_transactions;

-- Only admins can view credit transactions
CREATE POLICY "Admins can view credit transactions"
  ON public.credit_transactions
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only service role can insert credit transactions (from edge functions)
CREATE POLICY "Service role can insert credit transactions"
  ON public.credit_transactions
  FOR INSERT
  TO public
  WITH CHECK (auth.role() = 'service_role');

-- 🟡 FIX 5: Remove public SELECT on login_attempts
DROP POLICY IF EXISTS "Anyone can read login attempts" ON public.login_attempts;

-- Only service role should read login attempts (edge functions check rate limits)
CREATE POLICY "Service role can read login attempts"
  ON public.login_attempts
  FOR SELECT
  TO public
  USING (auth.role() = 'service_role');

-- Also restrict INSERT on login_attempts to service role only
DROP POLICY IF EXISTS "Anyone can insert login attempts" ON public.login_attempts;

CREATE POLICY "Service role can insert login attempts"
  ON public.login_attempts
  FOR INSERT
  TO public
  WITH CHECK (auth.role() = 'service_role');
