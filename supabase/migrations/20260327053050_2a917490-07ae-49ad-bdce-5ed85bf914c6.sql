-- Orders table: most queried table
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders (phone);
CREATE INDEX IF NOT EXISTS idx_orders_alt_phone ON public.orders (alt_phone) WHERE alt_phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_visitor_id ON public.orders (visitor_id) WHERE visitor_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_visitor_profile_id ON public.orders (visitor_profile_id) WHERE visitor_profile_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders (status, created_at DESC) WHERE is_deleted = false;

-- Order items: frequently joined
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items (product_id);

-- Visitors: IP search uses array contains
CREATE INDEX IF NOT EXISTS idx_visitors_ip_addresses ON public.visitors USING GIN (ip_addresses);

-- Visitor profiles: phone lookups
CREATE INDEX IF NOT EXISTS idx_visitor_profiles_phone ON public.visitor_profiles (phone);
CREATE INDEX IF NOT EXISTS idx_visitor_profiles_alt_phone ON public.visitor_profiles (alt_phone) WHERE alt_phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_visitor_profiles_visitor_id ON public.visitor_profiles (visitor_id);

-- AI chat sessions: visitor lookup
CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_visitor_id ON public.ai_chat_sessions (visitor_id) WHERE visitor_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_last_message ON public.ai_chat_sessions (last_message_at DESC);

-- SMS logs: time-based queries
CREATE INDEX IF NOT EXISTS idx_sms_logs_created_at ON public.sms_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sms_logs_reason ON public.sms_logs (reason) WHERE reason IS NOT NULL;

-- Product reviews: product lookup
CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON public.product_reviews (product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_status ON public.product_reviews (status);