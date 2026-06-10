import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { endOfMonth, eachDayOfInterval, format, getDaysInMonth, isAfter, startOfDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, CheckCircle2, Server, Calendar, Eye } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import MarkAsPaidOtpDialog from "./MarkAsPaidOtpDialog";

const BN_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];
const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

type MonthlyCost = {
  year: number;
  month: number;
  new_orders: number;
  hosting_fee: number;
  fraud_fee: number;
  dev_fee?: number;
  sms_count: number;
  sms_fee: number;
  total_cost: number;
  is_paid: boolean;
  paid_at: string | null;
  paid_by_name: string | null;
};

// Per-visitor hosting rate — historical 0.0236, then +30%, now +50% more (×1.95 total)
const HOSTING_RATE_PER_VISITOR = 0.0236 * 1.95;
// Per-day fraud-check cost (BDT) — was 11.98, now 9.72
const FRAUD_DAILY_RATE = 9.72;

// hosting = visitors-up-to-today × rate, fraud = (FRAUD_MONTHLY_BASE / daysInMonth) × elapsed days
async function computeMonthBreakdown(
  year: number,
  month: number
): Promise<{ hosting: number; fraud: number; dev: number; total: number }> {
  // April 2026 — system was not in use; force zeros
  if (year === 2026 && month === 4) {
    return { hosting: 0, fraud: 0, dev: 0, total: 0 };
  }

  const monthStart = new Date(year, month - 1, 1);
  const monthEndDate = endOfMonth(monthStart);
  const totalDays = getDaysInMonth(monthStart);
  const today = startOfDay(new Date());

  const isCurrent = today >= monthStart && today <= monthEndDate;
  const elapsedDays = isCurrent
    ? Math.min(totalDays, today.getDate())
    : today > monthEndDate ? totalDays : 0;

  const fraudTotal = Math.round(FRAUD_DAILY_RATE * elapsedDays * 100) / 100;

  const upperBound = isCurrent ? new Date() : monthEndDate;
  const { count } = await supabase
    .from("visitors")
    .select("*", { count: "exact", head: true })
    .gte("first_visit_at", monthStart.toISOString())
    .lte("first_visit_at", upperBound.toISOString());
  const hostingTotal = Math.round((count || 0) * HOSTING_RATE_PER_VISITOR * 100) / 100;

  const devUpper = isCurrent ? today : monthEndDate;
  const { data: devRows } = await supabase
    .from("daily_development_costs")
    .select("amount")
    .gte("cost_date", format(monthStart, "yyyy-MM-dd"))
    .lte("cost_date", format(devUpper, "yyyy-MM-dd"));
  const devTotal = (devRows || []).reduce(
    (s: number, r: any) => s + (Number(r.amount) || 0),
    0
  );

  const total = Math.round((hostingTotal + fraudTotal + devTotal) * 100) / 100;
  return { hosting: hostingTotal, fraud: fraudTotal, dev: devTotal, total };
}

