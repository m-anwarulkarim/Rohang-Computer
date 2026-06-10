
-- Add priority and admin_notes to support_reports
ALTER TABLE public.support_reports 
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS admin_notes jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Add comment for clarity
COMMENT ON COLUMN public.support_reports.priority IS 'urgent, normal, low';
COMMENT ON COLUMN public.support_reports.admin_notes IS 'Array of {text, admin_email, created_at}';
