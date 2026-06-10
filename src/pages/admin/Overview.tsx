import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3, ShoppingCart, Users, Package, Loader2,
  Clock, Eye, Wallet, MessageSquare, ShieldCheck,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subDays, eachDayOfInterval, startOfDay } from "date-fns";
import FunnelAnalytics from "@/components/admin/FunnelAnalytics";
import MonthlyOperatingCosts from "@/components/admin/MonthlyOperatingCosts";

const COST_PER_ORDER = 60 + 60 + 30 + 15; // ads + delivery + product + packaging = 165

// Helper: fetch all rows bypassing the 1000-row default limit
async function fetchAllRows<T = Record<string, any>>(
  buildQuery: () => any,
  pageSize = 1000
): Promise<T[]> {
  const all: T[] = [];
  let from = 0;
  while (true) {
    const { data, error } = await buildQuery().range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...(data as T[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return all;
}

// Helper: add legacy exclusion filters
function excludeLegacy(query: any) {
  return query
    .not("order_id", "ilike", "OLD%")
    .or("traffic_source.is.null,traffic_source.neq.ecomdrive");
}

export default function Overview() {
  const { t } = useLanguage();
  

  // Total products
  const { data: productCount } = useQuery({
    queryKey: ["overview-products"],
    queryFn: async () => {
      const { count, error } = await supabase.from("products").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  // Total customers
  const { data: customerCount } = useQuery({
    queryKey: ["overview-customers"],
    queryFn: async () => {
      const { count, error } = await supabase.from("visitor_profiles").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  // Orders data (last 30 days for chart + stats)
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ["overview-orders"],
    queryFn: async () => {
      return fetchAllRows(() =>
        excludeLegacy(
          supabase
            .from("orders")
            .select("id, total_amount, status, created_at")
            .eq("is_deleted", false)
            .gte("created_at", subDays(new Date(), 30).toISOString())
            .order("created_at", { ascending: false })
        )
      );
    },
  });

  // All-time revenue (delivered)
  const { data: totalRevenueData } = useQuery({
    queryKey: ["overview-total-revenue"],
    queryFn: async () => {
      const rows = await fetchAllRows<{ total_amount: number }>(() =>
        excludeLegacy(
          supabase
            .from("orders")
            .select("total_amount")
            .eq("is_deleted", false)
            .eq("status", "delivered")
        )
      );
      return rows.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    },
  });



  // Today's visitors
  const { data: todayVisitors } = useQuery({
    queryKey: ["overview-today-visitors"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("visitors")
        .select("*", { count: "exact", head: true })
        .gte("updated_at", startOfDay(new Date()).toISOString());
      if (error) throw error;
      return count || 0;
    },
  });

  // Courier balance
  const { data: courierBalance } = useQuery({
    queryKey: ["overview-courier-balance"],
    queryFn: async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) return null;
      const res = await supabase.functions.invoke("steadfast-courier", {
        body: { action: "get_balance" },
      });
      if (res.error) return null;
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // SMS + Fraud balance (Ecomah unified)
  const { data: smsFraudBalance } = useQuery({
    queryKey: ["overview-sms-fraud-balance"],
    queryFn: async () => {
      const res = await supabase.functions.invoke("sms-api", {
        body: { action: "check_balance" },
      });
      if (res.error) return null;
      return res.data?.balance || null;
    },
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: 1,
  });

  // All delivered orders for profit/loss calculation
  const { data: allDeliveredOrders } = useQuery({
    queryKey: ["overview-profit-loss"],
    queryFn: async () => {
      return fetchAllRows<{ total_amount: number; created_at: string }>(() =>
        excludeLegacy(
          supabase
            .from("orders")
            .select("total_amount, created_at")
            .eq("is_deleted", false)
            .eq("status", "delivered")
        )
      );
    },
  });

  const orders = ordersData || [];
  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const confirmedOrders = orders.filter(o => o.status === "confirmed").length;
  const deliveredOrders = orders.filter(o => o.status === "delivered");

  // Profit/loss calculation helper
  const calcProfit = (filteredOrders: { total_amount: number }[]) => {
    const revenue = filteredOrders.reduce((s, o) => s + (Number(o.total_amount) || 0), 0);
    const cost = filteredOrders.length * COST_PER_ORDER;
    return Math.round(revenue - cost);
  };

  const profitPeriods = (() => {
    const all = allDeliveredOrders || [];
    const now = new Date();
    const todayStart = startOfDay(now);
    const yesterdayStart = startOfDay(subDays(now, 1));
    const weekStart = subDays(now, 7);
    const monthStart = subDays(now, 30);
    const yearStart = subDays(now, 365);

    const filter = (from: Date, to?: Date) =>
      all.filter(o => {
        const d = new Date(o.created_at);
        return d >= from && (!to || d < to);
      });

    return [
      { label: "আজ", labelEn: "Today", profit: calcProfit(filter(todayStart)) },
      { label: "গতকাল", labelEn: "Yesterday", profit: calcProfit(filter(yesterdayStart, todayStart)) },
      { label: "৭ দিন", labelEn: "7 Days", profit: calcProfit(filter(weekStart)) },
      { label: "৩০ দিন", labelEn: "30 Days", profit: calcProfit(filter(monthStart)) },
      { label: "১ বছর", labelEn: "1 Year", profit: calcProfit(filter(yearStart)) },
      { label: "সর্বকাল", labelEn: "All Time", profit: calcProfit(all) },
    ];
  })();

  // Chart: last 14 days orders
  const chartData = (() => {
    const now = new Date();
    const days = eachDayOfInterval({ start: subDays(now, 13), end: now });
    return days.map(day => {
      const dayStr = format(day, "yyyy-MM-dd");
      const dayOrders = orders.filter(o => format(new Date(o.created_at), "yyyy-MM-dd") === dayStr);
      const dayDelivered = dayOrders.filter(o => o.status === "delivered");
      return {
        label: format(day, "dd MMM"),
        orders: dayOrders.length,
        revenue: Math.round(dayDelivered.reduce((s, o) => s + (Number(o.total_amount) || 0), 0)),
      };
    });
  })();



  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          icon={BarChart3}
          label={t("মোট আয়", "Total Revenue")}
          value={`৳${(() => { const v = Math.round(totalRevenueData || 0); if (Math.abs(v) >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M"; if (Math.abs(v) >= 1_000) return (v / 1_000).toFixed(1) + "k"; return v.toString(); })()}`}
          sub={t("সর্বকালের", "All time")}
        />
        <StatCard
          icon={ShoppingCart}
          label={t("এই মাসে অর্ডার", "Orders (30d)")}
          value={String(orders.length)}
          sub={`${deliveredOrders.length} ${t("ডেলিভার্ড", "delivered")}`}
        />
        <StatCard
          icon={Eye}
          label={t("আজকের ভিজিটর", "Today's Visitors")}
          value={String(todayVisitors || 0)}
        />
        <StatCard
          icon={MessageSquare}
          label={t("SMS বাকি", "SMS Remaining")}
          value={smsFraudBalance?.sms?.remaining != null ? `${smsFraudBalance.sms.remaining} ${t("বাকি", "left")}` : "—"}
          sub={smsFraudBalance?.sms?.limit != null ? `${t("মোট", "Total")} ${smsFraudBalance.sms.limit} ${t("এর মধ্যে", "available")}` : t("ই-কমা", "Ecomah")}
        />
      </div>

      {/* Profit/Loss */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("লাভ / লস", "Profit / Loss")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {profitPeriods.map((p) => (
              <div key={p.labelEn} className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">{t(p.label, p.labelEn)}</p>
                <p className={`text-lg font-bold ${p.profit >= 0 ? "text-green-600" : "text-destructive"}`}>
                  {p.profit >= 0 ? "+" : ""}৳{(() => {
                    const abs = Math.abs(p.profit);
                    if (abs >= 1_000_000) return `${(p.profit / 1_000_000).toFixed(1)}M`;
                    if (abs >= 1_000) return `${(p.profit / 1_000).toFixed(1)}k`;
                    return p.profit.toString();
                  })()}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Operating Costs */}
      <MonthlyOperatingCosts />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("গত ১৪ দিনের অর্ডার ও আয়", "Orders & Revenue (Last 14 Days)")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="label" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === "revenue" ? `৳${value.toLocaleString()}` : value,
                    name === "revenue" ? t("আয়", "Revenue") : t("অর্ডার", "Orders"),
                  ]}
                />
                <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
                <Bar dataKey="revenue" fill="hsl(var(--primary) / 0.4)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Funnel Analytics */}
      <FunnelAnalytics />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, highlight }: {
  icon: any; label: string; value: string; sub?: string; highlight?: boolean;
}) {
  return (
    <Card className={highlight ? "border-yellow-500/50" : ""}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
          <Icon className="w-3.5 h-3.5" />
          {label}
        </div>
        <p className={`text-xl font-bold ${highlight ? "text-yellow-600" : ""}`}>{value}</p>
        {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}
