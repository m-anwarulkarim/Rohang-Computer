-- Attach manage_order_stock trigger to orders table
CREATE TRIGGER trigger_manage_order_stock
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.manage_order_stock();

-- Attach reduce_incoming_stock_on_restock trigger to products table
CREATE TRIGGER trigger_reduce_incoming_stock
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  WHEN (NEW.stock > OLD.stock AND OLD.incoming_stock > 0)
  EXECUTE FUNCTION public.reduce_incoming_stock_on_restock();

-- Attach order notification trigger
CREATE TRIGGER trigger_log_order_notification
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.log_order_notification();

-- Attach block_sensitive_profile_updates trigger
CREATE TRIGGER trigger_block_sensitive_updates
  BEFORE UPDATE ON public.visitor_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.block_sensitive_profile_updates();

-- Attach updated_at triggers
CREATE TRIGGER trigger_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trigger_visitor_profiles_updated_at
  BEFORE UPDATE ON public.visitor_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();