
-- Moderators can view orders
CREATE POLICY "Moderators can view orders"
ON public.orders
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can view order items
CREATE POLICY "Moderators can view order items"
ON public.order_items
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can update orders
CREATE POLICY "Moderators can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can update order items  
CREATE POLICY "Moderators can update order items"
ON public.order_items
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can insert order items
CREATE POLICY "Moderators can insert order items"
ON public.order_items
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'moderator'::app_role));

-- Moderators can delete order items
CREATE POLICY "Moderators can delete order items"
ON public.order_items
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));
