import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, Home, User } from "lucide-react";
import { trackPurchase } from "@/components/TrackingScripts";
import SEOHead from "@/components/SEOHead";


interface OrderItem {
  name: string;
  image: string | null;
  quantity: number;
  price: number;
  oldPrice: number | null;
}

interface OrderDetails {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  oldTotal: number;
  deliveryCharge: number;
  grandTotal: number;
}

function loadOrderDetails(): OrderDetails | null {
  try {
    const raw = sessionStorage.getItem("last-order-details");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}


export default function OrderConfirmed() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const order = useMemo(() => loadOrderDetails(), []);

  // Fire Purchase event ONCE per order (deduplicated by orderId)
  useEffect(() => {
    if (orderId && order) {
      trackPurchase(orderId, order.grandTotal, "BDT", order.phone, order.customerName);
    }
  }, [orderId, order]);


  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <SEOHead title="অর্ডার সফল হয়েছে" description="আপনার অর্ডার সফলভাবে গৃহীত হয়েছে — Reliable Seed" />
      <div className="max-w-md w-full bg-card rounded-2xl border border-border p-6 text-center space-y-5">
        <div className="flex justify-center">
          <CheckCircle className="w-14 h-14 text-green-500" />
        </div>

        <h1 className="text-2xl font-display font-bold text-foreground">ধন্যবাদ!</h1>

        <p className="text-muted-foreground leading-relaxed text-sm">
          আপনার অর্ডার কনফার্ম করা হয়েছে। একজন প্রতিনিধি আপনাকে শীঘ্রই কল করবেন।
        </p>

        <div className="bg-muted/50 rounded-xl p-4">
          <p className="text-xs text-muted-foreground">অর্ডার আইডি</p>
          <p className="text-2xl font-display font-bold text-primary mt-1">{orderId}</p>
        </div>

        {/* Hotline Notice */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-xs text-muted-foreground leading-relaxed">
          ২৪ ঘণ্টার মধ্যে কল করা না হলে আমাদের হটলাইন নম্বরে কল করুন:
          <a href="tel:01315466596" className="block text-primary font-bold text-base mt-1">
            01315466596
          </a>
          আমাদের উপর আস্থা রেখে অর্ডার করার জন্য অসংখ্য ধন্যবাদ!
        </div>

        

        <div className="space-y-3 pt-2">
          <Button onClick={() => navigate("/")} variant="outline" className="w-full rounded-xl">
            <Home className="w-4 h-4 mr-2" /> হোমে ফিরুন
          </Button>
          <Button onClick={() => navigate("/profile")} variant="outline" className="w-full rounded-xl">
            <User className="w-4 h-4 mr-2" /> প্রোফাইল দেখুন
          </Button>
        </div>
      </div>
    </div>
  );
}
