ALTER TABLE public.visitor_profiles ADD COLUMN username text UNIQUE DEFAULT NULL;
CREATE INDEX idx_visitor_profiles_username ON public.visitor_profiles(username) WHERE username IS NOT NULL;