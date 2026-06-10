# 🔒 Code Locking Protocol — DO NOT MODIFY Protected Areas

## নীতি
`🔒 DO_NOT_MODIFY` মার্কার দ্বারা চিহ্নিত কোড/কনফিগারেশন AI কখনো পরিবর্তন করবে না — শুধুমাত্র ইউজার স্পষ্টভাবে অনুমতি দিলে।

## লক তালিকা (১০টি)

| # | এলাকা | ফাইল/লোকেশন | বিবরণ |
|---|-------|-------------|-------|
| 1 | RLS পলিসি | Database (all tables) | কোনো RLS পলিসি DROP, ALTER বা নতুন করা যাবে না |
| 2 | Sensitive Column Trigger | DB function `block_sensitive_profile_updates()` | credit_balance, password_hash, phone_verified, user_type সুরক্ষিত |
| 3 | Stock Trigger | DB function `manage_order_stock` | অর্ডার স্ট্যাটাস অনুযায়ী স্টক ম্যানেজমেন্ট |
| 4 | Rate Limiting (48h) | `src/pages/Checkout.tsx` — cooldown logic | ORDER_COOLDOWN_KEY, ORDER_COOLDOWN_HOURS, cooldown dialog |
| 5 | Visitor Banning | `src/lib/visitorTracking.ts` | showBannedScreen(), access_allowed চেক, পুরো ফাইল |
| 6 | Auto-generated Files | `src/integrations/supabase/client.ts`, `types.ts`, `.env` | NEVER edit — system auto-generates |
| 7 | Facebook Webhook | `supabase/functions/facebook-webhook/index.ts` | পুরো ফাইল লক — voice, product carousel, message handling |
| 8 | Mina System Prompt | `supabase/functions/unified-ai-chat/index.ts` → `buildSystemPrompt()` | AI personality, behavior rules, order flow |
| 9 | Admin Login MFA | `src/pages/admin/AdminLogin.tsx` | পুরো ফাইল লক — 3-step verification, OTP, trusted device |
| 10 | place_order RPC | Database function `place_order` | Duplicate tag, banned user check, order creation |

## অতিরিক্ত লক (আগে থেকে)
- Courier status mapping (Edge Functions)
- Order List filter grouping (OrderList.tsx)
- `manage-admin` edge function
- `admin-otp` edge function
- `manage-credits` edge function
- TrackingScripts component
- Profile authentication logic
- **Mina order reuse logic** (`unified-ai-chat/index.ts` → `create_order` case): 3 min lock, unlimited pending reuse, duplicate warning
- **Mina lock refresh** (`unified-ai-chat/index.ts` → `update_order` case): 3 min lock refresh
- **Mina stock validation** (`unified-ai-chat/index.ts` → `create_order` ও `update_order`): stock - reserved_stock চেক, auto-cap quantity
- **Mina smart merge** (`unified-ai-chat/index.ts` → `create_order` reuse ও `update_order`): আইটেম ডুপ্লিকেট না হয়ে quantity merge
- **normalizeMessages** (`facebook-webhook/index.ts` → `normalizeMessages()` + `imageUrlToBase64()`): FB ছবি URL → base64 রূপান্তর করে AI vision model-এ পাঠায়। async function, await দিয়ে কল করতে হবে
- **Mina image handling rule** (`unified-ai-chat/index.ts` → Rule 14.8): ছবি পেলে সাথে সাথে interpret করবে না, কনটেক্সট দেখবে বা জিজ্ঞাসা করবে
