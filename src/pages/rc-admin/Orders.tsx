import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, MessageCircle, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

type Order = {
  id: string;
  customer_name: string;
  phone: string;
  whatsapp: string | null;
  service_name: string;
  quantity: string | null;
  size: string | null;
  has_design: boolean;
  delivery_location: string | null;
  instructions: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
};

const STATUSES = ["new", "contacted", "in_progress", "completed", "cancelled"];

const statusColor: Record<string, string> = {
  new: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  contacted: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  in_progress: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-red-500/15 text-red-700 dark:text-red-300",
};

export default function RcAdminOrders() {
  const [rows, setRows] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const load = async () => {
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from("rc_orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data as Order[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await (supabase as any).from("rc_orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.map((o) => (o.id === id ? { ...o, status } : o)));
    toast.success("Status updated");
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this order?")) return;
    const { error } = await (supabase as any).from("rc_orders").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.filter((o) => o.id !== id));
    toast.success("Deleted");
  };

  const filtered = rows.filter((o) => {
    const matchesStatus = filter === "all" || o.status === filter;
    const t = q.trim().toLowerCase();
    const matchesQ = !t ||
      o.customer_name.toLowerCase().includes(t) ||
      o.phone.toLowerCase().includes(t) ||
      o.service_name.toLowerCase().includes(t);
    return matchesStatus && matchesQ;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Orders</h2>
          <p className="text-sm text-muted-foreground">{rows.length} total · {filtered.length} shown</p>
        </div>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search name, phone, service…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No orders found.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((o) => (
            <Card key={o.id}>
              <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2 space-y-0">
                <div className="min-w-0">
                  <CardTitle className="text-base truncate">{o.customer_name}</CardTitle>
                  <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
                </div>
                <Badge className={statusColor[o.status] ?? "bg-muted"}>{o.status}</Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
                  <div><span className="text-muted-foreground">Service:</span> {o.service_name}</div>
                  <div><span className="text-muted-foreground">Phone:</span> {o.phone}</div>
                  {o.quantity && <div><span className="text-muted-foreground">Qty:</span> {o.quantity}</div>}
                  {o.size && <div><span className="text-muted-foreground">Size:</span> {o.size}</div>}
                  {o.whatsapp && <div><span className="text-muted-foreground">WhatsApp:</span> {o.whatsapp}</div>}
                  {o.delivery_location && <div className="sm:col-span-2"><span className="text-muted-foreground">Delivery:</span> {o.delivery_location}</div>}
                  <div><span className="text-muted-foreground">Has design:</span> {o.has_design ? "Yes" : "No"}</div>
                </div>
                {o.instructions && (
                  <div className="rounded-md bg-muted/40 p-2 text-xs whitespace-pre-wrap">{o.instructions}</div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button asChild size="sm" variant="outline"><a href={`tel:${o.phone}`}><Phone className="h-3.5 w-3.5" /> Call</a></Button>
                  <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${(o.whatsapp || o.phone).replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a></Button>
                  <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                    <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(o.id)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
