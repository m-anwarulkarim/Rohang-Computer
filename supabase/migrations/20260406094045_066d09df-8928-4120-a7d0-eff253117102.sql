
-- Delete analytics events linked to bot visitors
DELETE FROM analytics_events 
WHERE visitor_id IN (
  SELECT id::text FROM visitors 
  WHERE user_agent LIKE '%Chrome/119.0.0.0%Windows NT 10.0%'
);

-- Delete bot visitors (Chrome/119 on Windows 10 - known bot pattern)
DELETE FROM visitors 
WHERE user_agent LIKE '%Chrome/119.0.0.0%Windows NT 10.0%';

-- Also clean up other known bot patterns
DELETE FROM visitors 
WHERE user_agent LIKE '%Chrome/117.0.5938%Windows NT 10.0%';
