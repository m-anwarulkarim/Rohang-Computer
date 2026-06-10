import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, ShoppingBag, ArrowLeft, Minus, Plus, Trash2, AlertTriangle, Ticket, Check, X, User, Phone, MapPin, StickyNote, PhoneCall, Sprout, ShieldCheck, Truck, PackageCheck, Leaf } from "lucide-react";
import { getDeliveryCharge, getMinOrderAmount, FULL_DELIVERY_CHARGE } from "@/lib/delivery";
import SEOHead from "@/components/SEOHead";
import { upsertVisitorProfileFromOrder } from "@/lib/visitorTracking";
import { getCustomerSession, setCustomerSession } from "@/components/CustomerLogin";
import { getUserType, getUserTypeLabel } from "@/hooks/useUserType";
import { trackInitiateCheckout } from "@/components/TrackingScripts";
import { trackEvent } from "@/hooks/useAnalyticsTracker";

const VISITOR_ID_KEY = "visitor-id";
const VISITOR_FINGERPRINT_KEY = "visitor-fingerprint";

const DELIVERY_INFO_KEY = "checkout-delivery-info";
// 🔒 DO_NOT_MODIFY START: 48h order cooldown rate limiting
const ORDER_COOLDOWN_KEY = "last-order-timestamp";
const ORDER_COOLDOWN_HOURS = 48;
// 🔒 DO_NOT_MODIFY END

