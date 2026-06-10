
UPDATE public.orders o
SET traffic_source = v.traffic_source
FROM public.visitors v
WHERE o.visitor_id = v.id
  AND o.traffic_source IS NULL
  AND v.traffic_source IS NOT NULL;
