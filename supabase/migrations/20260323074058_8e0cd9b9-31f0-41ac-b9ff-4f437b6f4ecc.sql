
-- Delete the duplicate profile (the newer one without password)
DELETE FROM visitor_profiles WHERE id = '94d274a0-9a56-46e0-b082-832f22a5c5b9';

-- Add unique constraint on phone to prevent future duplicates
CREATE UNIQUE INDEX IF NOT EXISTS visitor_profiles_phone_unique ON visitor_profiles (phone);
