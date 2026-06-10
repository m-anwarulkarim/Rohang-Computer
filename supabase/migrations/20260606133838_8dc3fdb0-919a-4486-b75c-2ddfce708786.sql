
CREATE TABLE public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  cta text NOT NULL DEFAULT '',
  href text NOT NULL DEFAULT '/',
  image text NOT NULL DEFAULT '',
  gradient text NOT NULL DEFAULT 'from-emerald-600/90 to-green-500/70',
  position int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.hero_slides TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.hero_slides TO authenticated;
GRANT ALL ON public.hero_slides TO service_role;

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hero slides viewable by everyone" ON public.hero_slides FOR SELECT USING (true);
CREATE POLICY "Admins insert hero slides" ON public.hero_slides FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update hero slides" ON public.hero_slides FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins delete hero slides" ON public.hero_slides FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER hero_slides_updated_at BEFORE UPDATE ON public.hero_slides
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.hero_slides (title, subtitle, cta, href, image, gradient, position) VALUES
('সেরা মানের সবজি বীজ', '১০০% অরিজিনাল ও উচ্চ ফলনশীল বীজ — সারাদেশে দ্রুত ডেলিভারি', 'এখনই কিনুন', '/shop/vegetable-seeds', 'https://images.unsplash.com/photo-1592419044706-39796d40f98c?w=1200&q=80&auto=format&fit=crop', 'from-emerald-600/90 to-green-500/70', 1),
('রঙিন ফুলের বাগান গড়ুন', 'প্রিমিয়াম ফুল বীজে ভরে উঠুক আপনার ছাদ ও বাগান', 'ফুল বীজ দেখুন', '/shop/flower-seeds', 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1200&q=80&auto=format&fit=crop', 'from-pink-600/90 to-rose-500/70', 2),
('মিষ্টি ফলের বীজ সংগ্রহ', 'তরমুজ, স্ট্রবেরি সহ দেশি-বিদেশি ফলের বীজ এখন হাতের নাগালে', 'ফল বীজ দেখুন', '/shop/fruit-seeds', 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=1200&q=80&auto=format&fit=crop', 'from-orange-600/90 to-amber-500/70', 3);
