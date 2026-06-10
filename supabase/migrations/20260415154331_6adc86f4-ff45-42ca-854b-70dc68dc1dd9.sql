-- Step 1: For non-duplicate invoice_names, directly update SKU
UPDATE products SET sku = invoice_name
WHERE invoice_name IS NOT NULL AND invoice_name != ''
AND invoice_name NOT IN (
  SELECT invoice_name FROM products 
  WHERE invoice_name IS NOT NULL AND invoice_name != '' 
  GROUP BY invoice_name HAVING count(*) > 1
);

-- Step 2: For duplicate invoice_names, append a suffix to make unique
UPDATE products SET sku = invoice_name || '-' || LEFT(id::text, 4)
WHERE invoice_name IS NOT NULL AND invoice_name != ''
AND invoice_name IN (
  SELECT invoice_name FROM products 
  WHERE invoice_name IS NOT NULL AND invoice_name != '' 
  GROUP BY invoice_name HAVING count(*) > 1
);

-- Step 3: Drop invoice_name from products
ALTER TABLE products DROP COLUMN invoice_name;

-- Step 4: Drop invoice_name from product_variations
ALTER TABLE product_variations DROP COLUMN invoice_name;