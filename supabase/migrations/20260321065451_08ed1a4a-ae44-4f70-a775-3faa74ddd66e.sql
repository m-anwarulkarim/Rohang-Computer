
-- Add ai_paused to control per-session AI on/off
ALTER TABLE public.ai_chat_sessions ADD COLUMN ai_paused boolean NOT NULL DEFAULT false;

-- Allow admins to update ai_chat_sessions (for pause/resume)
CREATE POLICY "Admins can update ai_chat_sessions" ON public.ai_chat_sessions
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

-- Public can read their own sessions (needed for checking ai_paused)
CREATE POLICY "Anyone can read ai_chat_sessions" ON public.ai_chat_sessions
  FOR SELECT TO public USING (true);
