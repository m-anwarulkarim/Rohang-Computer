
-- Add traffic source columns to visitors table
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS traffic_source text DEFAULT 'direct';
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS utm_source text;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS utm_medium text;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS utm_campaign text;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS referrer_url text;

-- Add traffic source to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS traffic_source text DEFAULT 'direct';
