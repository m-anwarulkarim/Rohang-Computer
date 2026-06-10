
-- Moderators can view visitor_profiles
CREATE POLICY "Moderators can view visitor_profiles"
ON public.visitor_profiles
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can update visitor_profiles
CREATE POLICY "Moderators can update visitor_profiles"
ON public.visitor_profiles
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role))
WITH CHECK (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can view credit_transactions
CREATE POLICY "Moderators can view credit_transactions"
ON public.credit_transactions
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));
