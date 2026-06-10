import { useState } from "react";
import { ShoppingCart, Star, Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getUserPrice, getUserType } from "@/hooks/useUserType";
import { useLanguage } from "@/contexts/LanguageContext";
import ProductDetailPopup from "@/components/ProductDetailPopup";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug?: string | null;
    product_image: string | null;
    regular_price: number;
    offer_price: number | null;
    short_description: string | null;
    tag?: string | null;
    paikari_maximum?: number | null;
    nursery_price?: number | null;
    in_stock?: boolean | null;
    cash_back?: number | null;
  };
  reviewStats?: { avg: number; count: number } | null;
  hideOrderButton?: boolean;
}

export default function ProductCard({ product, reviewStats: propReviewStats, hideOrderButton = false }: ProductCardProps) {
  const { addItem, items, updateQuantity, removeItem } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const userType = getUserType();
  const { price, oldPrice } = getUserPrice(product, userType);

  const reviewStats = propReviewStats;

  const [showDetailPopup, setShowDetailPopup] = useState(false);

  const isUnavailableForUser = false;
  const cartItem = items.find((i) => i.id === product.id);
  const qty = cartItem?.quantity || 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price,
      oldPrice,
      image: product.product_image || "/placeholder.svg",
      shortDescription: product.short_description,
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product.id, qty + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (qty <= 1) {
      removeItem(product.id);
    } else {
      updateQuantity(product.id, qty - 1);
    }
  };

  return (
    <>
      <Link
        to={`/product/${product.slug || product.id}`}
        className="group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-200 flex flex-col h-full"
      >
        <div className="relative aspect-square overflow-hidden">
          <img
            src={product.product_image || "/placeholder.svg"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
            loading="lazy"
          />
          {/* Discount badge moved next to price below */}
          {reviewStats && reviewStats.count >= 10 && (
            <div className="absolute bottom-1.5 left-1.5 flex items-center gap-0.5 bg-background/80 backdrop-blur-sm rounded-full px-1.5 py-0.5">
              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              <span className="text-[10px] font-bold text-foreground">{reviewStats.avg.toFixed(1)}</span>
              <span className="text-[9px] text-muted-foreground">({reviewStats.count})</span>
            </div>
          )}
        </div>
        <div className="p-2.5 flex flex-col flex-1">
          <h3 className="font-display font-semibold text-sm text-foreground mb-0.5">{product.name}</h3>
          {product.short_description && (
            <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2">{product.short_description}</p>
          )}
          {isUnavailableForUser ? (
            <p className="text-[11px] text-muted-foreground italic text-center py-1 mt-auto">{t("পণ্যটি হয়তো আপনার জন্য উপযুক্ত নয়", "This product may not be suitable for you")}</p>
          ) : (
            <div className="mt-auto">
              <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                <span className="font-display font-bold text-sm text-primary whitespace-nowrap">৳{price}</span>
                {oldPrice && <span className="text-[10px] text-muted-foreground line-through whitespace-nowrap">৳{oldPrice}</span>}
                {oldPrice && oldPrice > price && (
                  <span className="bg-destructive text-destructive-foreground text-[9px] font-bold px-1 py-0.5 rounded-md whitespace-nowrap">
                    -{Math.round(((oldPrice - price) / oldPrice) * 100)}%
                  </span>
                )}
              </div>

              {qty > 0 ? (
                <div className="relative flex items-stretch w-full h-9 rounded-lg overflow-hidden bg-gradient-to-br from-emerald-500 via-green-600 to-emerald-700 shadow-[0_6px_20px_-6px_hsl(142_70%_35%/0.6)] ring-1 ring-emerald-400/40 animate-in fade-in slide-in-from-bottom-1 duration-200">
                  <button
                    onClick={handleDecrement}
                    aria-label="Decrease quantity"
                    className="w-9 flex items-center justify-center text-white/95 hover:bg-black/15 active:bg-black/25 transition-colors text-xl font-light leading-none border-r border-white/20"
                  >
                    −
                  </button>
                  <div className="flex-1 flex items-center justify-center text-white text-sm font-bold tabular-nums">
                    {qty}
                  </div>
                  <button
                    onClick={handleIncrement}
                    aria-label="Increase quantity"
                    className="w-9 flex items-center justify-center text-white/95 hover:bg-black/15 active:bg-black/25 transition-colors text-lg font-light leading-none border-l border-white/20"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="relative flex items-center justify-center gap-2 w-full h-10 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 text-white font-semibold text-[13px] shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-200"
                >
                  <ShoppingCart className="w-4 h-4" strokeWidth={2.5} />
                  <span>{t("কার্টে যোগ করুন", "Add to Cart")}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </Link>

      <ProductDetailPopup
        product={product}
        open={showDetailPopup}
        onOpenChange={setShowDetailPopup}
      />
    </>
  );
}
