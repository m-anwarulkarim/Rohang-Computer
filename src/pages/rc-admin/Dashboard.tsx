import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, MessageSquare, Wrench, Image as ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { services, gallery } from "@/data/rcContent";

export default function RcAdminDashboard() {
  const [orders, setOrders] = useState<number | null>(null);
  const [msgs, setMsgs] = useState<number | null>(null);
  const [newOrders, setNewOrders] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const [a, b, c] = await Promise.all([
        (supabase as any).from("rc_orders").select("*", { count: "exact", head: true }),
        (supabase as any).from("rc_quotations").select("*", { count: "exact", head: true }),
        (supabase as any).from("rc_orders").select("*", { count: "exact", head: true }).eq("status", "new"),
      ]);
      setOrders(a.count ?? 0);
      setMsgs(b.count ?? 0);
      setNewOrders(c.count ?? 0);
    })();
  }, []);

  const stats = [
    { label: "New orders", value: newOrders ?? "—", icon: ShoppingBag, to: "/rc-admin/orders" },
    { label: "Total orders", value: orders ?? "—", icon: ShoppingBag, to: "/rc-admin/orders" },
    { label: "Messages", value: msgs ?? "—", icon: MessageSquare, to: "/rc-admin/quotations" },
    { label: "Services", value: services.length, icon: Wrench, to: "/rc-admin/services" },
    { label: "Gallery", value: gallery.length, icon: ImageIcon, to: "/rc-admin/gallery" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Overview of your Rohang Computer site.</p>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="hover:border-primary/40 transition-colors">
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground">{s.label}</CardTitle>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{s.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Quick actions</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline"><Link to="/rc-admin/orders">View orders</Link></Button>
          <Button asChild size="sm" variant="outline"><Link to="/rc-admin/quotations">View messages</Link></Button>
          <Button asChild size="sm" variant="outline"><Link to="/rc-admin/services">Services catalog</Link></Button>
          <Button asChild size="sm" variant="outline"><Link to="/rc-admin/settings">Site settings</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
