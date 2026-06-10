-- Add last_active_at column to visitor_profiles
ALTER TABLE public.visitor_profiles 
ADD COLUMN IF NOT EXISTS last_active_at timestamp with time zone DEFAULT now();