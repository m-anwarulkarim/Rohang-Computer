ALTER TABLE public.ai_chat_sessions
ADD COLUMN daily_token_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN total_token_count INTEGER NOT NULL DEFAULT 0;