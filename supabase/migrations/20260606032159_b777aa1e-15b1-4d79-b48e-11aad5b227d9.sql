
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products_public TO anon, authenticated;
GRANT SELECT ON public.products TO authenticated;
GRANT SELECT ON public.order_items TO anon, authenticated;
GRANT SELECT ON public.orders TO anon, authenticated;
GRANT ALL ON public.categories, public.products, public.orders, public.order_items TO service_role;
