import { useState, useMemo, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Search, Loader2, Package, Eye, Truck, Pencil, AlertTriangle, Repeat, Copy, ChevronLeft, ChevronRight, ClipboardCheck, ArrowRightLeft, Printer, CheckCircle2, PackageX, RotateCcw, XCircle, HelpCircle, PackageCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useNavigate, useSearchParams } from "react-router-dom";
import { SourceBadge } from "@/components/admin/SourceBadge";
import { format, formatDistanceToNow } from "date-fns";
import { DateRangeFilter, DateRangeValue, getDateRangeISO } from "@/components/admin/DateRangeFilter";
import { setListCounts, useListCounts, applyStatusChange } from "@/stores/orderCountsStore";

const PAGE_SIZE = 250;
import { bn } from "date-fns/locale";

// Filter tab definitions for Order List UI
const STATUS_OPTIONS = [
  { value: "confirmed", labelBn: "কনফার্মড", labelEn: "Confirmed", icon: Package, color: "bg-blue-100 text-blue-800 border-blue-200" },
  { value: "printed", labelBn: "প্রিন্টেড", labelEn: "Printed", icon: Printer, color: "bg-teal-100 text-teal-800 border-teal-200" },
  { value: "entry_done", labelBn: "এন্ট্রি ডান", labelEn: "Entry Done", icon: PackageCheck, color: "bg-cyan-100 text-cyan-800 border-cyan-200" },
  { value: "shipped", labelBn: "শিপড", labelEn: "Shipped", icon: Package, color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  { value: "delivered", labelBn: "ডেলিভারড", labelEn: "Delivered", icon: CheckCircle2, color: "bg-green-100 text-green-800 border-green-200" },
  { value: "partial", labelBn: "পার্শিয়াল", labelEn: "Partial", icon: PackageCheck, color: "bg-amber-100 text-amber-800 border-amber-200" },
  { value: "pending_return", labelBn: "পেন্ডিং রিটার্ন", labelEn: "Pending Return", icon: AlertTriangle, color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  { value: "return", labelBn: "রিটার্ন", labelEn: "Return", icon: RotateCcw, color: "bg-orange-100 text-orange-800 border-orange-200" },
  { value: "cancelled", labelBn: "বাতিল", labelEn: "Cancel", icon: XCircle, color: "bg-red-100 text-red-800 border-red-200" },
  { value: "missing", labelBn: "মিসিং", labelEn: "Missing", icon: HelpCircle, color: "bg-gray-100 text-gray-800 border-gray-200" },
];

// 🔒 DO_NOT_MODIFY_START — Order List filter group mapping
const FILTER_GROUPS: Record<string, string[]> = {
  confirmed: ["confirmed"],
  printed: ["printed"],
  entry_done: ["entry_done"],
  shipped: ["shipped", "on_the_way", "hold"],
  delivered: ["delivered", "delivered_approval_pending"],
  partial: ["partial", "partial_delivered", "partial_delivered_approval_pending"],
  pending_return: ["pending_return", "cancelled_approval_pending"],
  return: ["return", "rtn_received"],
  cancelled: ["cancelled"],
  missing: ["missing", "unknown_approval_pending"],
};
// 🔒 DO_NOT_MODIFY_END

// All DB status values for "all" tab query
const ALL_STATUS_VALUES = Object.values(FILTER_GROUPS).flat();
const LEGACY_ORDER_SOURCE_FILTER = "traffic_source.is.null,traffic_source.neq.ecomdrive";

// Display labels for granular statuses shown on badges
const GRANULAR_STATUS_LABELS: Record<string, { labelBn: string; labelEn: string; color: string }> = {
  confirmed: { labelBn: "কনফার্মড", labelEn: "Confirmed", color: "bg-blue-100 text-blue-800 border-blue-200" },
  printed: { labelBn: "প্যাকড", labelEn: "Packed", color: "bg-teal-100 text-teal-800 border-teal-200" },
  entry_done: { labelBn: "এন্ট্রি ডান", labelEn: "Entry Done", color: "bg-cyan-100 text-cyan-800 border-cyan-200" },
  in_review: { labelBn: "ইন রিভিউ", labelEn: "In Review", color: "bg-cyan-100 text-cyan-800 border-cyan-200" },
  pending: { labelBn: "পেন্ডিং", labelEn: "Pending", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  shipped: { labelBn: "শিপড", labelEn: "Shipped", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  on_the_way: { labelBn: "অন দ্য ওয়ে", labelEn: "On The Way", color: "bg-purple-100 text-purple-800 border-purple-200" },
  hold: { labelBn: "হোল্ড ইন কুরিয়ার", labelEn: "Hold in Courier", color: "bg-orange-100 text-orange-800 border-orange-200" },
  delivered: { labelBn: "ডেলিভারড", labelEn: "Delivered", color: "bg-green-100 text-green-800 border-green-200" },
  delivered_approval_pending: { labelBn: "DAP", labelEn: "DAP", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  partial: { labelBn: "পার্শিয়াল", labelEn: "Partial", color: "bg-amber-100 text-amber-800 border-amber-200" },
  partial_delivered: { labelBn: "পার্শিয়াল ডেলিভারড", labelEn: "P-Delivered", color: "bg-amber-100 text-amber-800 border-amber-200" },
  partial_delivered_approval_pending: { labelBn: "P-DAP", labelEn: "P-DAP", color: "bg-amber-100 text-amber-800 border-amber-200" },
  pending_return: { labelBn: "পেন্ডিং রিটার্ন", labelEn: "Pending Return", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  cancelled_approval_pending: { labelBn: "C-AP", labelEn: "C-AP", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  return: { labelBn: "রিটার্ন", labelEn: "Return", color: "bg-orange-100 text-orange-800 border-orange-200" },
  rtn_received: { labelBn: "RTN রিসিভড", labelEn: "RTN Received", color: "bg-lime-100 text-lime-800 border-lime-200" },
  cancelled: { labelBn: "বাতিল", labelEn: "Cancel", color: "bg-red-100 text-red-800 border-red-200" },
  missing: { labelBn: "মিসিং", labelEn: "Missing", color: "bg-gray-100 text-gray-800 border-gray-200" },
  unknown_approval_pending: { labelBn: "U-AP", labelEn: "U-AP", color: "bg-gray-100 text-gray-800 border-gray-200" },
};

export default function OrderList() {
  const { t, lang } = useLanguage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(() => searchParams.get("filter") || "confirmed");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const [dateRange, setDateRange] = useState<DateRangeValue>(() => (searchParams.get("range") as DateRangeValue) || "lifetime");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  // Sync filter state to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "confirmed") params.set("filter", statusFilter);
    if (dateRange !== "lifetime") params.set("range", dateRange);
    setSearchParams(params, { replace: true });
  }, [statusFilter, dateRange]);

  useEffect(() => { setPage(0); }, [search, statusFilter, dateRange, customFrom, customTo]);
  const normalizedSearch = search.trim();

  const getGranularStatus = (status: string) => GRANULAR_STATUS_LABELS[status] || { labelBn: status, labelEn: status, color: "bg-muted text-muted-foreground" };

  // Server-side paginated data query
  const { data: ordersResult, isLoading } = useQuery({
    queryKey: ["order-list-data", search, statusFilter, page, dateRange, customFrom, customTo],
    queryFn: async () => {
      const isGlobalSearch = !!normalizedSearch;

      let query = supabase
        .from("orders")
        .select("*, order_items(id, product_name, product_image, quantity, unit_price), visitors(traffic_source)", { count: "exact" })
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (isGlobalSearch) {
        // Global search: bypass all filters
        query = query.or(`order_id.ilike.%${normalizedSearch}%,customer_name.ilike.%${normalizedSearch}%,phone.ilike.%${normalizedSearch}%`);
      } else {
        // Hide imported old orders from normal lists
        query = query
          .not("order_id", "ilike", "OLD%")
          .or(LEGACY_ORDER_SOURCE_FILTER);

        // Apply filters only when not searching
        if (statusFilter === "all") {
          query = query.in("status", ALL_STATUS_VALUES);
        } else {
          const groupValues = FILTER_GROUPS[statusFilter] || [statusFilter];
          query = query.in("status", groupValues);
        }

        const dateISO = getDateRangeISO(dateRange, customFrom, customTo);
        if (dateISO) query = query.gte("created_at", dateISO);
        if (dateRange === "custom" && customTo) {
          const toEnd = new Date(customTo);
          toEnd.setHours(23, 59, 59, 999);
          query = query.lte("created_at", toEnd.toISOString());
        }

      }

      const { data, error, count } = await query;
      if (error) throw error;
      return { orders: data || [], totalCount: count || 0 };
    },
  });

  const rawOrders = ordersResult?.orders || [];
  const totalCount = ordersResult?.totalCount || 0;

  const orders = rawOrders;

  // Per-status counts using database RPC for accuracy with 41k+ orders
  const { data: statusCounts } = useQuery({
    queryKey: ["order-list-counts-rpc-v2", search, dateRange, customFrom, customTo],
    refetchOnMount: "always",
    refetchInterval: 60000,
    queryFn: async () => {
      const buildCountQuery = (statuses: string[]) => {
        let query = supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("is_deleted", false)
          .in("status", statuses);

        if (normalizedSearch) {
          return query.or(
            `order_id.ilike.%${normalizedSearch}%,customer_name.ilike.%${normalizedSearch}%,phone.ilike.%${normalizedSearch}%`
          );
        }

        query = query
          .not("order_id", "ilike", "OLD%")
          .or(LEGACY_ORDER_SOURCE_FILTER);

        const dateISO = getDateRangeISO(dateRange, customFrom, customTo);
        if (dateISO) query = query.gte("created_at", dateISO);
        if (dateRange === "custom" && customTo) {
          const toEnd = new Date(customTo);
          toEnd.setHours(23, 59, 59, 999);
          query = query.lte("created_at", toEnd.toISOString());
        }

        return query;
      };

      const countEntries = await Promise.all(
        STATUS_OPTIONS.map(async (opt) => {
          const groupValues = FILTER_GROUPS[opt.value] || [opt.value];
          const { count, error } = await buildCountQuery(groupValues);
          if (error) throw error;
          return [opt.value, count || 0] as const;
        })
      );

      const counts: Record<string, number> = {};
      let totalAll = 0;
      countEntries.forEach(([key, value]) => {
        counts[key] = value;
        totalAll += value;
      });
      counts["all"] = totalAll;
      setListCounts(counts);
      return counts;
    },
  });
  const liveListCounts = useListCounts();
  const effectiveCounts = liveListCounts ?? statusCounts;

  const { data: orderItems } = useQuery({
    queryKey: ["order-items", selectedOrder?.id],
    enabled: !!selectedOrder,
    queryFn: async () => {
      const { data, error } = await supabase.from("order_items").select("*, products(product_image)").eq("order_id", selectedOrder.id);
      if (error) throw error;
      return (data || []).map((i: any) => ({
        ...i,
        product_image: i.product_image || i.products?.product_image || null,
      }));
    },
  });

  // Incomplete phones for tag
  const allOrderPhones = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((o: any) => set.add(o.phone));
    return Array.from(set);
  }, [orders]);

  const { data: rawIncompletePhones } = useQuery({
    queryKey: ["incomplete-phones-for-tags", allOrderPhones],
    enabled: allOrderPhones.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incomplete_orders")
        .select("phone")
        .in("phone", allOrderPhones);
      if (error) throw error;
      return data?.map((d) => d.phone) || [];
    },
  });
  const incompletePhonesList = useMemo(() => new Set(Array.isArray(rawIncompletePhones) ? rawIncompletePhones : []), [rawIncompletePhones]);

  // Repeat order count
  const { data: repeatCounts } = useQuery({
    queryKey: ["repeat-counts-for-tags", allOrderPhones],
    enabled: allOrderPhones.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("phone")
        .in("phone", allOrderPhones)
        .eq("status", "confirmed")
        .eq("is_deleted", false);
      if (error) throw error;
      const counts: Record<string, number> = {};
      data?.forEach((o) => { counts[o.phone] = (counts[o.phone] || 0) + 1; });
      return counts;
    },
  });

  // Double order: same visitor_id with multiple orders
  const allVisitorIds = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((o: any) => { if (o.visitor_id) set.add(o.visitor_id); });
    return Array.from(set);
  }, [orders]);

  const { data: rawDoubleVisitorIds } = useQuery({
    queryKey: ["double-visitor-tags", allVisitorIds],
    enabled: allVisitorIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("visitor_id")
        .in("visitor_id", allVisitorIds)
        .neq("status", "confirmed")
        .eq("is_deleted", false);
      if (error) throw error;
      const counts: Record<string, number> = {};
      data?.forEach((o) => { if (o.visitor_id) counts[o.visitor_id] = (counts[o.visitor_id] || 0) + 1; });
      return Object.entries(counts).filter(([, c]) => c > 1).map(([vid]) => vid);
    },
  });
  const doubleVisitorIds = useMemo(() => new Set(Array.isArray(rawDoubleVisitorIds) ? rawDoubleVisitorIds : []), [rawDoubleVisitorIds]);

  // Batch fetch status history for all visible orders
  const allOrderIds = useMemo(() => orders.map((o: any) => o.id), [orders]);
  const { data: statusHistoryMap } = useQuery({
    queryKey: ["order-status-history-batch", allOrderIds],
    enabled: allOrderIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("order_status_history")
        .select("*")
        .in("order_id", allOrderIds)
        .order("changed_at", { ascending: true });
      if (error) throw error;
      const map: Record<string, any[]> = {};
      (data || []).forEach((h: any) => {
        if (!map[h.order_id]) map[h.order_id] = [];
        map[h.order_id].push(h);
      });
      return map;
    },
  });

  // Bulk status change
  const ALLOWED_STATUS_TRANSITIONS: Record<string, { value: string; labelBn: string; labelEn: string }[]> = {
    confirmed: [
      { value: "printed", labelBn: "প্রিন্টেড", labelEn: "Printed" },
    ],
    printed: [
      { value: "confirmed", labelBn: "কনফার্মড", labelEn: "Confirmed" },
    ],
  };

  const [changingStatus, setChangingStatus] = useState(false);
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [entryProgress, setEntryProgress] = useState<{ total: number; done: number; failed: number; current: string; results: { id: string; orderId: string; success: boolean; error?: string }[] }>({ total: 0, done: 0, failed: 0, current: "", results: [] });

  const printSelected = () => {
    const ids = Array.from(selectedIds);
    const selectedOrders = orders.filter((o: any) => ids.includes(o.id));
    if (!selectedOrders.length) return;

    const pages = selectedOrders.map((o: any) => {
      const items = (o.order_items || []);
      const itemRows = items.map((i: any, idx: number) => {
        const img = i.product_image
          ? `<img src="${i.product_image}" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #e5e7eb;background:#fff" onerror="this.style.visibility='hidden'"/>`
          : `<div style="width:44px;height:44px;background:#f1f5f9;border-radius:6px;border:1px solid #e5e7eb"></div>`;
        const price = Number(i.unit_price ?? 0);
        const qty = Number(i.quantity || 0);
        const lineTotal = price * qty;
        const bg = idx % 2 === 0 ? "#ffffff" : "#fafbff";
        const name = String(i.product_name || "").length > 80 ? String(i.product_name).slice(0, 80) + "…" : i.product_name;
        return `<tr style="background:${bg};border-bottom:1px solid #eef2f7">
          <td style="padding:8px 6px;text-align:center;font-weight:700;color:#1e3a8a;font-size:12px">${idx + 1}</td>
          <td style="padding:6px 8px"><div style="display:flex;align-items:center;gap:10px">${img}<span style="font-size:12px;color:#0f172a;line-height:1.35">${name}</span></div></td>
          <td style="padding:8px 6px;text-align:center;color:#0f172a;font-size:12px;white-space:nowrap">৳${price.toFixed(0)}</td>
          <td style="padding:8px 6px;text-align:center;color:#0f172a;font-size:12px;font-weight:600">${qty}</td>
          <td style="padding:8px 8px;text-align:right;font-weight:700;color:#0f172a;font-size:12px;white-space:nowrap">৳${lineTotal.toFixed(0)}</td>
        </tr>`;
      }).join("");

      const subtotal = items.reduce((s: number, i: any) => s + Number(i.unit_price || 0) * Number(i.quantity || 0), 0);
      const delivery = Number(o.delivery_charge || 0);
      const advance = Number(o.advance || 0);
      const discount = Number(o.discount || 0);
      const grandTotal = Number(o.total_amount || 0);
      const dateStr = format(new Date(o.created_at), "dd MMM yyyy");

      return `
        <div style="page-break-after:always;font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;color:#0f172a;background:#fff">
          <!-- HEADER -->
          <div style="position:relative;background:#1e3a8a;color:#fff;padding:20px 28px 26px;overflow:hidden">
            <div style="position:absolute;top:0;right:0;width:46%;height:100%;background:#fbbf24;clip-path:polygon(28% 0,100% 0,100% 100%,0% 100%)"></div>
            <div style="position:relative;display:flex;justify-content:space-between;align-items:flex-start">
              <div>
                <div style="font-size:24px;font-weight:800;letter-spacing:1.5px">AGROSEED</div>
                <div style="font-size:10px;color:#cbd5e1;letter-spacing:2.5px;margin-top:3px">QUALITY SEEDS SUPPLIER</div>
                <div style="font-size:10px;color:#e0e7ff;margin-top:6px">📞 Hotline available · Cash on Delivery</div>
              </div>
              <div style="text-align:right;color:#1e3a8a">
                <div style="font-size:38px;font-weight:900;letter-spacing:4px;line-height:1">INVOICE</div>
                <div style="margin-top:8px;background:#fff;display:inline-block;padding:5px 12px;border-radius:4px;border:2px solid #1e3a8a">
                  <div style="font-size:9px;color:#64748b;letter-spacing:1.5px;font-weight:700">INVOICE NO.</div>
                  <div style="font-size:18px;font-weight:900;color:#000;letter-spacing:1px;font-family:'Courier New',monospace">${o.order_id}</div>
                </div>
                <div style="font-size:10px;margin-top:6px;color:#1e3a8a;font-weight:600">Date: ${dateStr}</div>
              </div>
            </div>
          </div>

          <div style="padding:18px 28px 8px">
            <!-- BILL TO -->
            <div style="display:flex;gap:12px;margin-bottom:14px">
              <div style="flex:1;background:#f8fafc;border-left:4px solid #fbbf24;padding:10px 14px;font-size:11px;line-height:1.6">
                <div style="font-weight:800;color:#1e3a8a;font-size:11px;letter-spacing:1.5px;margin-bottom:4px">BILL TO</div>
                <div style="font-weight:700;color:#0f172a;font-size:13px">${o.customer_name}</div>
                <div style="color:#475569;margin-top:2px">${o.address || ""}${o.thana ? ", " + o.thana : ""}${o.district ? ", " + o.district : ""}</div>
                <div style="color:#475569;margin-top:2px">📱 ${o.phone}${o.alt_phone ? " / " + o.alt_phone : ""}</div>
              </div>
            </div>

            <!-- ITEMS -->
            <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden">
              <thead>
                <tr style="background:#1e3a8a;color:#fff;font-size:11px;letter-spacing:0.5px">
                  <th style="padding:10px 6px;width:36px;text-align:center">SL</th>
                  <th style="padding:10px 8px;text-align:left">ITEM DESCRIPTION</th>
                  <th style="padding:10px 6px;width:75px;text-align:center">PRICE</th>
                  <th style="padding:10px 6px;width:50px;text-align:center">QTY</th>
                  <th style="padding:10px 8px;width:90px;text-align:right">TOTAL</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>

            <!-- TOTALS -->
            <div style="display:flex;justify-content:flex-end;margin-top:10px">
              <table style="width:300px;border-collapse:collapse;font-size:12px">
                <tr><td style="padding:5px 10px;text-align:right;color:#475569">Sub Total</td><td style="padding:5px 10px;text-align:right;width:110px;color:#0f172a;font-weight:600">৳${subtotal.toFixed(0)}</td></tr>
                <tr><td style="padding:5px 10px;text-align:right;color:#475569">Delivery</td><td style="padding:5px 10px;text-align:right;color:#0f172a;font-weight:600">৳${delivery.toFixed(0)}</td></tr>
                ${discount ? `<tr><td style="padding:5px 10px;text-align:right;color:#475569">Discount</td><td style="padding:5px 10px;text-align:right;color:#dc2626;font-weight:600">- ৳${discount.toFixed(0)}</td></tr>` : ""}
                ${advance ? `<tr><td style="padding:5px 10px;text-align:right;color:#475569">Advance</td><td style="padding:5px 10px;text-align:right;color:#dc2626;font-weight:600">- ৳${advance.toFixed(0)}</td></tr>` : ""}
                <tr style="background:#1e3a8a;color:#fff"><td style="padding:10px 12px;text-align:right;font-weight:800;font-size:13px;letter-spacing:1px">GRAND TOTAL</td><td style="padding:10px 12px;text-align:right;font-weight:800;font-size:14px">৳${grandTotal.toFixed(0)}</td></tr>
              </table>
            </div>

            <!-- FOOTER -->
            <div style="position:relative;margin-top:24px;background:#1e3a8a;color:#fff;padding:14px 22px;overflow:hidden;border-radius:4px">
              <div style="position:absolute;top:0;left:0;width:38%;height:100%;background:#fbbf24;clip-path:polygon(0 0,75% 0,40% 100%,0 100%)"></div>
              <div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:20px">
                <div style="color:#1e3a8a;font-weight:700;flex:1">
                  <div style="font-size:12px;letter-spacing:1px">TERMS &amp; CONDITIONS</div>
                  <div style="font-size:9px;font-weight:500;margin-top:3px;max-width:240px;line-height:1.4;color:#1e3a8a">Cash on Delivery. পার্সেল গ্রহণের পূর্বে অবশ্যই চেক করে নিবেন। Once delivered, no return accepted.</div>
                </div>
                <div style="text-align:right;color:#fff">
                  <div style="font-style:italic;font-size:15px;font-weight:600">Reliable Seed</div>
                  <div style="border-top:1px solid #cbd5e1;padding-top:4px;margin-top:18px;width:150px;text-align:center;font-size:9px;letter-spacing:1px">AUTHORISED SIGN</div>
                </div>
              </div>
            </div>
            <div style="text-align:center;font-size:10px;color:#64748b;margin-top:8px;font-style:italic">Thank you for your business 🌱</div>
          </div>
        </div>`;
    }).join("");

    const w = window.open("", "_blank");
    if (!w) { toast.error(t("পপ-আপ ব্লকড", "Popup blocked")); return; }
    w.document.write(`<html><head><title>Invoice — ${selectedOrders.length} order(s)</title><style>@page{size:A4;margin:8mm}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${pages}<script>window.onload=()=>{setTimeout(()=>window.print(),400);}</script></body></html>`);
    w.document.close();

    // Mark as printed but KEEP selection so user can directly hit "Courier Entry" next
    const printingOrders = orders.filter((o: any) => ids.includes(o.id));
    printingOrders.forEach((o: any) => applyStatusChange(o.status, "printed"));
    supabase.from("orders").update({ status: "printed", is_printed: true } as any).in("id", ids).then(() => {
      queryClient.invalidateQueries({ queryKey: ["order-list-data"] });
      queryClient.invalidateQueries({ queryKey: ["order-list-counts-rpc-v2"] });
    });
  };

  const runCourierEntry = async () => {
    const ids = Array.from(selectedIds);
    const selectedOrders = orders.filter((o: any) => ids.includes(o.id));
    if (!selectedOrders.length) return;

    setEntryProgress({ total: selectedOrders.length, done: 0, failed: 0, current: selectedOrders[0]?.order_id || "", results: [] });
    setEntryDialogOpen(true);

    const results: { id: string; orderId: string; success: boolean; error?: string }[] = [];
    let doneCount = 0;
    let failCount = 0;

    for (const o of selectedOrders) {
      setEntryProgress((prev) => ({ ...prev, current: o.order_id }));
      try {
        const { data, error } = await supabase.functions.invoke("steadfast-courier", {
          body: {
            action: "create_order",
            orders: [{
              id: o.id, order_id: o.order_id, customer_name: o.customer_name,
              phone: o.phone, alt_phone: o.alt_phone, address: o.address,
              total_amount: o.total_amount, note: o.note,
            }],
          },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        if (data?.not_configured) throw new Error(data.message || "Steadfast API key configured নয়");
        if (data?.success === false) throw new Error(data.message || "Courier entry failed");
        doneCount++;
        results.push({ id: o.id, orderId: o.order_id, success: true });
      } catch (err: any) {
        failCount++;
        results.push({ id: o.id, orderId: o.order_id, success: false, error: err.message });
      }
      setEntryProgress((prev) => ({ ...prev, done: doneCount, failed: failCount, results: [...results] }));
    }

    setEntryProgress((prev) => ({ ...prev, current: "" }));
    queryClient.invalidateQueries({ queryKey: ["order-list-data"] });
    queryClient.invalidateQueries({ queryKey: ["order-list-counts-rpc-v2"] });
    // Keep only FAILED orders selected so user can retry; successful ones move to Entry Done tab
    const failedIds = new Set(results.filter(r => !r.success).map(r => r.id));
    setSelectedIds(failedIds);
    if (doneCount > 0) toast.success(t(`${doneCount}টি অর্ডার সফলভাবে কুরিয়ারে এন্ট্রি হয়েছে`, `${doneCount} orders entered to courier`));
    if (failCount > 0) toast.error(t(`${failCount}টি অর্ডার ব্যর্থ — পুনরায় চেষ্টা করুন`, `${failCount} failed — please retry`));
  };

  const bulkChangeStatus = async (newStatus: string) => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    setChangingStatus(true);
    try {
      const adminId = (await supabase.auth.getUser()).data.user?.id || null;
      const adminEmail = (await supabase.auth.getUser()).data.user?.email || null;

      const targetOrders = orders.filter((o: any) => ids.includes(o.id));
      targetOrders.forEach((o: any) => applyStatusChange(o.status, newStatus));

      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus, last_status_changed_by: adminId, updated_at: new Date().toISOString() })
        .in("id", ids);
      if (error) {
        targetOrders.forEach((o: any) => applyStatusChange(newStatus, o.status));
        throw error;
      }

      // Insert status history
      const historyRows = ids.map(id => ({
        order_id: id,
        status: newStatus,
        changed_by: adminId,
        changed_by_name: adminEmail,
      }));
      await supabase.from("order_status_history").insert(historyRows);

      const label = ALLOWED_STATUS_TRANSITIONS[statusFilter]?.find(s => s.value === newStatus);
      toast.success(t(
        `${ids.length}টি অর্ডার "${label?.labelBn || newStatus}" এ পরিবর্তন হয়েছে`,
        `${ids.length} orders changed to "${label?.labelEn || newStatus}"`
      ));
      setSelectedIds(new Set());
      queryClient.invalidateQueries({ queryKey: ["order-list-data"] });
      queryClient.invalidateQueries({ queryKey: ["order-list-counts-rpc-v2"] });
    } catch (err: any) {
      toast.error(err.message || "Failed");
    } finally {
      setChangingStatus(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (!orders.length) return;
    if (selectedIds.size === orders.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(orders.map((o: any) => o.id)));
    }
  };

  const hasSelected = selectedIds.size > 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const getRelativeTime = (dateStr: string) => {
    return formatDistanceToNow(new Date(dateStr), {
      addSuffix: true,
      locale: bn,
    });
  };

  return (
    <div className="space-y-4">
      {/* Status filter badges */}
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((s) => {
          const count = effectiveCounts?.[s.value] || 0;
          const IconComp = s.icon;
          return (
            <Badge
              key={s.value}
              className={`cursor-pointer ${statusFilter === s.value ? s.color + " ring-2 ring-offset-1 ring-primary/30" : "bg-muted text-muted-foreground"}`}
              onClick={() => setStatusFilter(s.value)}
            >
              <IconComp className="w-3.5 h-3.5 mr-1" /> {t(s.labelBn, s.labelEn)} ({count})
            </Badge>
          );
        })}
        <Badge
          className={`cursor-pointer ${statusFilter === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          onClick={() => setStatusFilter("all")}
        >
          {t("সব", "All")} ({effectiveCounts?.["all"] || 0})
        </Badge>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("অর্ডার আইডি, নাম বা ফোন...", "Order ID, name or phone...")}
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <DateRangeFilter
              value={dateRange}
              onChange={setDateRange}
              customFrom={customFrom}
              customTo={customTo}
              onCustomChange={(from, to) => { setCustomFrom(from); setCustomTo(to); }}
            />

            {hasSelected && ALLOWED_STATUS_TRANSITIONS[statusFilter] && (
              <div className="flex items-center gap-2 ml-auto flex-wrap">
                <span className="text-xs text-muted-foreground">
                  {selectedIds.size} {t("টি সিলেক্টেড", " selected")}
                </span>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={printSelected}>
                  <Printer className="w-3.5 h-3.5" />
                  {t("প্রিন্ট", "Print")}
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={runCourierEntry} disabled={entryDialogOpen}>
                  <Truck className="w-3.5 h-3.5" />
                  {t("এন্ট্রি", "Entry")}
                </Button>
                {ALLOWED_STATUS_TRANSITIONS[statusFilter]?.map((target) => (
                  <Button
                    key={target.value}
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={changingStatus}
                    onClick={() => bulkChangeStatus(target.value)}
                  >
                    {changingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRightLeft className="w-3.5 h-3.5" />}
                    {t(target.labelBn, target.labelEn)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : !orders.length ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mb-3 opacity-40" />
              <p>{t("কোনো অর্ডার পাওয়া যায়নি", "No orders found")}</p>
            </div>
          ) : (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={orders.length > 0 && selectedIds.size === orders.length}
                      onCheckedChange={toggleAll}
                    />
                  </TableHead>
                  <TableHead>{t("কনফার্ম", "Confirmed")}</TableHead>
                  <TableHead>{t("অর্ডার", "Order")}</TableHead>
                  <TableHead>{t("কাস্টমার", "Customer")}</TableHead>
                  <TableHead>{t("নম্বর", "Number")}</TableHead>
                  <TableHead>{t("পণ্য", "Products")}</TableHead>
                  <TableHead>{t("সোর্স", "Source")}</TableHead>
                  <TableHead className="text-right">{t("মোট", "Total")}</TableHead>
                  <TableHead className="text-center">{t("স্ট্যাটাস", "Status")}</TableHead>
                  <TableHead>{t("ট্যাগ", "Tag")}</TableHead>
                  <TableHead className="text-right">{t("অ্যাকশন", "Action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: any) => {
                  const gs = getGranularStatus(order.status);
                  
                  
                  return (
                    <TableRow key={order.id} data-state={selectedIds.has(order.id) ? "selected" : undefined}>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.has(order.id)}
                          onCheckedChange={() => toggleSelect(order.id)}
                        />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {getRelativeTime(order.updated_at)}
                      </TableCell>
                      <TableCell className="font-bold text-primary">
                        {order.order_id}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{order.customer_name}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[150px]">{order.address}</div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{order.phone}</TableCell>
                      <TableCell className="min-w-[60px]">
                        <div className="flex flex-row flex-nowrap items-center gap-1.5">
                          {(() => {
                            const items = order.order_items || [];
                            if (items.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
                            return (
                              <>
                                {items.slice(0, 3).map((item: any) => (
                                  <TooltipProvider key={item.id}>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <button
                                          type="button"
                                          onClick={() => setSelectedOrder(order)}
                                          className="w-8 h-8 flex-shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                          {item.product_image ? (
                                            <img
                                              src={item.product_image}
                                              alt={item.product_name}
                                              loading="lazy"
                                              className="w-8 h-8 rounded border border-border object-cover bg-muted"
                                              onError={(e) => {
                                                const img = e.currentTarget;
                                                if (!img.dataset.fallback) {
                                                  img.dataset.fallback = "1";
                                                  img.src = "/placeholder.svg";
                                                }
                                              }}
                                            />
                                          ) : (
                                            <div className="w-8 h-8 rounded border border-border bg-muted flex items-center justify-center">
                                              <Package className="w-3 h-3 text-muted-foreground" />
                                            </div>
                                          )}
                                        </button>
                                      </TooltipTrigger>
                                      <TooltipContent side="top" className="text-xs max-w-[200px]">
                                        {item.product_name} × {item.quantity}
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                ))}
                                {items.length > 3 && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrder(order)}
                                    className="text-[11px] text-muted-foreground font-medium whitespace-nowrap hover:text-foreground"
                                  >
                                    +{items.length - 3}
                                  </button>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <SourceBadge source={(order as any).visitors?.traffic_source || order.traffic_source} createdByAdminId={(order as any).created_by_admin_id} />
                      </TableCell>
                      <TableCell className="text-right font-semibold">৳{order.total_amount}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {(() => {
                            const history = statusHistoryMap?.[order.id];
                            const badge = (
                              <Badge className={`text-[10px] px-1.5 py-0 border ${gs.color} cursor-default`}>
                                {t(gs.labelBn, gs.labelEn)}
                                {history && history.length > 1 && (
                                  <span className="ml-1 opacity-60">+{history.length - 1}</span>
                                )}
                              </Badge>
                            );
                            if (!history || history.length === 0) return badge;
                            return (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>{badge}</TooltipTrigger>
                                  <TooltipContent side="left" className="text-xs space-y-1 max-w-[220px]">
                                    {history.map((h: any) => (
                                      <div key={h.id} className="flex items-center justify-between gap-3">
                                        <span className="font-medium">{GRANULAR_STATUS_LABELS[h.status]?.labelEn || h.status}</span>
                                        <span className="text-muted-foreground whitespace-nowrap">{format(new Date(h.changed_at), "hh:mm a")}</span>
                                      </div>
                                    ))}
                                    {history[0]?.changed_by_name && (
                                      <div className="text-muted-foreground border-t pt-1 mt-1">{history[history.length - 1].changed_by_name}</div>
                                    )}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })()}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[100px]">
                        <div className="flex flex-wrap gap-1">
                          {incompletePhonesList?.has(order.phone) && (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              {t("ইনকমপ্লিট", "Incomplete")}
                            </Badge>
                          )}
                          {repeatCounts && (repeatCounts[order.phone] || 0) > 1 && (
                            <Badge className="text-[10px] px-1.5 py-0 gap-0.5 bg-emerald-100 text-emerald-800 border-emerald-200">
                              <Repeat className="w-2.5 h-2.5" />
                              {t("রিপিট", "Repeat")} ({repeatCounts[order.phone]})
                            </Badge>
                          )}
                          {order.visitor_id && doubleVisitorIds?.has(order.visitor_id) && (
                            <Badge className="text-[10px] px-1.5 py-0 gap-0.5 bg-orange-100 text-orange-800 border-orange-200">
                              <Copy className="w-2.5 h-2.5" />
                              {t("ডাবল", "Double")}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedOrder(order)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/admin/orders/edit/${order.order_id}`)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {/* Pagination */}
            {totalCount > PAGE_SIZE && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <span className="text-sm text-muted-foreground">
                  {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} / {totalCount.toLocaleString()}
                </span>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {page + 1} / {totalPages}
                  </span>
                  <Button variant="outline" size="sm" disabled={page + 1 >= totalPages} onClick={() => setPage(p => p + 1)}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>



      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {t("অর্ডার", "Order")}: <span className="text-primary">{selectedOrder?.order_id}</span>
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">{t("কাস্টমার", "Customer")}</p>
                  <p className="font-semibold">{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t("ফোন", "Phone")}</p>
                  <p className="font-semibold">{selectedOrder.phone}</p>
                </div>
                {selectedOrder.alt_phone && (
                  <div>
                    <p className="text-muted-foreground">{t("বিকল্প নম্বর", "Alt. Number")}</p>
                    <p className="font-semibold">{selectedOrder.alt_phone}</p>
                  </div>
                )}
                <div className="col-span-2">
                  <p className="text-muted-foreground">{t("ঠিকানা", "Address")}</p>
                  <p className="font-semibold">{selectedOrder.address}</p>
                </div>
                {selectedOrder.note && (
                  <div className="col-span-2">
                    <p className="text-muted-foreground">{t("নোট", "Note")}</p>
                    <p className="font-semibold">{selectedOrder.note}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">{t("মোট", "Total")}</p>
                  <p className="font-bold text-primary text-lg">৳{selectedOrder.total_amount}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t("তারিখ", "Date")}</p>
                  <p className="font-semibold">{format(new Date(selectedOrder.created_at), "dd/MM/yyyy hh:mm a")}</p>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                <p className="font-semibold mb-2">{t("পণ্যসমূহ", "Products")}</p>
                <div className="space-y-2">
                  {orderItems?.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/40">
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          loading="lazy"
                          className="w-10 h-10 rounded object-cover bg-muted"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallback) {
                              img.dataset.fallback = "1";
                              img.src = "/placeholder.svg";
                            }
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                          <Package className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{item.product_name}</p>
                        <p className="text-xs text-muted-foreground">৳{item.unit_price} × {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-primary">৳{item.unit_price * item.quantity}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>


      <Dialog open={entryDialogOpen} onOpenChange={(open) => { if (!open && entryProgress.done + entryProgress.failed >= entryProgress.total) setEntryDialogOpen(false); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("কুরিয়ার এন্ট্রি", "Courier Entry")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {entryProgress.results.map((r) => (
                <div key={r.id} className="flex items-center gap-2 text-xs">
                  <span className="font-mono w-16 shrink-0">{r.orderId}</span>
                  <div className="flex-1"><Progress value={100} className={`h-2 ${r.success ? "[&>div]:bg-green-500" : "[&>div]:bg-destructive"}`} /></div>
                  <span className={`shrink-0 ${r.success ? "text-green-600" : "text-destructive"}`}>{r.success ? "✓" : "✗"}</span>
                </div>
              ))}
              {entryProgress.current && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono w-16 shrink-0">{entryProgress.current}</span>
                  <div className="flex-1"><Progress className="h-2 animate-pulse" /></div>
                  <Loader2 className="w-3 h-3 animate-spin text-muted-foreground shrink-0" />
                </div>
              )}
            </div>
            <div className="border-t pt-3 space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">
                  {entryProgress.done + entryProgress.failed < entryProgress.total
                    ? t("এন্ট্রি হচ্ছে...", "Entering...")
                    : entryProgress.failed > 0 ? t("কিছু এন্ট্রি ব্যর্থ", "Some failed") : t("সম্পন্ন!", "Complete!")}
                </span>
                <span className="font-medium tabular-nums">{entryProgress.done + entryProgress.failed}/{entryProgress.total}</span>
              </div>
              <Progress value={entryProgress.total > 0 ? ((entryProgress.done + entryProgress.failed) / entryProgress.total) * 100 : 0} className="h-3" />
            </div>
            {entryProgress.done + entryProgress.failed >= entryProgress.total && entryProgress.total > 0 && (
              <Button className="w-full" onClick={() => setEntryDialogOpen(false)}>{t("বন্ধ করুন", "Close")}</Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
