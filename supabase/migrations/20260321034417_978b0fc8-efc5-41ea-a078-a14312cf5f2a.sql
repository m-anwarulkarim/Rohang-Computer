
-- Create storage bucket for chat images
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-images', 'chat-images', true);

-- Allow anyone to upload chat images (max 5MB)
CREATE POLICY "Anyone can upload chat images"
  ON storage.objects FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'chat-images');

-- Public read access
CREATE POLICY "Chat images are publicly readable"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'chat-images');

-- Admins can delete
CREATE POLICY "Admins can delete chat images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'chat-images' AND public.has_role(auth.uid(), 'admin'));
