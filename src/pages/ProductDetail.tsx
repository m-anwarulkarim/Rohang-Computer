import { useState, useEffect, useRef, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/contexts/CartContext";
import { getCustomerSession, setCustomerSession } from "@/components/CustomerLogin";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import { toast } from "sonner";
import { Loader2, ShoppingCart, ChevronRight, ChevronLeft, icons, Check, User, Phone, MapPin, StickyNote, PhoneCall, Minus, Plus, Trash2, AlertTriangle, Ticket, Calculator, Star, MessageCircle, Home as HomeIcon, Zap, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getUserPrice, getUserType, getUserTypeLabel } from "@/hooks/useUserType";
import { getDeliveryCharge, getMinOrderAmount } from "@/lib/delivery";
import { upsertVisitorProfileFromOrder } from "@/lib/visitorTracking";
import { trackInitiateCheckout } from "@/components/TrackingScripts";
import { trackEvent } from "@/hooks/useAnalyticsTracker";
import SEOHead from "@/components/SEOHead";
import { useProductViewTracker } from "@/hooks/useAnalyticsTracker";
import ProductComments from "@/components/ProductComments";


const VISITOR_ID_KEY = "visitor-id";
const VISITOR_FINGERPRINT_KEY = "visitor-fingerprint";
const DELIVERY_INFO_KEY = "checkout-delivery-info";
const ORDER_COOLDOWN_KEY = "last-order-timestamp";
const ORDER_COOLDOWN_HOURS = 48;

const tagColorMap: Record<string, { bg: string; text: string }> = {
  gray: { bg: "bg-gray-100", text: "text-gray-600" },
  red: { bg: "bg-red-100", text: "text-red-600" },
  orange: { bg: "bg-orange-100", text: "text-orange-600" },
  yellow: { bg: "bg-yellow-100", text: "text-yellow-700" },
  green: { bg: "bg-green-100", text: "text-green-600" },
  blue: { bg: "bg-blue-100", text: "text-blue-600" },
  purple: { bg: "bg-purple-100", text: "text-purple-600" },
  pink: { bg: "bg-pink-100", text: "text-pink-600" },
  amber: { bg: "bg-amber-100", text: "text-amber-600" },
  emerald: { bg: "bg-emerald-100", text: "text-emerald-600" },
};

function LucideIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = (icons as any)[name];
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
}

