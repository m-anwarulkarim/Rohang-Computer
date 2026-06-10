
-- Order notifications table
CREATE TABLE public.order_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  order_number text NOT NULL,
  action text NOT NULL,
  admin_email text,
  customer_name text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view order_notifications" ON public.order_notifications
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on order_notifications" ON public.order_notifications
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- SMS log table
CREATE TABLE public.sms_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL,
  message text NOT NULL,
  reason text,
  result jsonb,
  status text NOT NULL DEFAULT 'sent',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sms_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view sms_logs" ON public.sms_logs
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on sms_logs" ON public.sms_logs
  FOR ALL TO public USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- Trigger: log order creation and status changes
CREATE OR REPLACE FUNCTION public.log_order_notification()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, 'created', NEW.customer_name, NEW.phone);
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_notifications (order_id, order_number, action, customer_name, phone)
    VALUES (NEW.id, NEW.order_id, NEW.status, NEW.customer_name, NEW.phone);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_order_notification
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.log_order_notification();

-- Cleanup function for 24h old data
CREATE OR REPLACE FUNCTION public.cleanup_old_notifications()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  DELETE FROM public.order_notifications WHERE created_at < now() - interval '24 hours';
  DELETE FROM public.sms_logs WHERE created_at < now() - interval '24 hours';
END;
$$;
