
-- Customer support messages (direct inbox)
CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid REFERENCES public.visitor_profiles(id) ON DELETE SET NULL,
  customer_name text,
  customer_phone text,
  subject text,
  message text NOT NULL,
  admin_reply text,
  replied_at timestamp with time zone,
  replied_by uuid,
  is_read boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'open',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access on support_messages" ON public.support_messages
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view support_messages" ON public.support_messages
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'moderator'));

CREATE POLICY "Anyone can insert support_messages" ON public.support_messages
  FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Service role full access on support_messages" ON public.support_messages
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- AI chat sessions log
CREATE TABLE public.ai_chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_profile_id uuid REFERENCES public.visitor_profiles(id) ON DELETE SET NULL,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE SET NULL,
  customer_name text,
  customer_phone text,
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  message_count integer NOT NULL DEFAULT 0,
  last_message_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access on ai_chat_sessions" ON public.ai_chat_sessions
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view ai_chat_sessions" ON public.ai_chat_sessions
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'moderator'));

CREATE POLICY "Anyone can insert ai_chat_sessions" ON public.ai_chat_sessions
  FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Anyone can update own ai_chat_sessions" ON public.ai_chat_sessions
  FOR UPDATE TO public USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access on ai_chat_sessions" ON public.ai_chat_sessions
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Support reports (order complaints)
CREATE TABLE public.support_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  order_number text,
  visitor_profile_id uuid REFERENCES public.visitor_profiles(id) ON DELETE SET NULL,
  customer_name text,
  customer_phone text,
  report_type text NOT NULL DEFAULT 'complaint',
  subject text,
  description text NOT NULL,
  admin_response text,
  responded_at timestamp with time zone,
  responded_by uuid,
  status text NOT NULL DEFAULT 'open',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.support_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access on support_reports" ON public.support_reports
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view support_reports" ON public.support_reports
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'moderator'));

CREATE POLICY "Anyone can insert support_reports" ON public.support_reports
  FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Service role full access on support_reports" ON public.support_reports
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Triggers for updated_at
CREATE TRIGGER update_support_messages_updated_at BEFORE UPDATE ON public.support_messages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ai_chat_sessions_updated_at BEFORE UPDATE ON public.ai_chat_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_support_reports_updated_at BEFORE UPDATE ON public.support_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
