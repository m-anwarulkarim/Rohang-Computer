ALTER TABLE public.support_reports ALTER COLUMN status SET DEFAULT 'pending';
UPDATE public.support_reports SET status = 'pending' WHERE status = 'open';