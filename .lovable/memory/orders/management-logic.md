# Memory: orders/management-logic
Updated: now

The system utilizes a granular status model where specific courier states (e.g., 'delivered_approval_pending', 'hold', 'cancelled_approval_pending') are stored directly in the database 'status' and 'delivery_status' fields. The 'All Orders' management interface (Order List) employs grouping logic via 'FILTER_GROUPS' to map its broader UI tabs to arrays of these granular statuses for querying.

## 🔒 Order List Filter Groups (DO_NOT_MODIFY)

| Main DB Status | Order List Tab |
|---|---|
| entry_done | Entry Done |
| on_the_way | Shipped |
| hold | Shipped |
| delivered_approval_pending (DAP) | Delivered |
| delivered | Delivered |
| partial_delivered_approval_pending (P-DAP) | Partial |
| partial_delivered | Partial |
| unknown_approval_pending (U-AP) | Missing |
| missing | Missing |
| cancelled_approval_pending | Pending Return |
| pending_return | Pending Return |
| return | Returned |

Each order displays its **actual granular status** badge (DAP, Hold, U-AP, C-AP, On The Way etc.) even within grouped filter tabs. The RPC `get_order_status_counts` receives all granular values and the client aggregates counts into groups.

Server-side pagination (PAGE_SIZE = 50). `CreatedByBadge` shows admin/AI responsible.

FILTER_GROUPS কোড তিন জায়গায় লক করা আছে: OrderList.tsx, steadfast-webhook, steadfast-courier।
