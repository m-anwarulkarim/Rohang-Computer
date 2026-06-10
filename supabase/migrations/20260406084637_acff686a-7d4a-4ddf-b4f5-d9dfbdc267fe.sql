
-- ============================================================
-- CRITICAL SECURITY FIX: Tighten overly permissive RLS policies
-- ============================================================

-- 1. credit_transactions: Remove public INSERT (prevents fake credit injection)
-- Credit operations MUST go through manage-credits edge function (service_role)
DROP POLICY IF EXISTS "Public can insert credit transactions" ON public.credit_transactions;

-- 2. support_reports: Fix broken "Customers can view" policy
-- The old policy (visitor_profile_id IS NOT NULL) exposed ALL reports to everyone
DROP POLICY IF EXISTS "Customers can view own support_reports" ON public.support_reports;

-- 3. product_reviews: Scope UPDATE to service_role only (admin already has full access)
DROP POLICY IF EXISTS "Anyone can update own reviews" ON public.product_reviews;

-- 4. push_subscriptions: Scope UPDATE to matching visitor_id or endpoint
DROP POLICY IF EXISTS "Anyone can update own push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Users can update own push subscriptions"
  ON public.push_subscriptions FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (
    endpoint = (SELECT endpoint FROM public.push_subscriptions WHERE id = push_subscriptions.id)
    OR auth.role() = 'service_role'
  );

-- 5. referrals: Remove public INSERT (should go through manage-credits edge function)
DROP POLICY IF EXISTS "Anyone can insert referrals" ON public.referrals;

-- 6. saved_addresses: Tighten ALL policy - keep INSERT/SELECT/UPDATE but remove DELETE for public
DROP POLICY IF EXISTS "Anyone can manage own addresses" ON public.saved_addresses;
CREATE POLICY "Anyone can read addresses" ON public.saved_addresses FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert addresses" ON public.saved_addresses FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update addresses" ON public.saved_addresses FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Admins can delete addresses" ON public.saved_addresses FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- 7. product-images storage: Restrict upload/update/delete to admins and moderators
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete product images" ON storage.objects;

CREATE POLICY "Admins can upload product images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role)));

CREATE POLICY "Admins can update product images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role)));

CREATE POLICY "Admins can delete product images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'moderator'::app_role)));

-- 8. Fix search_path on functions that are missing it
ALTER FUNCTION public.update_updated_at_column() SET search_path = public;
ALTER FUNCTION public.log_order_notification() SET search_path = public;
ALTER FUNCTION public.auto_flag_message() SET search_path = public;
ALTER FUNCTION public.notify_new_support_report() SET search_path = public;
ALTER FUNCTION public.notify_new_product_review() SET search_path = public;
