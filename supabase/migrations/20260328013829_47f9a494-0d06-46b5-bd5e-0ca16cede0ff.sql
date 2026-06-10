ALTER TABLE public.ai_chat_sessions
ADD COLUMN daily_message_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN last_reset_date DATE DEFAULT CURRENT_DATE;