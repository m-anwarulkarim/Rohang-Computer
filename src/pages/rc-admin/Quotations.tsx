import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, MessageCircle, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

type Row = {
  id: string;
  customer_name: string;
  phone: string;
  service: string | null;
  details: string;
  status: string;
  created_at: string;
};

const STATUSES = ["new", "replied", "closed"];

export default function RcAdminQuotations() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await (supabase as any).from("rc_quotations").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await (supabase as any).from("rc_quotations").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    const { error } = await (supabase as any).from("rc_quotations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Quotations & Messages</h2>
          <p className="text-sm text-muted-foreground">{rows.length} total</p>
        </div>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {loading ? <div className="text-sm text-muted-foreground">Loading…</div> :
       rows.length === 0 ? <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No messages yet.</CardContent></Card> :
       <div className="grid gap-3">
         {rows.map((o) => (
           <Card key={o.id}>
             <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2 space-y-0">
               <div className="min-w-0">
                 <CardTitle className="text-base truncate">{o.customer_name}</CardTitle>
                 <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</div>
               </div>
               <Badge variant="secondary">{o.status}</Badge>
             </CardHeader>
             <CardContent className="space-y-2 text-sm">
               <div className="text-muted-foreground">Phone: {o.phone}{o.service ? ` · ${o.service}` : ""}</div>
               <div className="rounded-md bg-muted/40 p-2 text-xs whitespace-pre-wrap">{o.details}</div>
               <div className="flex flex-wrap gap-2">
                 <Button asChild size="sm" variant="outline"><a href={`tel:${o.phone}`}><Phone className="h-3.5 w-3.5" /> Call</a></Button>
                 <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${o.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a></Button>
                 <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                   <SelectTrigger className="h-8 w-32"><SelectValue /></SelectTrigger>
                   <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                 </Select>
                 <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(o.id)}>
                   <Trash2 className="h-3.5 w-3.5" /> Delete
                 </Button>
               </div>
             </CardContent>
           </Card>
         ))}
       </div>}
    </div>
  );
}
