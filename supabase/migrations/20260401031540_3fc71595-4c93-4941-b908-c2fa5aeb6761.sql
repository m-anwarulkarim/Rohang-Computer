CREATE POLICY "Admins can delete sms_logs"
ON public.sms_logs
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));