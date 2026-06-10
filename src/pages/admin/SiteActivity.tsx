import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Search, Loader2, Eye, Activity, Users, Clock, Globe, TrendingUp,
  ChevronLeft, ChevronRight, ShieldCheck, ShieldX, ExternalLink,
} from "lucide-react";
import { SourceBadge } from "@/components/admin/SourceBadge";
import { format, formatDistanceToNow, subDays, subHours, subYears, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { bn } from "date-fns/locale";

/* ─── Visitor Detail Dialog ─── */
function VisitorDetailDialog({ visitor, onClose, t, detailProfiles, onToggleBlock }: {
  visitor: any; onClose: () => void;
  t: (bn: string, en: string) => string;
  detailProfiles: any[] | undefined;
  onToggleBlock: (id: string, currentlyAllowed: boolean) => void;
}) {
  const ips: string[] = visitor?.ip_addresses || [];

  const { data: ispData } = useQuery({
    queryKey: ["isp-lookup", ips.join(",")],
    enabled: ips.length > 0 && !!visitor,
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      try {
        const res = await fetch("http://ip-api.com/batch?fields=query,isp,org,status", {
          method: "POST",
          body: JSON.stringify(ips.map(ip => ({ query: ip }))),
        });
        if (!res.ok) return {};
        const results = await res.json();
        const map: Record<string, string> = {};
        for (const r of results) {
          if (r.status === "success") map[r.query] = r.isp || r.org || "Unknown";
        }
        return map;
      } catch { return {}; }
    },
  });
  const ispMap = ispData || {};

  return (
    <Dialog open={!!visitor} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            {t("ভিজিটর বিস্তারিত", "Visitor Details")}
          </DialogTitle>
          <DialogDescription>{t("এই ভিজিটরের সকল তথ্য", "All information about this visitor")}</DialogDescription>
        </DialogHeader>
        {visitor && (
          <div className="space-y-5 text-sm">
            {/* Status bar */}
            <div className="flex items-center gap-2">
              {visitor.access_allowed ? (
                <Badge variant="outline" className="gap-1 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                  <ShieldCheck className="w-3 h-3" /> {t("অনুমোদিত", "Allowed")}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-destructive border-destructive/30 bg-destructive/5">
                  <ShieldX className="w-3 h-3" /> {t("ব্লকড", "Blocked")}
                </Badge>
              )}
              <SourceBadge source={visitor.traffic_source} />
            </div>

            {/* Key metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                <p className="text-2xl font-bold text-foreground">{visitor.total_visit_count}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{t("মোট ভিজিট", "Total Visits")}</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                <p className="text-2xl font-bold text-foreground">{Math.round(visitor.total_active_time_seconds / 60)}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{t("মিনিট", "Minutes")}</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                <p className="text-sm font-semibold text-foreground">{format(new Date(visitor.first_visit_at), "dd MMM yy")}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{t("প্রথম ভিজিট", "First Visit")}</p>
              </div>
            </div>

            {/* Details grid */}
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{t("ফিঙ্গারপ্রিন্ট", "Fingerprint")}</p>
                <p className="font-mono text-xs bg-muted/50 rounded-lg px-3 py-2 break-all">{visitor.fingerprint}</p>
              </div>

              {(visitor.utm_source || visitor.referrer_url) && (
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{t("ট্র্যাফিক ডেটা", "Traffic Data")}</p>
                  <div className="bg-muted/50 rounded-lg px-3 py-2 space-y-1 text-xs">
                    {visitor.utm_source && (
                      <p>UTM: {visitor.utm_source}{visitor.utm_medium ? ` / ${visitor.utm_medium}` : ""}{visitor.utm_campaign ? ` / ${visitor.utm_campaign}` : ""}</p>
                    )}
                    {visitor.referrer_url && (
                      <p className="truncate flex items-center gap-1">
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate">{visitor.referrer_url}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {t("আইপি অ্যাড্রেস", "IP Addresses")} ({ips.length})
                </p>
                <div className="space-y-1.5">
                  {ips.map((ip, i) => (
                    <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-1.5">
                      <Globe className="w-3 h-3 text-muted-foreground shrink-0" />
                      <span className="font-mono text-xs">{ip}</span>
                      {ispMap[ip] && <span className="text-[10px] text-muted-foreground ml-auto">({ispMap[ip]})</span>}
                    </div>
                  ))}
                  {ips.length === 0 && <p className="text-muted-foreground text-xs">{t("কোনো আইপি নেই", "No IP found")}</p>}
                </div>
              </div>

              {visitor.admin_notes && (
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{t("নোট", "Notes")}</p>
                  <p className="bg-muted/50 rounded-lg px-3 py-2 text-xs">{visitor.admin_notes}</p>
                </div>
              )}
            </div>

            {/* Profiles */}
            {detailProfiles && detailProfiles.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  {t("প্রোফাইল", "Profiles")} ({detailProfiles.length})
                </p>
                <div className="space-y-2">
                  {detailProfiles.map((p: any) => (
                    <div key={p.id} className="rounded-xl border border-border p-3 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{p.name || t("নাম নেই", "No name")}</span>
                        <span className="font-mono text-xs text-muted-foreground">{p.phone}</span>
                      </div>
                      {p.address && <p className="text-xs text-muted-foreground">{[p.district, p.thana, p.address].filter(Boolean).join(", ")}</p>}
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        <span>{p.user_type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Block/Unblock Button */}
            <div className="pt-3 border-t border-border">
              <Button
                variant={visitor.access_allowed ? "destructive" : "default"}
                size="sm"
                className="w-full gap-2"
                onClick={() => onToggleBlock(visitor.id, visitor.access_allowed)}
              >
                {visitor.access_allowed ? (
                  <><ShieldX className="w-4 h-4" /> {t("ব্লক করুন", "Block Visitor")}</>
                ) : (
                  <><ShieldCheck className="w-4 h-4" /> {t("আনব্লক করুন", "Unblock Visitor")}</>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ─── Helpers ─── */
function getFilterDate(filter: string): Date | null {
  switch (filter) {
    case "24h": return subHours(new Date(), 24);
    case "72h": return subHours(new Date(), 72);
    case "7d": return subDays(new Date(), 7);
    case "30d": return subDays(new Date(), 30);
    case "1y": return subYears(new Date(), 1);
    default: return null;
  }
}

const PAGE_SIZE = 50;

/* ─── Stat Card ─── */
function StatCard({ icon: Icon, label, value, accent = false }: {
  icon: React.ElementType; label: string; value: string | number; accent?: boolean;
}) {
  return (
    <Card className={`relative overflow-hidden ${accent ? "border-primary/30" : ""}`}>
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-foreground leading-none">{value}</p>
          <p className="text-xs text-muted-foreground mt-1 truncate">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Main Component ─── */
export default function SiteActivity() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const toggleBlock = async (visitorId: string, currentlyAllowed: boolean) => {
    const newValue = !currentlyAllowed;
    const { error } = await supabase
      .from("visitors")
      .update({ access_allowed: newValue })
      .eq("id", visitorId);
    if (error) {
      toast.error(t("আপডেট ব্যর্থ", "Update failed"));
      return;
    }
    toast.success(newValue ? t("আনব্লক করা হয়েছে", "Visitor unblocked") : t("ব্লক করা হয়েছে", "Visitor blocked"));
    // Update local state
    setVisitors(prev => prev.map(v => v.id === visitorId ? { ...v, access_allowed: newValue } : v));
    if (selectedVisitor?.id === visitorId) {
      setSelectedVisitor((prev: any) => prev ? { ...prev, access_allowed: newValue } : prev);
    }
  };

  const TIME_FILTERS = [
    { value: "24h", label: t("২৪ ঘণ্টা", "24 Hrs") },
    { value: "72h", label: t("৭২ ঘণ্টা", "72 Hrs") },
    { value: "7d", label: t("৭ দিন", "7 Days") },
    { value: "30d", label: t("৩০ দিন", "30 Days") },
    { value: "1y", label: t("১ বছর", "1 Year") },
    { value: "lifetime", label: t("সব", "All") },
  ];

  const [timeFilter, setTimeFilter] = useState("24h");
  const [search, setSearch] = useState("");
  const [visitors, setVisitors] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [graphMonth, setGraphMonth] = useState(new Date());

  const fetchVisitors = useCallback(async (pageNum: number, reset = false) => {
    setLoading(true);
    const filterDate = getFilterDate(timeFilter);
    let query = supabase
      .from("visitors")
      .select("*")
      .order("updated_at", { ascending: false })
      .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

    if (filterDate) query = query.gte("updated_at", filterDate.toISOString());

    if (search.trim()) {
      const term = search.trim();
      const { data: matchedProfiles } = await supabase
        .from("visitor_profiles").select("visitor_id").ilike("phone", `%${term}%`).limit(200);
      const matchedIds = Array.from(new Set((matchedProfiles || []).map((p: { visitor_id: string }) => p.visitor_id)));
      if (matchedIds.length > 0) {
        query = query.in("id", matchedIds);
      } else {
        query = query.or(`fingerprint.ilike.%${term}%,ip_addresses.cs.{${term}}`);
      }
    }

    const { data, error } = await query;
    if (error) { setLoading(false); return; }
    if (reset) setVisitors(data || []);
    else setVisitors(prev => [...prev, ...(data || [])]);
    setHasMore((data?.length || 0) === PAGE_SIZE);
    setLoading(false);
  }, [timeFilter, search]);

  useEffect(() => {
    setPage(0); setVisitors([]); setHasMore(true);
    fetchVisitors(0, true);
  }, [timeFilter, search, fetchVisitors]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || loading || !hasMore) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 100) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchVisitors(nextPage);
    }
  }, [page, loading, hasMore, fetchVisitors]);

  const { data: visitorProfiles } = useQuery({
    queryKey: ["all-visitor-profiles"],
    queryFn: async () => {
      const { data } = await supabase.from("visitor_profiles").select("visitor_id, phone");
      return data || [];
    },
  });

  const { data: orderPhones } = useQuery({
    queryKey: ["order-phones"],
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("phone");
      return [...new Set((data || []).map(o => o.phone))];
    },
  });

  const visitorHasOrder = (visitorId: string) => {
    const phones = (visitorProfiles || []).filter(p => p.visitor_id === visitorId).map(p => p.phone);
    return phones.some(ph => (orderPhones || []).includes(ph));
  };

  const { data: detailProfiles } = useQuery({
    queryKey: ["visitor-detail-profiles", selectedVisitor?.id],
    enabled: !!selectedVisitor,
    queryFn: async () => {
      const { data } = await supabase.from("visitor_profiles").select("*").eq("visitor_id", selectedVisitor.id);
      return data || [];
    },
  });

  // Graph
  const monthStart = startOfMonth(graphMonth);
  const monthEnd = endOfMonth(graphMonth);

  const { data: graphData } = useQuery({
    queryKey: ["visitor-graph", graphMonth.toISOString()],
    queryFn: async () => {
      const { data } = await supabase.from("visitors").select("first_visit_at")
        .gte("first_visit_at", monthStart.toISOString())
        .lte("first_visit_at", monthEnd.toISOString());
      const counts: Record<string, number> = {};
      (data || []).forEach(v => {
        const day = format(new Date(v.first_visit_at), "dd");
        counts[day] = (counts[day] || 0) + 1;
      });
      const days: { date: string; label: string; count: number }[] = [];
      const d = new Date(monthStart);
      while (d <= monthEnd && d <= new Date()) {
        const key = format(d, "dd");
        days.push({ date: key, label: format(d, "dd MMM"), count: counts[key] || 0 });
        d.setDate(d.getDate() + 1);
      }
      return days;
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["visitor-stats"],
    queryFn: async () => {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const thisMonthStart = startOfMonth(now);
      const lastMonthStart = startOfMonth(subMonths(now, 1));
      const lastMonthEnd = endOfMonth(subMonths(now, 1));

      const [todayQ, thisMonthQ, lastMonthQ, lifetimeQ] = await Promise.all([
        supabase.from("visitors").select("id", { count: "exact", head: true }).gte("updated_at", today.toISOString()),
        supabase.from("visitors").select("id", { count: "exact", head: true }).gte("first_visit_at", thisMonthStart.toISOString()),
        supabase.from("visitors").select("id", { count: "exact", head: true }).gte("first_visit_at", lastMonthStart.toISOString()).lte("first_visit_at", lastMonthEnd.toISOString()),
        supabase.from("visitors").select("id", { count: "exact", head: true }),
      ]);
      return {
        today: todayQ.count || 0,
        thisMonth: thisMonthQ.count || 0,
        lastMonth: lastMonthQ.count || 0,
        lifetime: lifetimeQ.count || 0,
      };
    },
  });

  const maxCount = Math.max(...(graphData || []).map(d => d.count), 1);

  return (
    <div className="space-y-4">

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Activity} label={t("আজকের ভিজিটর", "Today's Visitors")} value={stats?.today ?? "—"} accent />
        <StatCard icon={Users} label={t("এই মাসে নতুন", "New This Month")} value={stats?.thisMonth ?? "—"} />
        <StatCard icon={TrendingUp} label={t("গত মাসে নতুন", "New Last Month")} value={stats?.lastMonth ?? "—"} />
        <StatCard icon={Globe} label={t("মোট ভিজিটর", "Total Visitors")} value={stats?.lifetime ?? "—"} />
      </div>

      {/* Graph Card */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground text-sm">{t("দৈনিক নতুন ভিজিটর", "Daily New Visitors")}</h3>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setGraphMonth(subMonths(graphMonth, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-xs font-medium min-w-[100px] text-center">{format(graphMonth, "MMMM yyyy")}</span>
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => setGraphMonth(new Date(graphMonth.getFullYear(), graphMonth.getMonth() + 1, 1))}
                disabled={graphMonth.getMonth() === new Date().getMonth() && graphMonth.getFullYear() === new Date().getFullYear()}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {(!graphData || graphData.length === 0) ? (
            <p className="text-sm text-muted-foreground text-center py-12">{t("কোনো ডেটা নেই", "No data")}</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="flex items-end gap-[3px]" style={{ height: 180, minWidth: graphData.length * 22 }}>
                {graphData.map(day => {
                  const barH = (day.count / maxCount) * 150;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center justify-end group" style={{ minWidth: 18 }}>
                      <span className="text-[9px] font-semibold text-foreground mb-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {day.count > 0 ? day.count : ""}
                      </span>
                      <div
                        className="w-full max-w-[14px] rounded-t transition-all duration-200 bg-primary/70 group-hover:bg-primary"
                        style={{ height: barH > 0 ? Math.max(barH, 3) : 0 }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-[3px] mt-1.5 border-t border-border pt-1" style={{ minWidth: graphData.length * 22 }}>
                {graphData.map((day, i) => (
                  <div key={day.date} className="flex-1 text-center" style={{ minWidth: 18 }}>
                    <span className="text-[8px] text-muted-foreground">{i % 3 === 0 ? day.date : ""}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Visitor Table */}
      <Card>
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 border-b border-border">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("আইপি, নম্বর বা ফিঙ্গারপ্রিন্ট...", "IP, phone or fingerprint...")}
                className="pl-9 h-9"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {TIME_FILTERS.map(f => (
                <Button
                  key={f.value}
                  variant={timeFilter === f.value ? "default" : "outline"}
                  size="sm"
                  className="h-8 text-xs px-3"
                  onClick={() => setTimeFilter(f.value)}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div ref={scrollRef} onScroll={handleScroll} className="max-h-[520px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="font-semibold">{t("ফিঙ্গারপ্রিন্ট", "Fingerprint")}</TableHead>
                  <TableHead className="font-semibold">{t("সোর্স", "Source")}</TableHead>
                  <TableHead className="font-semibold">{t("সময়", "Time")}</TableHead>
                  <TableHead className="text-center font-semibold">{t("ভিজিট", "Visits")}</TableHead>
                  <TableHead className="text-center font-semibold">{t("অর্ডার", "Order")}</TableHead>
                  <TableHead className="text-right font-semibold w-16"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visitors.map(v => (
                  <TableRow key={v.id} className={`group cursor-pointer hover:bg-muted/40 ${!v.access_allowed ? "bg-destructive/5" : ""}`} onClick={() => setSelectedVisitor(v)}>
                    <TableCell className="font-mono text-xs max-w-[200px] truncate text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        {!v.access_allowed && <ShieldX className="w-3 h-3 text-destructive shrink-0" />}
                        {v.fingerprint}
                      </span>
                    </TableCell>
                    <TableCell><SourceBadge source={v.traffic_source} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        {formatDistanceToNow(new Date(v.updated_at), { addSuffix: true, locale: bn })}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="text-xs font-bold min-w-[28px] justify-center">
                        {v.total_visit_count}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      {visitorHasOrder(v.id) ? (
                        <span className="text-green-600 dark:text-green-400">✓</span>
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          title={v.access_allowed ? t("ব্লক", "Block") : t("আনব্লক", "Unblock")}
                          onClick={(e) => { e.stopPropagation(); toggleBlock(v.id, v.access_allowed); }}
                        >
                          {v.access_allowed ? <ShieldX className="w-3.5 h-3.5 text-destructive" /> : <ShieldCheck className="w-3.5 h-3.5 text-primary" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}
                {!loading && visitors.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-16 text-muted-foreground">
                      <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p>{t("কোনো ভিজিটর পাওয়া যায়নি", "No visitors found")}</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Footer count */}
          {visitors.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-border text-xs text-muted-foreground">
              <span>{t("দেখাচ্ছে", "Showing")} {visitors.length} {t("জন ভিজিটর", "visitors")}</span>
              {hasMore && !loading && (
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => { const np = page + 1; setPage(np); fetchVisitors(np); }}>
                  {t("আরো দেখুন", "Load more")}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <VisitorDetailDialog visitor={selectedVisitor} onClose={() => setSelectedVisitor(null)} t={t} detailProfiles={detailProfiles} onToggleBlock={toggleBlock} />
    </div>
  );
}
