DELETE FROM public.import_progress a
USING public.import_progress b
WHERE a.source = b.source
  AND (
    a.updated_at < b.updated_at
    OR (a.updated_at = b.updated_at AND a.created_at < b.created_at)
    OR (a.updated_at = b.updated_at AND a.created_at = b.created_at AND a.id < b.id)
  );

CREATE UNIQUE INDEX IF NOT EXISTS import_progress_source_uidx
ON public.import_progress (source);

ALTER TABLE public.import_progress
ADD COLUMN IF NOT EXISTS log_lines text[] NOT NULL DEFAULT ARRAY[]::text[],
ADD COLUMN IF NOT EXISTS locked_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS last_error_message text;

CREATE OR REPLACE FUNCTION public.claim_import_progress_job(
  p_source text,
  p_stale_after_seconds integer DEFAULT 600
)
RETURNS public.import_progress
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_job public.import_progress;
BEGIN
  WITH candidate AS (
    SELECT id
    FROM public.import_progress
    WHERE source = p_source
      AND status = 'running'
      AND (
        locked_at IS NULL
        OR locked_at < now() - make_interval(secs => p_stale_after_seconds)
      )
    ORDER BY updated_at DESC, created_at DESC
    LIMIT 1
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.import_progress ip
  SET locked_at = now(),
      last_run_at = now(),
      updated_at = now()
  FROM candidate
  WHERE ip.id = candidate.id
  RETURNING ip.* INTO v_job;

  RETURN v_job;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_import_progress_job(
  p_job_id uuid,
  p_status text DEFAULT NULL,
  p_last_error_message text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.import_progress
  SET locked_at = NULL,
      last_error_message = COALESCE(p_last_error_message, last_error_message),
      status = COALESCE(p_status, status),
      updated_at = now()
  WHERE id = p_job_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.append_import_progress_log(
  p_job_id uuid,
  p_message text,
  p_limit integer DEFAULT 50
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_logs text[];
  v_count integer;
  v_start integer;
BEGIN
  SELECT COALESCE(log_lines, ARRAY[]::text[]) || ARRAY[p_message]
  INTO v_logs
  FROM public.import_progress
  WHERE id = p_job_id;

  IF v_logs IS NULL THEN
    v_logs := ARRAY[p_message];
  END IF;

  v_count := COALESCE(array_length(v_logs, 1), 0);
  v_start := GREATEST(v_count - p_limit + 1, 1);

  UPDATE public.import_progress
  SET log_lines = v_logs[v_start:v_count],
      updated_at = now()
  WHERE id = p_job_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.trigger_woocommerce_orders_import()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_supabase_url text;
  v_anon_key text;
  v_running boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM public.import_progress
    WHERE source = 'woocommerce_orders'
      AND status = 'running'
  ) INTO v_running;

  IF NOT v_running THEN
    RETURN;
  END IF;

  SELECT value INTO v_supabase_url
  FROM public.app_settings
  WHERE key = 'supabase_url'
  LIMIT 1;

  SELECT value INTO v_anon_key
  FROM public.app_settings
  WHERE key = 'supabase_anon_key'
  LIMIT 1;

  IF v_supabase_url IS NULL OR v_anon_key IS NULL THEN
    RETURN;
  END IF;

  PERFORM net.http_post(
    url := v_supabase_url || '/functions/v1/import-wc-orders',
    body := jsonb_build_object(
      'source', 'woocommerce_orders'
    ),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_anon_key
    )
  );
END;
$$;

DO $$
BEGIN
  BEGIN
    PERFORM cron.unschedule('woocommerce-orders-import-runner');
  EXCEPTION
    WHEN OTHERS THEN
      NULL;
  END;

  PERFORM cron.schedule(
    'woocommerce-orders-import-runner',
    '* * * * *',
    'SELECT public.trigger_woocommerce_orders_import();'
  );
END;
$$;