function loadDeliveryInfo() {
  try {
    const stored = localStorage.getItem(DELIVERY_INFO_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart();

  const oldTotalPrice = items.reduce(
    (sum, i) => sum + (i.oldPrice || i.price) * i.quantity,
    0
  );
  const [loading, setLoading] = useState(false);
  const [visitorProfileId, setVisitorProfileId] = useState<string | null>(null);
  const [cooldownDialogOpen, setCooldownDialogOpen] = useState(false);
  const [cooldownSaving, setCooldownSaving] = useState(false);

  const customerSession = getCustomerSession();
  const saved = loadDeliveryInfo();
  const [name, setName] = useState(saved.name || "");
  const [phone, setPhone] = useState(saved.phone || "");
  const [address, setAddress] = useState(saved.address || "");
  const [showAltPhone, setShowAltPhone] = useState(!!saved.altPhone);
  const [altPhone, setAltPhone] = useState(saved.altPhone || "");
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [showCoupon, setShowCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    id: string; code: string; discount_type: string; discount_value: number;
    max_discount_amount: number | null; min_order_amount: number;
  } | null>(null);

  // Auto-fill from logged-in profile (overrides cached delivery info)
  useEffect(() => {
    if (!customerSession?.profile_id) return;
    supabase.from("visitor_profiles_safe")
      .select("name, phone, address, alt_phone")
      .eq("id", customerSession.profile_id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        if (data.name) setName(data.name);
        if (data.phone) setPhone(data.phone);
        if (data.address) setAddress(data.address);
        if (data.alt_phone) {
          setAltPhone(data.alt_phone);
          setShowAltPhone(true);
        }
      });
  }, []);

  // Fetch visitor profile id
  useEffect(() => {
    const profileId = customerSession?.profile_id;
    const visitorId = localStorage.getItem(VISITOR_ID_KEY);

    if (profileId) {
      setVisitorProfileId(profileId);
    } else if (visitorId) {
      supabase.from("visitor_profiles_safe").select("id").eq("visitor_id", visitorId).maybeSingle()
        .then(({ data }) => {
          if (data) setVisitorProfileId(data.id);
        });
    }
  }, [customerSession?.profile_id]);

  // Fire InitiateCheckout event once
  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout(totalPrice, items.reduce((s, i) => s + i.quantity, 0));
      trackEvent("checkout_start", { metadata: { itemCount: items.length, total: totalPrice } as any });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist delivery info
  useEffect(() => {
    localStorage.setItem(DELIVERY_INFO_KEY, JSON.stringify({
      name, phone, address, altPhone: showAltPhone ? altPhone : "",
    }));
  }, [name, phone, address, altPhone, showAltPhone]);

  const userType = getUserType();
  const deliveryCharge = getDeliveryCharge(totalPrice, userType);
  const isFreeDelivery = deliveryCharge === 0;
  const minOrder = getMinOrderAmount(userType);
  const isBelowMinOrder = minOrder > 0 && totalPrice < minOrder;
  // Calculate coupon discount
  const couponDiscount = appliedCoupon
    ? appliedCoupon.discount_type === "fixed"
      ? Math.min(appliedCoupon.discount_value, totalPrice)
      : (() => {
          const pct = totalPrice * (appliedCoupon.discount_value / 100);
          return appliedCoupon.max_discount_amount ? Math.min(pct, appliedCoupon.max_discount_amount) : pct;
        })()
    : 0;

  const grandTotal = Math.max(0, totalPrice + deliveryCharge - couponDiscount);

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return toast.error("কুপন কোড লিখুন");
    setCouponLoading(true);
    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      if (!data) return toast.error("কুপন কোড সঠিক নয়");
      if (data.expires_at && new Date(data.expires_at) < new Date()) return toast.error("কুপনের মেয়াদ শেষ");
      if (data.starts_at && new Date(data.starts_at) > new Date()) return toast.error("কুপন এখনো শুরু হয়নি");
      if (data.usage_limit && data.used_count >= data.usage_limit) return toast.error("কুপনের ব্যবহার সীমা শেষ");
      if (data.min_order_amount > 0 && totalPrice < data.min_order_amount) return toast.error(`এই কুপনে সর্বনিম্ন অর্ডার ৳${data.min_order_amount}`);

      setAppliedCoupon({
        id: data.id, code: data.code, discount_type: data.discount_type,
        discount_value: data.discount_value, max_discount_amount: data.max_discount_amount,
        min_order_amount: data.min_order_amount,
      });
      toast.success(`কুপন "${data.code}" যোগ হয়েছে!`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setCouponLoading(false);
    }
  };

  const isValidPhone = (p: string) => /^01\d{9}$/.test(p);

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast.info("কুপন সরানো হয়েছে");
  };

  // Check if user is in cooldown period
  const getOrderCooldownRemaining = () => {
    try {
      const lastOrderTime = localStorage.getItem(ORDER_COOLDOWN_KEY);
      if (!lastOrderTime) return 0;
      const elapsed = Date.now() - parseInt(lastOrderTime, 10);
      const cooldownMs = ORDER_COOLDOWN_HOURS * 60 * 60 * 1000;
      return Math.max(0, cooldownMs - elapsed);
    } catch {
      return 0;
    }
  };

  const cooldownRemaining = getOrderCooldownRemaining();
  const isInCooldown = cooldownRemaining > 0;

  // Save incomplete order (cooldown or any failure)
  const saveIncompleteOrder = async (reason: string) => {
    const currentVisitorId = localStorage.getItem(VISITOR_ID_KEY) || null;
    const cartSnapshot = items.map(i => ({
      id: i.id, name: i.name, image: i.image, price: i.price, oldPrice: i.oldPrice, quantity: i.quantity,
    }));

    try {
      // Check if same phone+visitor already has an incomplete record
      let query = supabase.from("incomplete_orders").select("id, attempt_count");
      if (currentVisitorId) {
        query = query.or(`phone.eq.${phone.trim()},visitor_id.eq.${currentVisitorId}`);
      } else {
        query = query.eq("phone", phone.trim());
      }
      const { data: existing } = await query.limit(1).maybeSingle();

      if (existing) {
        // Increment attempt count
        await supabase.from("incomplete_orders").update({
          attempt_count: existing.attempt_count + 1,
          reason,
          cart_snapshot: cartSnapshot,
          customer_name: name.trim() || null,
          address: address.trim() || null,
          updated_at: new Date().toISOString(),
        }).eq("id", existing.id);
      } else {
        // Insert new
        await supabase.from("incomplete_orders").insert({
          customer_name: name.trim() || null,
          phone: phone.trim() || "unknown",
          address: address.trim() || null,
          visitor_id: currentVisitorId,
          reason,
          cart_snapshot: cartSnapshot,
        });
      }
    } catch {
      // Silent fail — don't block the user experience
    }
  };

  const submitRef = useRef(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitRef.current) return;
    submitRef.current = true;

    // Cooldown check — show popup instead of blocking
    if (isInCooldown) {
      setCooldownDialogOpen(true);
      setCooldownSaving(true);
      await saveIncompleteOrder("৪৮ ঘণ্টার মধ্যে পুনরায় অর্ডার চেষ্টা");
      setCooldownSaving(false);
      return;
    }

    if (!name.trim()) return toast.error("নাম লিখুন");
    if (!isValidPhone(phone)) return toast.error("সঠিক ১১ ডিজিট ফোন নম্বর দিন (01...)");
    if (!address.trim()) return toast.error("ডেলিভারি ঠিকানা লিখুন");
    if (showAltPhone && altPhone && !isValidPhone(altPhone)) return toast.error("বিকল্প নম্বরটি সঠিক নয়");
    if (items.length === 0) return toast.error("কার্ট খালি");
    if (isBelowMinOrder) return toast.error(`${getUserTypeLabel(userType)} কাস্টমারের সর্বনিম্ন অর্ডার ৳${minOrder}`);

    setLoading(true);
    try {
      // Create order
      const currentVisitorId = localStorage.getItem(VISITOR_ID_KEY) || null;
      
      // Validate visitor_profile_id exists before passing to avoid FK constraint errors
      let validProfileId = customerSession?.profile_id || visitorProfileId || null;
      if (validProfileId) {
        const { data: profileCheck } = await supabase
          .from("visitor_profiles")
          .select("id")
          .eq("id", validProfileId)
          .maybeSingle();
        if (!profileCheck) validProfileId = null;
      }
      
      // Validate visitor_id exists
      let validVisitorId = currentVisitorId;
      if (validVisitorId) {
        const { data: visitorCheck } = await supabase
          .from("visitors")
          .select("id")
          .eq("id", validVisitorId)
          .maybeSingle();
        if (!visitorCheck) {
          localStorage.removeItem(VISITOR_ID_KEY);
          localStorage.removeItem(VISITOR_FINGERPRINT_KEY);
          validVisitorId = null;
        }
      }
      
      const totalDiscount = couponDiscount;
      const { data: orderRows, error: orderErr } = await supabase
        .rpc("place_order", {
          p_customer_name: name.trim(),
          p_phone: phone.trim(),
          p_address: address.trim(),
          p_alt_phone: showAltPhone && altPhone.trim() ? altPhone.trim() : null,
          p_note: showNote && note.trim() ? note.trim() : null,
          p_total_amount: grandTotal,
          p_discount: totalDiscount,
          p_delivery_charge: deliveryCharge,
          p_visitor_profile_id: validProfileId,
          p_visitor_id: validVisitorId,
          p_traffic_source: sessionStorage.getItem("traffic-source") || "direct",
        });

      if (orderErr || !orderRows || orderRows.length === 0) throw orderErr || new Error("Order creation failed");
      const order = orderRows[0];

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        product_image: item.image || null,
        quantity: item.quantity,
        unit_price: item.price,
      }));

      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
      if (itemsErr) throw itemsErr;


      // Update coupon usage atomically
      if (appliedCoupon && couponDiscount > 0) {
        await supabase.rpc("increment_coupon_usage", {
          p_coupon_id: appliedCoupon.id,
          p_discount_amount: couponDiscount,
        }).then(() => {});
      }

      const profileResult = await upsertVisitorProfileFromOrder({
        name,
        phone,
        address,
        altPhone: showAltPhone ? altPhone : null,
      }).catch(() => null);

      // If order was placed without profile_id, link it now
      if (profileResult && !customerSession?.profile_id && !visitorProfileId) {
        await supabase.functions.invoke("customer-auth", {
          body: { action: "link_order_profile", order_id: order.id, profile_id: profileResult.id },
        }).catch(() => null);
      }

      // Auto-login after order ONLY if not already logged in
      if (profileResult && !customerSession?.profile_id) {
        setCustomerSession({
          phone: profileResult.phone,
          profile_id: profileResult.id,
          name: profileResult.name,
          phone_verified: false,
        });
      }

      // Save order details for receipt before clearing cart
      sessionStorage.setItem("last-order-details", JSON.stringify({
        orderId: order.order_id,
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items: items.map(i => ({
          name: i.name,
          image: i.image || null,
          quantity: i.quantity,
          price: i.price,
          oldPrice: i.oldPrice || null,
        })),
        subtotal: totalPrice,
        oldTotal: oldTotalPrice,
        deliveryCharge,
        grandTotal,
      }));

      // Set cooldown timestamp
      localStorage.setItem(ORDER_COOLDOWN_KEY, Date.now().toString());

      // Trigger SMS & Mina notification for new order (pending status)
      supabase.functions.invoke("order-status-notify", {
        body: { order_id: order.id, new_status: "pending" },
      }).catch(console.error);
      // ❌ Removed auto fraud-check on order creation (quota saving).
      // Fraud check will run on-demand from admin panel only.

      clearCart();
      trackEvent("order_placed", { metadata: { orderId: order.order_id } as any });
      navigate(`/order-confirmed/${order.order_id}`);
    } catch (err: any) {
      // Save as incomplete on any failure
      await saveIncompleteOrder(`অর্ডার ব্যর্থ: ${err.message}`);
      toast.error(`অর্ডার ব্যর্থ: ${err.message}`);
    } finally {
      setLoading(false);
      submitRef.current = false;
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/40 flex items-center justify-center p-6">
        <div className="text-center space-y-5 max-w-xs">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Sprout className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-display font-bold text-foreground">ঝুড়িতে কিছু নেই</h2>
            <p className="text-sm text-muted-foreground">প্রিয় বীজ বেছে নিন, আমরা যত্ন করে আপনার দরজায় পৌঁছে দেবো।</p>
          </div>
          <Button onClick={() => navigate("/")} className="rounded-full">
            <Leaf className="w-4 h-4 mr-2" /> বীজ দেখুন
          </Button>
        </div>
      </div>
    );
  }

  const productDiscount = oldTotalPrice - totalPrice;
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] pb-32">
      <SEOHead title="অর্ডার সম্পন্ন করুন — Reliable Seed" description="Reliable Seed — মাটি, ভালোবাসা ও বিশ্বাসের সঙ্গে আপনার বাগানের জন্য বাছাই করা বীজ। সারাদেশে নিরাপদ ডেলিভারি।" />

      {/* === Top Strip === */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border/60">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            aria-label="পিছনে যান"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-[15px] font-display font-bold text-foreground leading-tight">অর্ডার করতে নিচের ফর্মটি পূরণ করুন</h1>
            <p className="text-[11px] text-muted-foreground">সহজেই অর্ডার করুন, অসুবিধা হলে জানান</p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-primary bg-primary/10 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3 h-3" /> নিরাপদ
          </div>
        </div>
        {/* Step bar */}
        <div className="max-w-2xl mx-auto px-4 pb-2.5">
          <div className="flex items-center gap-1.5">
            <div className="flex-1 h-1 rounded-full bg-primary" />
            <div className="flex-1 h-1 rounded-full bg-primary" />
            <div className="flex-1 h-1 rounded-full bg-muted" />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
            ধাপ ২ / ৩ — ঠিকানা ও কনফার্মেশন
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">

        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-5">

          {/* === Section 1: Delivery details === */}
          <section className="rounded-2xl bg-card border border-border/70 overflow-hidden">
            <header className="px-4 pt-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">১</span>
                <h2 className="text-[14px] font-display font-bold text-foreground">ডেলিভারি ঠিকানা দিন</h2>
              </div>
              <span className="text-[10px] text-muted-foreground">* আবশ্যক</span>
            </header>

            <div className="px-4 pb-4 space-y-3.5">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-[11px] font-medium text-muted-foreground">নাম</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    id="name"
                    placeholder="এখানে আপনার নাম লিখুন"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    required
                    className="pl-9 h-11 bg-muted/30 border-border/70 focus:bg-card focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="phone" className="text-[11px] font-medium text-muted-foreground">মোবাইল নম্বর *</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    maxLength={11}
                    required
                    className="pl-9 h-11 bg-muted/30 border-border/70 focus:bg-card focus:border-primary tracking-wider"
                  />
                </div>
                
              </div>

              <div className="space-y-1">
                <Label htmlFor="address" className="text-[11px] font-medium text-muted-foreground">বিস্তারিত ঠিকানা *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/70" />
                  <Textarea
                    id="address"
                    placeholder="এখানে আপনার সম্পূর্ণ ঠিকানা লিখুন"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    maxLength={500}
                    rows={3}
                    required
                    className="pl-9 pt-2.5 bg-muted/30 border-border/70 focus:bg-card focus:border-primary resize-none"
                  />
                </div>
              </div>

              {/* Optional toggles */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAltPhone((v) => !v)}
                  className={`text-[12px] px-3 py-1.5 rounded-full border transition-colors ${
                    showAltPhone ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted/40 border-border/60 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {showAltPhone ? "−" : "+"} বিকল্প নম্বর
                </button>
                <button
                  type="button"
                  onClick={() => setShowNote((v) => !v)}
                  className={`text-[12px] px-3 py-1.5 rounded-full border transition-colors ${
                    showNote ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted/40 border-border/60 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {showNote ? "−" : "+"} বিশেষ নির্দেশনা
                </button>
              </div>

              {showAltPhone && (
                <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
                  <PhoneCall className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70" />
                  <Input
                    placeholder="বিকল্প নম্বর (পরিবারের কারো)"
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    maxLength={11}
                    className="pl-9 h-10 bg-muted/30 border-border/70 focus:bg-card focus:border-primary tracking-wider"
                  />
                </div>
              )}
              {showNote && (
                <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
                  <StickyNote className="absolute left-3 top-3 w-4 h-4 text-muted-foreground/70" />
                  <Textarea
                    placeholder="যেমন: দুপুরের পরে কল করবেন"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={500}
                    rows={2}
                    className="pl-9 pt-2.5 bg-muted/30 border-border/70 focus:bg-card focus:border-primary resize-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* === Section 2: Order summary === */}
          <section className="rounded-2xl bg-card border border-border/70 overflow-hidden">
            <header className="px-4 pt-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">২</span>
                <h2 className="text-[14px] font-display font-bold text-foreground">আপনার অর্ডার</h2>
              </div>
              <span className="text-[11px] text-muted-foreground">{totalItems}টি আইটেম</span>
            </header>

            <ul className="divide-y divide-border/60">
              {items.map((item) => (
                <li
                  key={item.variationId ? `${item.id}::${item.variationId}` : item.id}
                  className="px-4 py-3 flex items-center gap-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                    className="w-14 h-14 rounded-xl object-cover bg-muted flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground line-clamp-1">{item.name}</p>
                    {item.variationName && (
                      <span className="inline-block mt-0.5 text-[10px] font-medium text-secondary bg-secondary/10 px-1.5 py-0.5 rounded">
                        {item.variationName}
                      </span>
                    )}
                    <div className="flex items-baseline gap-1.5 mt-1">
                      {item.oldPrice && item.oldPrice > item.price && (
                        <span className="text-[10px] text-muted-foreground line-through">৳{item.oldPrice}</span>
                      )}
                      <span className="text-[12px] font-bold text-primary">৳{item.price}</span>
                      <span className="text-[10px] text-muted-foreground"></span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <div className="flex items-center bg-muted/60 rounded-full overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1, item.variationId)}
                        className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
                        aria-label="কমান"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-[12px] font-bold text-foreground">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1, item.variationId)}
                        className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
                        aria-label="বাড়ান"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id, item.variationId)}
                      className="text-[10px] text-muted-foreground hover:text-destructive flex items-center gap-0.5"
                    >
                      <Trash2 className="w-3 h-3" /> রিমুভ
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Bill split */}
            <div className="border-t border-dashed border-border/70 mx-4" />
            <div className="px-4 py-3.5 space-y-1.5 text-[13px]">
              {productDiscount > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>মূল মূল্য</span>
                  <span className="line-through">৳{oldTotalPrice}</span>
                </div>
              )}
              {productDiscount > 0 && (
                <div className="flex justify-between text-secondary">
                  <span>আজকের ছাড়</span>
                  <span>− ৳{productDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-foreground">
                <span>পণ্যের মোট</span>
                <span className="font-medium">৳{totalPrice}</span>
              </div>
              <div className="flex justify-between text-foreground">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-muted-foreground" /> ডেলিভারি চার্জ
                </span>
                <span className={isFreeDelivery ? "font-semibold text-secondary" : "font-medium"}>
                  {isFreeDelivery ? "ফ্রি 🎉" : `৳${deliveryCharge}`}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-secondary">
                  <span className="flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5" /> কুপন ({appliedCoupon?.code})
                  </span>
                  <span>− ৳{couponDiscount.toFixed(0)}</span>
                </div>
              )}
              {isBelowMinOrder && (
                <div className="text-[11px] text-destructive bg-destructive/10 rounded-lg px-3 py-2 mt-2 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>সর্বনিম্ন অর্ডার ৳{minOrder}। আরও ৳{minOrder - totalPrice} টাকার বীজ যোগ করুন।</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2.5 mt-1 border-t border-border/60">
                <span className="text-[14px] font-display font-bold text-foreground">টোটাল মূল্য </span>
                <span className="text-xl font-display font-bold text-primary">৳{grandTotal}</span>
              </div>
              <p className="text-[10px] text-muted-foreground text-right">ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন</p>
            </div>
          </section>

          {/* === Section 3: Trust strip === */}
          <section className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-card border border-border/60 px-2 py-3 text-center">
              <PackageCheck className="w-5 h-5 mx-auto text-primary mb-1" />
              <p className="text-[10px] font-semibold text-foreground leading-tight">যত্নশীল প্যাকেজিং</p>
            </div>
            <div className="rounded-xl bg-card border border-border/60 px-2 py-3 text-center">
              <Truck className="w-5 h-5 mx-auto text-primary mb-1" />
              <p className="text-[10px] font-semibold text-foreground leading-tight">সারাদেশে ডেলিভারি</p>
            </div>
            <div className="rounded-xl bg-card border border-border/60 px-2 py-3 text-center">
              <ShieldCheck className="w-5 h-5 mx-auto text-primary mb-1" />
              <p className="text-[10px] font-semibold text-foreground leading-tight">গুণমানের নিশ্চয়তা</p>
            </div>
          </section>

          <p className="text-[11px] text-center text-muted-foreground px-4 leading-relaxed">
            অনুগ্রহ করে সঠিক মোবাইল নম্বর দিয়েছেন কিনা একবার চেক করুন।
          </p>
        </form>
      </div>

      {/* === Sticky bottom action === */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/70">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-shrink-0">
            <p className="text-[10px] text-muted-foreground leading-none mb-0.5">মোট</p>
            <p className="text-lg font-display font-bold text-foreground leading-none">৳{grandTotal}</p>
          </div>
          <Button
            type="submit"
            form="checkout-form"
            disabled={loading || isBelowMinOrder}
            className="flex-1 h-12 rounded-xl text-[14px] font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 disabled:opacity-60"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin mr-2" /> অপেক্ষা করুন...</>
            ) : (
              <><Check className="w-4 h-4 mr-1.5" /> অর্ডার কনফার্ম করুন</>
            )}
          </Button>
        </div>
      </div>


      {/* Cooldown Popup Dialog */}
      <Dialog open={cooldownDialogOpen} onOpenChange={setCooldownDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              অর্ডার সম্পন্ন হয়নি
            </DialogTitle>
            <DialogDescription className="text-foreground/80 pt-2 space-y-3">
              <p>আপনি অলরেডি একটি অর্ডার করেছেন। নতুন অর্ডার করতে বা পরিবর্তন করতে কাস্টমার সাপোর্টে যোগাযোগ করুন।</p>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 pt-2">
            <a
              href="tel:01315466596"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              📞 কল করুন — 01315466596
            </a>
            <button
              type="button"
              onClick={() => {
                setCooldownDialogOpen(false);
                navigate("/help");
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-muted/80 transition-opacity"
            >
              💬 সাহায্য নিন
            </button>
          </div>
          {cooldownSaving && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
              <Loader2 className="w-3 h-3 animate-spin" /> সংরক্ষণ হচ্ছে...
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
