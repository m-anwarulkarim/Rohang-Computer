CREATE POLICY "Moderators can view order_notifications"
ON public.order_notifications
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));