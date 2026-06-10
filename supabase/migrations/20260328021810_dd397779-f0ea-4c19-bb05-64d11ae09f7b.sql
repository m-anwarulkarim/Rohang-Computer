CREATE OR REPLACE FUNCTION public.auto_flag_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  kw RECORD;
BEGIN
  FOR kw IN SELECT keyword, severity FROM public.flagged_keywords
  LOOP
    IF position(lower(kw.keyword) in lower(NEW.message)) > 0 THEN
      INSERT INTO public.message_flags (message_id, keyword, severity)
      VALUES (NEW.id, kw.keyword, kw.severity);
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_auto_flag_message
AFTER INSERT ON public.direct_messages
FOR EACH ROW EXECUTE FUNCTION public.auto_flag_message();