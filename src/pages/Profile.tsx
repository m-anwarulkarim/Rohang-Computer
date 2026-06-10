import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import SideCart from "@/components/SideCart";
import CustomerLogin, {
  getCustomerSession,
  clearCustomerSession,
  CustomerSession,
} from "@/components/CustomerLogin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User, Phone, MapPin, ShoppingBag, Package, Clock,
  CheckCircle2, Truck, X, LogOut,
} from "lucide-react";

interface SimpleProfile {
  id: string;
  name: string | null;
  phone: string;
  district: string | null;
  thana: string | null;
  address: string | null;
}

interface Order {
  id: string;
  order_id: string;
  status: string;
  total_amount: number;
  created_at: string;
}

const statusConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: { label: "অপেক্ষমান", icon: <Clock className="w-3.5 h-3.5" />, color: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "কনফার্মড", icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: "bg-green-100 text-green-800" },
  printed: { label: "প্যাকেজিং", icon: <Package className="w-3.5 h-3.5" />, color: "bg-cyan-100 text-cyan-800" },
  entry_done: { label: "কুরিয়ারে", icon: <Truck className="w-3.5 h-3.5" />, color: "bg-teal-100 text-teal-800" },
  shipped: { label: "শিপড", icon: <Truck className="w-3.5 h-3.5" />, color: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "ডেলিভারড", icon: <Package className="w-3.5 h-3.5" />, color: "bg-green-100 text-green-800" },
  cancelled: { label: "বাতিল", icon: <X className="w-3.5 h-3.5" />, color: "bg-red-100 text-red-800" },
  return: { label: "রিটার্ন", icon: <Package className="w-3.5 h-3.5" />, color: "bg-rose-100 text-rose-800" },
};

export default function Profile() {
  const [session, setSession] = useState<CustomerSession | null>(getCustomerSession());
  const [profile, setProfile] = useState<SimpleProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) fetchData();
  }, [session?.profile_id]);

  async function fetchData() {
    if (!session) return;
    setLoading(true);

    const { data: profileData } = await supabase
      .from("visitor_profiles_safe" as any)
      .select("id, name, phone, district, thana, address")
      .eq("id", session.profile_id)
      .maybeSingle();

    if (profileData) setProfile(profileData as unknown as SimpleProfile);

    const { data: ordersData } = await supabase.functions.invoke("customer-auth", {
      body: { action: "get_orders", profile_id: session.profile_id, phone: session.phone },
    });
    if (ordersData?.orders) setOrders(ordersData.orders as Order[]);

    setLoading(false);
  }

  const handleLogout = () => {
    clearCustomerSession();
    setSession(null);
    setProfile(null);
    setOrders([]);
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <CustomerLogin onLogin={(s) => setSession(s)} />
        <SideCart />
      </div>
    );
  }

  const displayName = profile?.name || session.name || "কাস্টমার";
  const displayPhone = profile?.phone || session.phone;
  const location = [profile?.thana, profile?.district].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Simple identity card */}
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">{displayName}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" /> {displayPhone}
                  </p>
                  {location && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {location}
                    </p>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground shrink-0">
                <LogOut className="w-4 h-4 mr-1" /> লগআউট
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Orders list */}
        <div className="space-y-2">
          <h2 className="font-semibold text-foreground flex items-center gap-2 text-sm">
            <ShoppingBag className="w-4 h-4 text-primary" />
            আপনার অর্ডার ({orders.length})
          </h2>

          {loading && orders.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : orders.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                কোনো অর্ডার নেই
              </CardContent>
            </Card>
          ) : (
            orders.map((order) => {
              const sc = statusConfig[order.status] || statusConfig.pending;
              return (
                <Card key={order.id}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">#{order.order_id}</span>
                      <Badge variant="secondary" className={`${sc.color} text-xs flex items-center gap-1 border-0`}>
                        {sc.icon} {sc.label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{new Date(order.created_at).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}</span>
                      <span className="font-semibold text-foreground text-sm">৳{Number(order.total_amount).toLocaleString("bn-BD")}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <SideCart />
    </div>
  );
}