function loadDeliveryInfo() {
  try {
    const stored = localStorage.getItem(DELIVERY_INFO_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch { return {}; }
}

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, items, updateQuantity, removeItem, clearCart } = useCart();
  const session = getCustomerSession();
  const [selectedImage, setSelectedImage] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [activeSlide, setActiveSlide] = useState(0);
  const onSlideSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveSlide(emblaApi.selectedScrollSnap());
  }, [emblaApi]);
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSlideSelect);
    return () => { emblaApi.off('select', onSlideSelect); };
  }, [emblaApi, onSlideSelect]);
  // Auto-play: slide every 3.5s
  useEffect(() => {
    if (!emblaApi) return;
    const interval = setInterval(() => emblaApi.scrollNext(), 3500);
    return () => clearInterval(interval);
  }, [emblaApi]);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const isUuid = slug && /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(slug);
      if (isUuid) {
        const { data, error } = await supabase.from("products_public").select("*").eq("id", slug!).single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase.from("products_public").select("*").eq("slug", slug!).single();
      if (error) throw error;
      return data;
    },
  });

  useProductViewTracker(product);

  const [activeTab, setActiveTab] = useState<"description" | "policy" | "reviews">("description");
  const SUPPORT_PHONE = "01315466596";

  // Category info for breadcrumb (category is stored as text name/slug)
  const categoryName: string | null = (product as any)?.category || null;
  const { data: categoryInfo } = useQuery({
    queryKey: ["product-category", categoryName],
    enabled: !!categoryName,
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("name, display_name, slug").or(`slug.eq.${categoryName},name.eq.${categoryName}`).maybeSingle();
      return data;
    },
  });

  // Related products
  const { data: relatedProducts = [] } = useQuery({
    queryKey: ["related-products", product?.id, categoryName],
    enabled: !!product?.id,
    queryFn: async () => {
      let q = supabase.from("products_public").select("id, name, slug, product_image, regular_price, offer_price").neq("id", product!.id!).limit(8);
      if (categoryName) q = q.eq("category", categoryName);
      const { data } = await q;
      return (data as any[]) || [];
    },
  });

  // Reviews count
  const { data: reviewsCount = 0 } = useQuery({
    queryKey: ["reviews-count", product?.id],
    enabled: !!product?.id,
    queryFn: async () => {
      const { count } = await (supabase.from("product_comments" as any).select("*", { count: "exact", head: true }) as any).eq("product_id", product!.id!);
      return count || 0;
    },
  });




  // Variations
  interface VariationItem { id: string; name: string; selling_price: number; offer_price: number | null; image: string | null; note: string | null; }
  const [variations, setVariations] = useState<VariationItem[]>([]);
  const [selectedVariation, setSelectedVariation] = useState<VariationItem | null>(null);

  useEffect(() => {
    if (product?.id) {
      supabase.from("product_variations").select("id, name, selling_price, offer_price, image, note").eq("product_id", product.id).order("position")
        .then(({ data }) => {
          setVariations((data as any) || []);
          setSelectedVariation(null);
        });
    }
  }, [product?.id]);

  const userType = getUserType();

  // --- Inline checkout state ---
  const saved = loadDeliveryInfo();
  const [name, setName] = useState(saved.name || "");
  const [phone, setPhone] = useState(saved.phone || "");
  const [address, setAddress] = useState(saved.address || "");
  const [showAltPhone, setShowAltPhone] = useState(!!saved.altPhone);
  const [altPhone, setAltPhone] = useState(saved.altPhone || "");
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [manualQty, setManualQty] = useState(1);
  const [loading, setLoading] = useState(false);

  const [visitorProfileId, setVisitorProfileId] = useState<string | null>(null);
  const [cooldownDialogOpen, setCooldownDialogOpen] = useState(false);
  const [cooldownSaving, setCooldownSaving] = useState(false);
  const submitRef = useRef(false);
  const [calcPhase, setCalcPhase] = useState<'idle' | 'calculating' | 'done'>('idle');
  

  // Auto-fill from profile
  useEffect(() => {
    if (!session?.profile_id) return;
    supabase.from("visitor_profiles")
      .select("name, phone, address, alt_phone")
      .eq("id", session.profile_id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        if (data.name) setName(data.name);
        if (data.phone) setPhone(data.phone);
        if (data.address) setAddress(data.address);
        if (data.alt_phone) { setAltPhone(data.alt_phone); setShowAltPhone(true); }
      });
  }, []);

  useEffect(() => {
    const profileId = session?.profile_id;
    const visitorId = localStorage.getItem(VISITOR_ID_KEY);
    if (profileId) { setVisitorProfileId(profileId); }
    else if (visitorId) {
      supabase.from("visitor_profiles_safe").select("id").eq("visitor_id", visitorId).maybeSingle()
        .then(({ data }) => { if (data) setVisitorProfileId(data.id); });
    }
  }, [session?.profile_id]);

  useEffect(() => {
    localStorage.setItem(DELIVERY_INFO_KEY, JSON.stringify({
      name, phone, address, altPhone: showAltPhone ? altPhone : "",
    }));
  }, [name, phone, address, altPhone, showAltPhone]);

  // Calculation animation effect for price savings
  useEffect(() => {
    if (!product) return;
    const { price: p, oldPrice: op } = getUserPrice(product, userType);
    if (!op || op <= p) return;
    setCalcPhase('calculating');
    const timer = setTimeout(() => setCalcPhase('done'), 3000);
    return () => clearTimeout(timer);
  }, [product, userType]);

  const isValidPhone = (p: string) => /^01\d{9}$/.test(p);

  const getOrderCooldownRemaining = () => {
    try {
      const lastOrderTime = localStorage.getItem(ORDER_COOLDOWN_KEY);
      if (!lastOrderTime) return 0;
      const elapsed = Date.now() - parseInt(lastOrderTime, 10);
      return Math.max(0, ORDER_COOLDOWN_HOURS * 3600000 - elapsed);
    } catch { return 0; }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <SideCart />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <SideCart />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">পণ্যটি পাওয়া যায়নি</p>
        </div>
      </div>
    );
  }

  const { price: basePrice, oldPrice: baseOldPrice } = getUserPrice(product, userType);
  const price = selectedVariation
    ? (selectedVariation.offer_price ?? selectedVariation.selling_price)
    : basePrice;
  const oldPrice = selectedVariation
    ? (selectedVariation.offer_price ? selectedVariation.selling_price : null)
    : baseOldPrice;
  
  const gallery = product.image_gallery || [];
  const rawImages = [product.product_image, ...gallery].filter(Boolean) as string[];
  const allImages = rawImages.length <= 1 && product.product_image
    ? [product.product_image, product.product_image, product.product_image]
    : rawImages;
  const cartKey = selectedVariation ? `${product.id}::${selectedVariation.id}` : product.id;
  const cartItem = items.find((i) => {
    const key = i.variationId ? `${i.id}::${i.variationId}` : i.id;
    return key === cartKey;
  });

  const qty = cartItem?.quantity || 0;
  

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const productUrl = `${origin}/product/${product.slug || product.id}`;
  const productJsonLd = {
    "@context": "https://schema.org", "@type": "Product",
    name: product.name, description: product.short_description || product.full_description || "",
    image: product.product_image || undefined, sku: product.sku, url: productUrl,
    brand: { "@type": "Brand", name: "Reliable Seed" },
    offers: { "@type": "Offer", price, priceCurrency: "BDT", availability: "https://schema.org/InStock", url: productUrl },
  };

  const handleAddToCart = () => {
    addItem({
      id: product.id!, name: product.name!, price, oldPrice,
      image: product.product_image || "/placeholder.svg",
      shortDescription: product.short_description,
      variationId: selectedVariation?.id || null,
      variationName: selectedVariation?.name || null,
    });
    toast.success("কার্টে যোগ হয়েছে");
  };

  // Inline order: add this product to cart then place order
  const deliveryCharge = getDeliveryCharge(price * (qty || 1), userType);
  const orderQty = Math.max(qty || manualQty, 1);
  const subtotal = price * orderQty;
  const grandTotal = subtotal + getDeliveryCharge(subtotal, userType);
  const isFreeDelivery = getDeliveryCharge(subtotal, userType) === 0;


  const saveIncompleteOrder = async (reason: string) => {
    const currentVisitorId = localStorage.getItem(VISITOR_ID_KEY) || null;
    try {
      let query = supabase.from("incomplete_orders").select("id, attempt_count");
      if (currentVisitorId) { query = query.or(`phone.eq.${phone.trim()},visitor_id.eq.${currentVisitorId}`); }
      else { query = query.eq("phone", phone.trim()); }
      const { data: existing } = await query.limit(1).maybeSingle();
      if (existing) {
        await supabase.from("incomplete_orders").update({ attempt_count: existing.attempt_count + 1, reason, updated_at: new Date().toISOString() }).eq("id", existing.id);
      } else {
        await supabase.from("incomplete_orders").insert({ customer_name: name.trim() || null, phone: phone.trim() || "unknown", address: address.trim() || null, visitor_id: currentVisitorId, reason });
      }
    } catch {}
  };

  const handleDirectOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitRef.current) return;
    submitRef.current = true;

    const cooldownRemaining = getOrderCooldownRemaining();
    if (cooldownRemaining > 0) {
      setCooldownDialogOpen(true);
      setCooldownSaving(true);
      await saveIncompleteOrder("৪৮ ঘণ্টার মধ্যে পুনরায় অর্ডার চেষ্টা");
      setCooldownSaving(false);
      submitRef.current = false;
      return;
    }

    if (!name.trim()) { toast.error("নাম লিখুন"); submitRef.current = false; return; }
    if (!isValidPhone(phone)) { toast.error("সঠিক ১১ ডিজিট ফোন নম্বর দিন (01...)"); submitRef.current = false; return; }
    if (!address.trim()) { toast.error("ডেলিভারি ঠিকানা লিখুন"); submitRef.current = false; return; }
    if (showAltPhone && altPhone && !isValidPhone(altPhone)) { toast.error("বিকল্প নম্বরটি সঠিক নয়"); submitRef.current = false; return; }

    // Ensure product is in cart
    if (qty === 0) handleAddToCart();
    const finalQty = Math.max(qty || manualQty, 1);

    const finalSubtotal = price * finalQty;
    const finalDelivery = getDeliveryCharge(finalSubtotal, userType);
    const finalGrand = finalSubtotal + finalDelivery;

    setLoading(true);
    try {
      const currentVisitorId = localStorage.getItem(VISITOR_ID_KEY) || null;
      let validProfileId = session?.profile_id || visitorProfileId || null;
      if (validProfileId) {
        const { data: profileCheck } = await supabase.from("visitor_profiles_safe").select("id").eq("id", validProfileId).maybeSingle();
        if (!profileCheck) validProfileId = null;
      }
      let validVisitorId = currentVisitorId;
      if (validVisitorId) {
        const { data: visitorCheck } = await supabase.from("visitors").select("id").eq("id", validVisitorId).maybeSingle();
        if (!visitorCheck) { localStorage.removeItem(VISITOR_ID_KEY); localStorage.removeItem(VISITOR_FINGERPRINT_KEY); validVisitorId = null; }
      }

      const { data: orderRows, error: orderErr } = await supabase.rpc("place_order", {
        p_customer_name: name.trim(), p_phone: phone.trim(), p_address: address.trim(),
        p_alt_phone: showAltPhone && altPhone.trim() ? altPhone.trim() : null,
        p_note: showNote && note.trim() ? note.trim() : null,
        p_total_amount: finalGrand, p_discount: 0, p_delivery_charge: finalDelivery,
        p_visitor_profile_id: validProfileId, p_visitor_id: validVisitorId,
        p_traffic_source: sessionStorage.getItem("traffic-source") || "direct",
      });
      if (orderErr || !orderRows?.length) throw orderErr || new Error("Order creation failed");
      const order = orderRows[0];

      const itemName = selectedVariation ? selectedVariation.name : product.name!;
      await supabase.from("order_items").insert([{
        order_id: order.id, product_id: product.id!, product_name: itemName,
        product_image: product.product_image || null, quantity: finalQty, unit_price: price,
      }]);

      const profileResult = await upsertVisitorProfileFromOrder({ name, phone, address, altPhone: showAltPhone ? altPhone : null }).catch(() => null);
      if (profileResult && !session?.profile_id && !visitorProfileId) {
        await supabase.functions.invoke("customer-auth", { body: { action: "link_order_profile", order_id: order.id, profile_id: profileResult.id } }).catch(() => null);
      }
      if (profileResult && !session?.profile_id) {
        setCustomerSession({ phone: profileResult.phone, profile_id: profileResult.id, name: profileResult.name, phone_verified: false });
      }

      sessionStorage.setItem("last-order-details", JSON.stringify({
        orderId: order.order_id, customerName: name.trim(), phone: phone.trim(), address: address.trim(),
        items: [{ name: product.name, image: product.product_image, quantity: finalQty, price, oldPrice: oldPrice || null }],
        subtotal: finalSubtotal, oldTotal: (oldPrice || price) * finalQty, deliveryCharge: finalDelivery, grandTotal: finalGrand,
      }));

      localStorage.setItem(ORDER_COOLDOWN_KEY, Date.now().toString());
      supabase.functions.invoke("order-status-notify", { body: { order_id: order.id, new_status: "pending" } }).catch(console.error);
      // ❌ Removed auto fraud-check (quota saving). Run on-demand from admin only.
      
      // Remove this product from cart since order is placed directly
      removeItem(product.id!, selectedVariation?.id);
      trackEvent("order_placed", { metadata: { orderId: order.order_id } as any });
      navigate(`/order-confirmed/${order.order_id}`);
    } catch (err: any) {
      await saveIncompleteOrder(`অর্ডার ব্যর্থ: ${err.message}`);
      toast.error(`অর্ডার ব্যর্থ: ${err.message}`);
    } finally {
      setLoading(false);
      submitRef.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title={product.name || "পণ্য"}
        description={product.short_description || `${product.name} — মূল্য ৳${price}`}
        image={product.product_image}
        type="product"
        jsonLd={[productJsonLd]}
      />
      <div className="bg-primary text-primary-foreground text-center text-xs sm:text-sm py-2 font-medium tracking-wide">
        সারা দেশে হোম ডেলিভারি <span className="font-bold">ফ্রি</span>
      </div>
      <SideCart />

      <main className="flex-1 bg-muted/30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-5">

          {/* Order CTA (replaces breadcrumb) */}
          <div className="mb-3">
            <button
              type="button"
              onClick={() => document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="w-full h-10 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-black font-bold text-sm shadow-sm transition-colors"
            >
              অর্ডার করুন
            </button>
          </div>


          {/* Top card: Image + Info */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {/* Left: Images */}
              <div className="p-3 sm:p-5 bg-muted/20 md:border-r border-border">
                <div className="relative group">
                  <div className="overflow-hidden rounded-xl border border-border bg-white" ref={emblaRef}>
                    <div className="flex">
                      {allImages.map((img, i) => (
                        <div key={i} className="flex-[0_0_100%] min-w-0 aspect-square bg-white">
                          <img
                            src={img || "/placeholder.svg"}
                            alt={product.name || ""}
                            className="w-full h-full object-contain"
                            loading={i === 0 ? "eager" : "lazy"}
                            onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  {allImages.length > 1 && (
                    <>
                      <button onClick={() => emblaApi?.scrollPrev()} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-border shadow-sm flex items-center justify-center hover:bg-white">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button onClick={() => emblaApi?.scrollNext()} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-border shadow-sm flex items-center justify-center hover:bg-white">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="flex justify-center gap-1.5 mt-2">
                        {allImages.map((_, i) => (
                          <button key={i} onClick={() => emblaApi?.scrollTo(i)} className={`h-1.5 rounded-full transition-all ${activeSlide === i ? 'w-6 bg-primary' : 'w-1.5 bg-border'}`} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Info */}
              <div className="p-4 sm:p-5 space-y-3">
                <h1 className="text-lg sm:text-xl font-bold text-foreground leading-snug">{product.name}</h1>

                {/* Price */}
                <div className="flex items-baseline flex-wrap gap-x-2 gap-y-1">
                  <span className="text-2xl sm:text-3xl font-bold text-primary">৳{price}</span>
                  {oldPrice && oldPrice > price && (
                    <>
                      <span className="text-sm text-muted-foreground line-through">৳{oldPrice}</span>
                      <span className="text-[11px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                        {Math.round(((oldPrice - price) / oldPrice) * 100)}% ছাড়
                      </span>
                    </>
                  )}
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 pb-2 border-b border-dashed border-border">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3.5 h-3.5 text-muted-foreground/40 fill-muted-foreground/20" />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">0.0/5</span>
                </div>


                {/* Product info rows */}
                <div className="space-y-1 text-xs">
                  {categoryName && (
                    <div className="flex"><span className="w-24 text-muted-foreground">ক্যাটাগরি:</span><span className="font-semibold text-foreground">{(categoryInfo as any)?.display_name || (categoryInfo as any)?.name || categoryName}</span></div>
                  )}
                  {product.in_stock !== false && (
                    <div className="flex"><span className="w-24 text-muted-foreground">স্টক:</span><span className="font-semibold text-secondary">✓ স্টকে আছে</span></div>
                  )}
                  <div className="flex"><span className="w-24 text-muted-foreground">ডেলিভারি:</span><span className="font-semibold text-foreground">সারা দেশে ফ্রি</span></div>
                </div>

                {/* Variations (compact) */}
                {variations.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">ভ্যারিয়েন্ট:</p>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => setSelectedVariation(null)} className={`text-xs px-2.5 py-1 rounded-md border transition-all ${!selectedVariation ? "border-primary bg-primary/10 text-primary font-bold" : "border-border hover:border-primary/50"}`}>
                        {product.name}
                      </button>
                      {variations.map((v) => (
                        <button key={v.id} type="button" onClick={() => setSelectedVariation(v)} className={`text-xs px-2.5 py-1 rounded-md border transition-all ${selectedVariation?.id === v.id ? "border-primary bg-primary/10 text-primary font-bold" : "border-border hover:border-primary/50"}`}>
                          {v.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-muted-foreground">পরিমাণ:</span>
                  <div className="flex items-stretch border border-border rounded-md overflow-hidden">
                    <button type="button" onClick={() => {
                      const next = Math.max(1, orderQty - 1);
                      if (qty > 0 && cartItem) updateQuantity(cartItem.id, next, cartItem.variationId);
                      else setManualQty(next);
                    }} className="w-8 h-8 flex items-center justify-center hover:bg-muted" disabled={orderQty <= 1}>
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 flex items-center justify-center text-sm font-bold border-x border-border">{orderQty}</span>
                    <button type="button" onClick={() => {
                      const next = orderQty + 1;
                      if (qty > 0 && cartItem) updateQuantity(cartItem.id, next, cartItem.variationId);
                      else setManualQty(next);
                    }} className="w-8 h-8 flex items-center justify-center hover:bg-muted">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Action buttons removed — order via form below */}
              </div>
            </div>
          </div>

          {/* About this product */}
          <div id="product-tabs" className="relative bg-gradient-to-br from-primary/5 via-card to-card rounded-2xl border border-border shadow-sm overflow-hidden mb-4 scroll-mt-4">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/60 to-primary/30" />
            <div className="px-4 sm:px-5 pt-5 pb-3 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/20">
                <Info className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight">এই প্রোডাক্ট সম্পর্কে</h2>
                <p className="text-[11px] text-muted-foreground">বিস্তারিত তথ্য নিচে দেওয়া হলো</p>
              </div>
            </div>
            <div className="px-4 sm:px-5 pb-5">
              <div className="space-y-2.5">
                {product.short_description && (
                  <div className="rounded-xl bg-primary/5 border-l-4 border-primary px-3.5 py-2.5">
                    <p className="text-sm text-foreground leading-relaxed font-medium">{product.short_description}</p>
                  </div>
                )}
                {product.full_description ? (
                  <div className="space-y-2 pt-1">
                    {product.full_description.split('\n').filter((p: string) => p.trim()).map((para: string, idx: number) => (
                      <p key={idx} className="text-[13px] text-foreground/80 leading-relaxed">{para}</p>
                    ))}
                  </div>
                ) : !product.short_description ? (
                  <p className="text-sm text-muted-foreground italic">কোনো বিবরণ পাওয়া যায়নি।</p>
                ) : null}
              </div>
            </div>
          </div>


          {/* Inline Order Form (Landing-page style) */}
          <form id="order-form" onSubmit={handleDirectOrder} className="bg-card rounded-2xl border border-border shadow-sm p-4 sm:p-5 space-y-3 scroll-mt-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <ShoppingCart className="w-4 h-4 text-primary" />
              <h2 className="text-base sm:text-lg font-bold text-foreground">অর্ডার করতে নিচের ফর্মটি পূরণ করুন</h2>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="of-name" className="text-xs font-semibold flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> আপনার নাম *</Label>
              <Input id="of-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="পূর্ণ নাম লিখুন" className="h-10" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="of-phone" className="text-xs font-semibold flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> মোবাইল নম্বর *</Label>
              <Input id="of-phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="01XXXXXXXXX" inputMode="numeric" className="h-10" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="of-address" className="text-xs font-semibold flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> ডেলিভারি ঠিকানা *</Label>
              <Textarea id="of-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="গ্রাম/বাসা, রোড, থানা, জেলা" rows={2} required />
            </div>

            {!showAltPhone ? (
              <button type="button" onClick={() => setShowAltPhone(true)} className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> বিকল্প মোবাইল নম্বর যোগ করুন
              </button>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="of-alt" className="text-xs font-semibold flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5" /> বিকল্প নম্বর</Label>
                <Input id="of-alt" value={altPhone} onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="01XXXXXXXXX" inputMode="numeric" className="h-10" />
              </div>
            )}

            {!showNote ? (
              <button type="button" onClick={() => setShowNote(true)} className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> অর্ডার নোট যোগ করুন
              </button>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="of-note" className="text-xs font-semibold flex items-center gap-1.5"><StickyNote className="w-3.5 h-3.5" /> নোট</Label>
                <Textarea id="of-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="বিশেষ কোনো নির্দেশনা থাকলে লিখুন" rows={2} />
              </div>
            )}

            {/* Summary */}
            <div className="rounded-xl bg-muted/40 border border-border p-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">পণ্য ({orderQty}x)</span><span className="font-semibold">৳{subtotal}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">ডেলিভারি চার্জ</span><span className="font-semibold">{isFreeDelivery ? 'ফ্রি' : `৳${getDeliveryCharge(subtotal, userType)}`}</span></div>
              <div className="flex justify-between pt-1.5 border-t border-border"><span className="font-bold">সর্বমোট</span><span className="font-bold text-primary text-base">৳{grandTotal}</span></div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-12 text-base font-bold bg-yellow-400 hover:bg-yellow-500 text-yellow-950">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Zap className="w-5 h-5 mr-1.5 fill-yellow-950" /> অর্ডার কনফার্ম করুন</>}
            </Button>
            <p className="text-[11px] text-center text-muted-foreground">ক্যাশ অন ডেলিভারি · সারাদেশে ডেলিভারি</p>
          </form>
        </div>
      </main>



      <Footer />

      {/* Cooldown Dialog */}
      <Dialog open={cooldownDialogOpen} onOpenChange={setCooldownDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> অর্ডার সম্পন্ন হয়নি
            </DialogTitle>
            <DialogDescription className="text-foreground/80 pt-2">
              আপনি অলরেডি একটি অর্ডার করেছেন। নতুন অর্ডার করতে কাস্টমার সাপোর্টে যোগাযোগ করুন।
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 pt-2">
            <a href="tel:01315466596" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold">
              📞 কল করুন — 01315466596
            </a>
            <button type="button" onClick={() => { setCooldownDialogOpen(false); navigate("/help"); }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium">
              💬 সাহায্য নিন
            </button>
          </div>
          {cooldownSaving && <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1"><Loader2 className="w-3 h-3 animate-spin" /> সংরক্ষণ হচ্ছে...</p>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
