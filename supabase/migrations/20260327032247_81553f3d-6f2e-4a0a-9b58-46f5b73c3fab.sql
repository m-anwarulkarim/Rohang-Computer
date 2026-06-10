
-- Step 1: Create visitor records for unique phones from delivered ecomdrive orders
-- that don't already have a visitor_profile
WITH unique_customers AS (
  SELECT DISTINCT ON (phone) 
    phone, customer_name, address, alt_phone, district, thana
  FROM orders
  WHERE traffic_source = 'ecomdrive'
    AND status = 'delivered'
    AND is_deleted = false
    AND phone NOT IN (SELECT phone FROM visitor_profiles)
  ORDER BY phone, created_at DESC
),
new_visitors AS (
  INSERT INTO visitors (fingerprint, traffic_source, total_visit_count)
  SELECT 
    'ecomdrive-' || phone,
    'ecomdrive',
    1
  FROM unique_customers
  RETURNING id, fingerprint
),
new_profiles AS (
  INSERT INTO visitor_profiles (visitor_id, phone, name, address, alt_phone, district, thana, phone_verified)
  SELECT 
    nv.id,
    uc.phone,
    uc.customer_name,
    uc.address,
    uc.alt_phone,
    uc.district,
    uc.thana,
    false
  FROM unique_customers uc
  JOIN new_visitors nv ON nv.fingerprint = 'ecomdrive-' || uc.phone
  RETURNING id, phone
)
-- Step 2: Update orders to link to the new profiles
UPDATE orders o
SET visitor_profile_id = np.id
FROM new_profiles np
WHERE o.phone = np.phone
  AND o.traffic_source = 'ecomdrive'
  AND o.is_deleted = false
  AND o.visitor_profile_id IS NULL;
