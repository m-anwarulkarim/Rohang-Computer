
CREATE POLICY "Moderators can update support_reports"
ON public.support_reports
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role))
WITH CHECK (has_role(auth.uid(), 'moderator'::app_role));
