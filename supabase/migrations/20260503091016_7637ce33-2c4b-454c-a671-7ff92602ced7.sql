
DROP TRIGGER IF EXISTS trg_auto_flag_message ON public.direct_messages;
DROP TRIGGER IF EXISTS trg_notify_new_support_report ON public.support_messages;
DROP TRIGGER IF EXISTS update_support_messages_updated_at ON public.support_messages;
DROP FUNCTION IF EXISTS public.auto_flag_message() CASCADE;
DROP FUNCTION IF EXISTS public.notify_new_support_report() CASCADE;
DROP TABLE IF EXISTS public.message_flags CASCADE;
DROP TABLE IF EXISTS public.direct_messages CASCADE;
DROP TABLE IF EXISTS public.flagged_keywords CASCADE;
DROP TABLE IF EXISTS public.support_messages CASCADE;
