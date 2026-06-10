# Memory: integrations/steadfast-courier
Updated: now

সিস্টেমটি Steadfast Courier API ব্যবহারের ক্ষেত্রে বাল্ক এন্ট্রি মোড এড়িয়ে প্রতিটি অর্ডার আলাদাভাবে (Single API call) প্রসেস করে যাতে 'item_description' এবং 'note' সঠিকভাবে সংরক্ষিত হয়। কুরিয়ার এপিআই-এর ২৫৫-ক্যারেক্টার লিমিট বজায় রাখতে 'equal trimming' লজিক ব্যবহার করা হয়।

## 🔒 কুরিয়ার → DB স্ট্যাটাস ম্যাপিং (DO_NOT_MODIFY)

| Courier Status | DB Status |
|---|---|
| in_review | entry_done |
| pending | on_the_way |
| delivered | delivered |
| delivered_approval_pending | delivered_approval_pending |
| partial_delivered | partial_delivered |
| partial_delivered_approval_pending | partial_delivered_approval_pending |
| hold | hold |
| unknown | unknown_approval_pending |
| unknown_approval_pending | unknown_approval_pending |
| cancelled_approval_pending | cancelled_approval_pending |
| cancelled | return |

এই ম্যাপিং তিন জায়গায় লক করা আছে: steadfast-webhook, steadfast-courier (sync_statuses), steadfast-courier (check_single_status)।
