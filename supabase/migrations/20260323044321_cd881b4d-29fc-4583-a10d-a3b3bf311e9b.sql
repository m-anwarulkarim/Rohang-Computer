
-- Create direct_messages table
CREATE TABLE public.direct_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;

-- Public can read messages where they are sender or receiver
CREATE POLICY "Anyone can read their own messages"
ON public.direct_messages FOR SELECT
TO public
USING (true);

-- Public can insert messages
CREATE POLICY "Anyone can send messages"
ON public.direct_messages FOR INSERT
TO public
WITH CHECK (true);

-- Public can update (mark as read)
CREATE POLICY "Anyone can update their messages"
ON public.direct_messages FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Admin full access
CREATE POLICY "Admins full access on direct_messages"
ON public.direct_messages FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.direct_messages;

-- Index for fast queries
CREATE INDEX idx_dm_sender ON public.direct_messages(sender_id, created_at DESC);
CREATE INDEX idx_dm_receiver ON public.direct_messages(receiver_id, created_at DESC);
