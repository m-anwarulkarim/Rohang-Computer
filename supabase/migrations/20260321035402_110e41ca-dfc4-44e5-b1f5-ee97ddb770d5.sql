
-- RAG Documents table
CREATE TABLE public.rag_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  file_name text,
  file_type text DEFAULT 'text',
  content_preview text,
  total_chunks integer DEFAULT 0,
  status text DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.rag_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage rag_documents" ON public.rag_documents
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on rag_documents" ON public.rag_documents
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- RAG Chunks table with vector embeddings
CREATE TABLE public.rag_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES public.rag_documents(id) ON DELETE CASCADE NOT NULL,
  chunk_index integer NOT NULL DEFAULT 0,
  content text NOT NULL,
  embedding extensions.vector(768),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.rag_chunks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage rag_chunks" ON public.rag_chunks
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role full access on rag_chunks" ON public.rag_chunks
  FOR ALL TO public
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Create HNSW index for fast similarity search
CREATE INDEX rag_chunks_embedding_idx ON public.rag_chunks
  USING hnsw (embedding extensions.vector_cosine_ops);

-- Similarity search function
CREATE OR REPLACE FUNCTION public.match_rag_chunks(
  query_embedding extensions.vector(768),
  match_threshold float DEFAULT 0.3,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  SELECT
    rc.id,
    rc.document_id,
    rc.content,
    (1 - (rc.embedding <=> query_embedding))::float AS similarity
  FROM public.rag_chunks rc
  WHERE rc.embedding IS NOT NULL
    AND (1 - (rc.embedding <=> query_embedding))::float > match_threshold
  ORDER BY rc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Storage bucket for RAG documents
INSERT INTO storage.buckets (id, name, public) VALUES ('rag-documents', 'rag-documents', false);

CREATE POLICY "Admins can upload rag documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'rag-documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can read rag documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'rag-documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete rag documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'rag-documents' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role rag documents"
  ON storage.objects FOR ALL TO public
  USING (bucket_id = 'rag-documents' AND auth.role() = 'service_role')
  WITH CHECK (bucket_id = 'rag-documents' AND auth.role() = 'service_role');
