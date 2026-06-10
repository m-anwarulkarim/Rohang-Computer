-- Create three main categories
INSERT INTO public.categories (name, display_name, position) VALUES
  ('সবজি', 'সবজি বীজ', 1),
  ('ফল', 'ফল বীজ', 2),
  ('ফুল', 'ফুল বীজ', 3)
ON CONFLICT DO NOTHING;

-- Assign category = 'ফুল' for flowers
UPDATE public.products SET category = 'ফুল'
WHERE sku IN ('SH2860', 'SH2862', 'SH1427');

-- Assign category = 'ফল' for fruits
UPDATE public.products SET category = 'ফল'
WHERE sku IN ('SH374', 'SH368', 'SH370', 'SH372', 'SH364', 'SH397', 'SH1462');

-- Everything else (active, no category yet) → সবজি
UPDATE public.products SET category = 'সবজি'
WHERE is_hidden = false AND (category IS NULL OR category = '' OR category NOT IN ('ফুল', 'ফল', 'সবজি'));