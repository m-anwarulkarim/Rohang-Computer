// 🔒 DO_NOT_MODIFY_START — Facebook Pixel & Meta CAPI tracking (full file locked)
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

// Prevent duplicate script injection across re-renders
let pixelInitialized = false;
let gtmInitialized = false;

export default function TrackingScripts() {
  const [pixelId, setPixelId] = useState<string | null>(null);
  const [gtmId, setGtmId] = useState<string | null>(null);
  const location = useLocation();
  const prevPathRef = useRef<string>("");
  const isAdmin = location.pathname.startsWith("/admin");

  // Fetch tracking IDs once
  useEffect(() => {
    if (isAdmin) return;
    supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["meta_pixel_id", "gtm_id"])
      .then(({ data }) => {
        data?.forEach((r) => {
          if (r.key === "meta_pixel_id" && r.value) setPixelId(r.value);
          if (r.key === "gtm_id" && r.value) setGtmId(r.value);
        });
      });
  }, [isAdmin]);

  // Meta Pixel — inject ONCE
  useEffect(() => {
    if (!pixelId || pixelInitialized || isAdmin) return;
    pixelInitialized = true;

    const script = document.createElement("script");
    script.id = "meta-pixel-script";
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(script);

    const noscript = document.createElement("noscript");
    noscript.id = "meta-pixel-noscript";
    noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1"/>`;
    document.head.appendChild(noscript);
  }, [pixelId]);

  // Track PageView on route change (deduplicated)
  useEffect(() => {
    if (!pixelId || !pixelInitialized || isAdmin) return;
    // Skip initial render (already tracked above)
    if (prevPathRef.current === "") {
      prevPathRef.current = location.pathname;
      return;
    }
    // Only fire if path actually changed
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      const w = window as any;
      if (w.fbq) {
        w.fbq('track', 'PageView');
      }
    }
  }, [location.pathname, pixelId]);

  // GTM — inject ONCE
  useEffect(() => {
    if (!gtmId || gtmInitialized || isAdmin) return;
    gtmInitialized = true;

    const script = document.createElement("script");
    script.id = "gtm-script";
    script.innerHTML = `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${gtmId}');
    `;
    document.head.appendChild(script);
  }, [gtmId]);

  return null;
}

/**
 * Helper: Fire a Meta Pixel Purchase event with deduplication.
 * Call this from OrderConfirmed page ONCE.
 * 
 * Usage:
 *   import { trackPurchase } from "@/components/TrackingScripts";
 *   trackPurchase(orderId, totalAmount, "BDT");
 */
export function trackPurchase(orderId: string, value: number, currency = "BDT", phone?: string, customerName?: string) {
  const eventId = `purchase_${orderId}`;
  
  // 1. Browser-side Pixel (if available)
  const w = window as any;
  if (w.fbq) {
    w.fbq('track', 'Purchase', {
      value,
      currency,
      content_type: 'product',
    }, { eventID: eventId });
  }

  // 2. Server-side Conversions API (deduplicated by same event_id)
  const userData: Record<string, string> = {};
  if (phone) userData.ph = phone;
  if (customerName) userData.fn = customerName;

  supabase.functions.invoke("meta-capi", {
    body: {
      event_name: "Purchase",
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: { value, currency, content_type: "product" },
      user_data: userData,
    },
  }).catch((err) => console.warn("CAPI Purchase event failed:", err));
}

/**
 * Helper: Fire AddToCart event with deduplication + server-side CAPI.
 */
export function trackAddToCart(productId: string, value: number, currency = "BDT") {
  const eventId = `atc_${productId}_${Date.now()}`;

  // 1. Browser-side Pixel
  const w = window as any;
  if (w.fbq) {
    w.fbq('track', 'AddToCart', {
      value,
      currency,
      content_ids: [productId],
      content_type: 'product',
    }, { eventID: eventId });
  }

  // 2. Server-side CAPI
  supabase.functions.invoke("meta-capi", {
    body: {
      event_name: "AddToCart",
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: { value, currency, content_ids: [productId], content_type: "product" },
    },
  }).catch((err) => console.warn("CAPI AddToCart event failed:", err));
}

/**
 * Helper: Fire InitiateCheckout event with deduplication + server-side CAPI.
 * Call once when customer lands on the checkout page.
 */
export function trackInitiateCheckout(value: number, numItems: number, currency = "BDT") {
  const eventId = `ic_${Date.now()}`;

  // 1. Browser-side Pixel
  const w = window as any;
  if (w.fbq) {
    w.fbq('track', 'InitiateCheckout', {
      value,
      currency,
      num_items: numItems,
      content_type: 'product',
    }, { eventID: eventId });
  }

  // 2. Server-side CAPI
  supabase.functions.invoke("meta-capi", {
    body: {
      event_name: "InitiateCheckout",
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: { value, currency, num_items: numItems, content_type: "product" },
    },
  }).catch((err) => console.warn("CAPI InitiateCheckout event failed:", err));
}
// 🔒 DO_NOT_MODIFY_END
