
CREATE TABLE public.order_edit_locks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text NOT NULL UNIQUE,
  user_id uuid NOT NULL,
  user_email text,
  user_name text,
  locked_at timestamp with time zone NOT NULL DEFAULT now(),
  heartbeat_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.order_edit_locks ENABLE ROW LEVEL SECURITY;

-- Admins and moderators can do everything
CREATE POLICY "Authenticated can select locks"
  ON public.order_edit_locks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert locks"
  ON public.order_edit_locks FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update locks"
  ON public.order_edit_locks FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can delete locks"
  ON public.order_edit_locks FOR DELETE
  TO authenticated
  USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_edit_locks;
