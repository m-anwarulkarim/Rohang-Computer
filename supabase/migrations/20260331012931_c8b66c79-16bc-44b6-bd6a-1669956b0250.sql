-- Re-create order notification trigger
CREATE OR REPLACE TRIGGER on_order_change
  AFTER INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.log_order_notification();

-- Re-create support report notification trigger
CREATE OR REPLACE TRIGGER on_new_support_report
  AFTER INSERT ON public.support_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_support_report();

-- Re-create product review notification trigger
CREATE OR REPLACE TRIGGER on_new_product_review
  AFTER INSERT ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_product_review();

-- Re-create message flag trigger
CREATE OR REPLACE TRIGGER on_new_direct_message
  AFTER INSERT ON public.direct_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_flag_message();

-- Re-create stock management trigger
CREATE OR REPLACE TRIGGER on_order_stock_change
  AFTER INSERT OR UPDATE OF status ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.manage_order_stock();

-- Re-create updated_at triggers
CREATE OR REPLACE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Re-create product slug trigger
CREATE OR REPLACE TRIGGER auto_slug_on_product
  BEFORE INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_generate_product_slug();

-- Re-create sensitive profile update blocker
CREATE OR REPLACE TRIGGER block_sensitive_updates
  BEFORE UPDATE ON public.visitor_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.block_sensitive_profile_updates();

-- Re-create incoming stock reduction trigger
CREATE OR REPLACE TRIGGER reduce_incoming_on_restock
  BEFORE UPDATE OF stock ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.reduce_incoming_stock_on_restock();