export default function MonthlyOperatingCosts() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const { data: months, isLoading } = useQuery({
    queryKey: ["monthly-operating-costs-v8"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_monthly_operating_costs", { p_months: 12 });
      if (error) throw error;
      const base = (data || []) as MonthlyCost[];

      const SYSTEM_START_YEAR = 2026;
      const SYSTEM_START_MONTH = 4;
      const now = new Date();
      const cy = now.getFullYear();
      const cm = now.getMonth() + 1;

      const updated = await Promise.all(
        base.map(async (m) => {
          const inRange =
            m.year > SYSTEM_START_YEAR ||
            (m.year === SYSTEM_START_YEAR && m.month >= SYSTEM_START_MONTH);
          const notFuture = m.year < cy || (m.year === cy && m.month <= cm);
          if (!inRange || !notFuture) return m;
          try {
            const b = await computeMonthBreakdown(m.year, m.month);
            return { ...m, hosting_fee: b.hosting, fraud_fee: b.fraud, dev_fee: b.dev, total_cost: b.total };
          } catch {
            return m;
          }
        })
      );
      return updated;
    },
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const handlePaidSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["monthly-operating-costs-v8"] });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-10 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const all = months || [];
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // System started from April 2026 (current month) — only show current + future unpaid months going forward
  const SYSTEM_START_YEAR = 2026;
  const SYSTEM_START_MONTH = 4;
  const inRange = (y: number, m: number) =>
    y > SYSTEM_START_YEAR || (y === SYSTEM_START_YEAR && m >= SYSTEM_START_MONTH);

  // Show all months from system start to current (running + previous, paid or unpaid)
  const visibleMonths = all
    .filter(m => inRange(m.year, m.month) && (m.year < currentYear || (m.year === currentYear && m.month <= currentMonth)))
    .sort((a, b) => (b.year - a.year) || (b.month - a.month));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Server className="w-4 h-4" />
          {t("মাসিক হোস্টিং খরচ", "Monthly Hosting Costs")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {visibleMonths.map(m => (
            <MonthCostCard
              key={`${m.year}-${m.month}`}
              data={m}
              isRunning={m.year === currentYear && m.month === currentMonth}
              onPaidSuccess={handlePaidSuccess}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MonthCostCard({
  data,
  isRunning,
  onPaidSuccess,
}: {
  data: MonthlyCost;
  isRunning?: boolean;
  onPaidSuccess: () => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const monthLabel = `${t(BN_MONTHS[data.month - 1], EN_MONTHS[data.month - 1])} ${data.year}`;

  return (
    <>
      <div
        className={`border rounded-lg p-2.5 transition-shadow ${
          isRunning
            ? "border-primary/40 bg-primary/5"
            : data.is_paid
            ? "border-green-500/30 bg-green-500/5"
            : "border-orange-500/30 bg-orange-500/5"
        }`}
      >
        <div className="flex items-center justify-between mb-1.5 gap-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="font-semibold text-sm truncate">{monthLabel}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {data.is_paid && (
              <Badge variant="default" className="text-[10px] h-4 px-1.5 bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                {t("পরিশোধিত", "Paid")}
              </Badge>
            )}
          </div>
        </div>

        <p className="text-lg font-bold mb-1.5">
          ৳{Number(data.total_cost).toLocaleString()}
        </p>

        <div className="grid grid-cols-3 gap-1 mb-2 text-[10px]">
          <div className="rounded border bg-background/60 px-1.5 py-1 text-center">
            <p className="text-muted-foreground leading-tight">{t("হোস্টিং", "Hosting")}</p>
            <p className="font-semibold leading-tight">৳{Number(data.hosting_fee || 0).toFixed(2)}</p>
          </div>
          <div className="rounded border bg-background/60 px-1.5 py-1 text-center">
            <p className="text-muted-foreground leading-tight">{t("ডেভেলপমেন্ট", "Development")}</p>
            <p className="font-semibold leading-tight">৳{Number(data.dev_fee || 0).toFixed(2)}</p>
          </div>
          <div className="rounded border bg-background/60 px-1.5 py-1 text-center">
            <p className="text-muted-foreground leading-tight">{t("ফ্রড চেক", "Fraud Check")}</p>
            <p className="font-semibold leading-tight">৳{Number(data.fraud_fee || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isRunning ? (
            <Button
              size="sm"
              variant="secondary"
              disabled
              className="h-7 text-xs flex-1 cursor-not-allowed"
            >
              {t("চলমান মাস", "Running")}
            </Button>
          ) : data.is_paid ? (
            <Button
              size="sm"
              variant="outline"
              disabled
              className="h-7 text-xs flex-1 cursor-not-allowed"
            >
              <CheckCircle2 className="w-3 h-3 mr-1 text-green-600" />
              {t("পরিশোধিত", "Paid")}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="default"
              onClick={() => setOtpOpen(true)}
              className="h-7 text-xs flex-1"
            >
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {t("পেইড মার্ক", "Mark as Paid")}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setOpen(true)}
            className="h-7 text-xs flex-1"
          >
            <Eye className="w-3 h-3 mr-1" />
            {t("ডিটেইলস", "Show Details")}
          </Button>
        </div>
      </div>

      <DailyBreakdownDialog
        open={open}
        onOpenChange={setOpen}
        year={data.year}
        month={data.month}
        monthLabel={monthLabel}
      />

      <MarkAsPaidOtpDialog
        open={otpOpen}
        onOpenChange={setOtpOpen}
        year={data.year}
        month={data.month}
        totalAmount={Number(data.total_cost)}
        onSuccess={onPaidSuccess}
      />
    </>
  );
}

function DailyBreakdownDialog({
  open,
  onOpenChange,
  year,
  month,
  monthLabel,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  year: number;
  month: number;
  monthLabel: string;
}) {
  const { t } = useLanguage();

  const monthStart = new Date(year, month - 1, 1);
  const totalDays = getDaysInMonth(monthStart);
  const today = startOfDay(new Date());
  const days = eachDayOfInterval({ start: monthStart, end: endOfMonth(monthStart) });

  // Fetch per-day visitor counts as a plain object (Map causes React Query serialize issues)
  const { data: ordersByDay, isLoading } = useQuery({
    queryKey: ["daily-visitors-cost-counts", year, month],
    queryFn: async () => {
      const obj: Record<string, number> = {};
      const results = await Promise.all(
        days.map(async (d) => {
          const dayStart = startOfDay(d);
          const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
          if (isAfter(dayStart, today)) return { key: format(d, "yyyy-MM-dd"), count: 0 };
          const { count } = await supabase
            .from("visitors")
            .select("*", { count: "exact", head: true })
            .gte("first_visit_at", dayStart.toISOString())
            .lt("first_visit_at", dayEnd.toISOString());
          return { key: format(d, "yyyy-MM-dd"), count: count || 0 };
        })
      );
      results.forEach((r) => { obj[r.key] = r.count; });
      return obj;
    },
    enabled: open,
    staleTime: 60 * 60 * 1000,
  });

  // Fetch per-day development costs
  const { data: devByDay } = useQuery({
    queryKey: ["daily-development-costs-v2", year, month],
    queryFn: async () => {
      const monthEndDate = endOfMonth(monthStart);
      const { data, error } = await supabase
        .from("daily_development_costs")
        .select("cost_date, amount")
        .gte("cost_date", format(monthStart, "yyyy-MM-dd"))
        .lte("cost_date", format(monthEndDate, "yyyy-MM-dd"));
      if (error) throw error;
      const obj: Record<string, number> = {};
      (data || []).forEach((r: any) => { obj[r.cost_date] = Number(r.amount) || 0; });
      return obj;
    },
    enabled: open,
    staleTime: 60 * 60 * 1000,
  });

  const dailyFraud = FRAUD_DAILY_RATE;

  let totalHosting = 0;
  let totalFraud = 0;
  let totalDev = 0;
  const rows = days.map((d) => {
    const isFuture = isAfter(startOfDay(d), today);
    const key = format(d, "yyyy-MM-dd");
    const orderCount = ordersByDay?.[key] || 0;
    const hosting = isFuture ? 0 : Math.round(orderCount * HOSTING_RATE_PER_VISITOR * 100) / 100;
    const fraud = isFuture ? 0 : dailyFraud;
    const dev = isFuture ? 0 : (devByDay?.[key] || 0);
    if (!isFuture) {
      totalHosting += hosting;
      totalFraud += fraud;
      totalDev += dev;
    }
    return { date: d, isFuture, orderCount, hosting, fraud, dev, total: hosting + fraud + dev };
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {t("দৈনিক খরচ", "Daily Breakdown")} — {monthLabel}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="py-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-lg border p-2 text-center bg-muted/30">
                <p className="text-[10px] text-muted-foreground">{t("হোস্টিং", "Hosting")}</p>
                <p className="text-sm font-bold">৳{totalHosting.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border p-2 text-center bg-muted/30">
                <p className="text-[10px] text-muted-foreground">{t("ডেভেলপমেন্ট", "Development")}</p>
                <p className="text-sm font-bold">৳{totalDev.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border p-2 text-center bg-muted/30">
                <p className="text-[10px] text-muted-foreground">{t("ফ্রড চেক", "Fraud Check")}</p>
                <p className="text-sm font-bold">৳{totalFraud.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border p-2 text-center bg-primary/5 border-primary/30">
                <p className="text-[10px] text-muted-foreground">{t("মোট", "Total")}</p>
                <p className="text-sm font-bold">৳{(totalHosting + totalFraud + totalDev).toFixed(2)}</p>
              </div>
            </div>

            {/* Daily table */}
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-2 font-semibold">{t("তারিখ", "Date")}</th>
                    <th className="text-right p-2 font-semibold">{t("ডেভেলপমেন্ট", "Development")}</th>
                    <th className="text-right p-2 font-semibold">{t("হোস্টিং", "Hosting")}</th>
                    <th className="text-right p-2 font-semibold">{t("ফ্রড চেক", "Fraud Check")}</th>
                    <th className="text-right p-2 font-semibold">{t("মোট", "Total")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.date.toISOString()}
                      className={`border-t ${r.isFuture ? "text-muted-foreground/50" : ""}`}
                    >
                      <td className="p-2">{format(r.date, "dd MMM, EEE")}</td>
                      <td className="text-right p-2">{r.isFuture ? "—" : (r.dev > 0 ? `৳${r.dev.toFixed(2)}` : "—")}</td>
                      <td className="text-right p-2">{r.isFuture ? "—" : `৳${r.hosting.toFixed(2)}`}</td>
                      <td className="text-right p-2">{r.isFuture ? "—" : `৳${r.fraud.toFixed(2)}`}</td>
                      <td className="text-right p-2 font-semibold">
                        {r.isFuture ? "—" : `৳${r.total.toFixed(2)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
