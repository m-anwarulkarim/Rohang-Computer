import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { X, Plus, Minus, Trash2, Sparkles, Truck, ArrowRight, Tag } from "lucide-react";
import { FULL_DELIVERY_CHARGE } from "@/lib/delivery";
import { useLanguage } from "@/contexts/LanguageContext";

const MIN_ORDER_AMOUNT = 250;

export default function SideCart() {
  const navigate = useNavigate();
  const { items, isOpen, closeCart, updateQuantity, removeItem, totalItems, totalPrice } = useCart();
  const { t } = useLanguage();

  const oldTotalPrice = items.reduce(
    (sum, i) => sum + (i.oldPrice || i.price) * i.quantity,
    0
  );
  const savings = Math.max(0, oldTotalPrice - totalPrice);
  const deliveryCharge = FULL_DELIVERY_CHARGE;
  const grandTotal = totalPrice + deliveryCharge;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] backdrop-blur-md bg-emerald-950/50 transition-all duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeCart}
      />

      {/* Side Cart Panel */}
      <div
        className={`fixed top-0 right-0 z-[70] h-full w-[90%] max-w-md flex flex-col transition-transform duration-300 ease-out bg-gradient-to-b from-[#f7faf7] via-white to-[#f0f7f1] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ boxShadow: "-20px 0 60px -20px rgba(0,0,0,0.25)" }}
      >
        {/* Header — dark premium */}
        <div className="relative px-5 pt-5 pb-6 bg-gradient-to-br from-[#1b3a1f] via-[#23502a] to-[#0f2a13] text-white overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-emerald-400/15 blur-2xl" />
          <div className="absolute -bottom-12 -left-8 w-36 h-36 rounded-full bg-lime-300/10 blur-2xl" />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-200/80 font-semibold">
                {t("আপনার ব্যাগ", "Your Bag")}
              </p>
              <h2 className="font-display text-2xl font-bold mt-0.5 flex items-center gap-2">
                {t("শপিং কার্ট", "Shopping Cart")}
                {totalItems > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[26px] h-[26px] px-2 rounded-full bg-white text-emerald-900 text-xs font-extrabold shadow-md">
                    {totalItems}
                  </span>
                )}
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors ring-1 ring-white/20"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Savings ticker */}
          {savings > 0 && (
            <div className="relative mt-4 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-sm ring-1 ring-emerald-300/30">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-xs font-medium text-emerald-50">
                {t(`আপনি সাশ্রয় করছেন `, `You're saving `)}
                <span className="font-bold text-yellow-200">৳{savings}</span>
                {t(` এই অর্ডারে`, ` on this order`)}
              </span>
            </div>
          )}
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="w-24 h-24 rounded-full bg-emerald-50 flex items-center justify-center mb-4 ring-8 ring-emerald-50/50">
                <Tag className="w-10 h-10 text-emerald-600/60" strokeWidth={1.5} />
              </div>
              <p className="text-base font-display font-bold text-emerald-900">{t("কার্ট এখনো খালি", "Your bag is empty")}</p>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                {t("পছন্দের বীজ যোগ করে শুরু করুন।", "Start adding seeds you love.")}
              </p>
              <button
                onClick={closeCart}
                className="mt-5 px-5 py-2.5 rounded-full bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
              >
                {t("পণ্য দেখুন", "Browse Products")}
              </button>
            </div>
          ) : (
            items.map((item) => {
              const itemSavings = item.oldPrice ? (item.oldPrice - item.price) * item.quantity : 0;
              return (
                <div
                  key={item.variationId ? `${item.id}::${item.variationId}` : item.id}
                  className="group relative flex gap-3 p-2.5 bg-white rounded-2xl border border-emerald-100/70 hover:border-emerald-300 transition-all shadow-[0_2px_8px_-4px_rgba(16,80,30,0.08)] hover:shadow-[0_8px_24px_-8px_rgba(16,80,30,0.18)]"
                >
                  {/* Thumb */}
                  <div className="relative w-20 h-20 flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full rounded-xl object-cover ring-1 ring-emerald-100"
                      onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                    />
                    {item.quantity > 1 && (
                      <span className="absolute -top-1.5 -left-1.5 flex items-center justify-center w-6 h-6 rounded-full bg-emerald-900 text-white text-[11px] font-bold ring-2 ring-white shadow">
                        ×{item.quantity}
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[13.5px] font-display font-bold text-emerald-950 leading-snug line-clamp-1">
                          {item.name}
                        </h3>
                        {item.variationName && (
                          <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {item.variationName}
                          </span>
                        )}
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span className="text-[15px] font-extrabold text-emerald-700 tabular-nums">৳{item.price}</span>
                          {item.oldPrice && item.oldPrice > item.price && (
                            <span className="text-[11px] text-gray-400 line-through tabular-nums">৳{item.oldPrice}</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.id, item.variationId)}
                        className="p-1.5 -mt-0.5 -mr-0.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-1.5">
                      {itemSavings > 0 ? (
                        <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md">
                          ৳{itemSavings} {t("ছাড়", "off")}
                        </span>
                      ) : <span />}

                      {/* Quantity stepper - pill style */}
                      <div className="inline-flex items-center bg-emerald-50 rounded-full p-0.5 ring-1 ring-emerald-200">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.variationId)}
                          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white text-emerald-800 transition-colors"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-emerald-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.variationId)}
                          className="w-7 h-7 flex items-center justify-center rounded-full bg-emerald-900 hover:bg-emerald-800 text-white transition-colors"
                          aria-label="Increase"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer summary */}
        {items.length > 0 && (
          <div className="border-t border-emerald-100 bg-white/90 backdrop-blur-md px-5 pt-4 pb-5">
            {/* Delivery hint */}
            <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl bg-emerald-50/70 ring-1 ring-emerald-100">
              <Truck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span className="text-[11.5px] text-emerald-900 font-medium">
                {t("সারা দেশে হোম ডেলিভারি ফ্রি", "Nationwide home delivery free")}
              </span>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">{t("সাবটোটাল", "Subtotal")}</span>
                <div className="flex items-center gap-1.5">
                  {oldTotalPrice > totalPrice && (
                    <span className="text-gray-400 line-through text-[11px] tabular-nums">৳{oldTotalPrice}</span>
                  )}
                  <span className="font-bold text-emerald-950 tabular-nums">৳{totalPrice}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">{t("ডেলিভারি চার্জ", "Delivery")}</span>
                <span className="font-semibold text-emerald-950 tabular-nums">৳{deliveryCharge}</span>
              </div>
              {savings > 0 && (
                <div className="flex items-center justify-between text-amber-700">
                  <span className="font-medium">{t("আপনার সাশ্রয়", "You save")}</span>
                  <span className="font-bold tabular-nums">−৳{savings}</span>
                </div>
              )}
            </div>

            {/* Grand Total */}
            <div className="mt-3 pt-3 border-t border-dashed border-emerald-200 flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">{t("সর্বমোট প্রদেয়", "Total payable")}</p>
                <p className="text-3xl font-display font-extrabold text-emerald-900 leading-tight tabular-nums">৳{grandTotal}</p>
              </div>
              <span className="text-[11px] text-gray-500 mb-1">
                {totalItems} {t("টি পণ্য", "items")}
              </span>
            </div>

            {/* CTA */}
            <button
              onClick={() => {
                if (totalPrice < MIN_ORDER_AMOUNT) {
                  toast.error(
                    t(
                      `সর্বনিম্ন ২৫০ টাকার অর্ডার করুন। আরও ৳${MIN_ORDER_AMOUNT - totalPrice} যোগ করুন।`,
                      `Minimum order is ৳${MIN_ORDER_AMOUNT}. Add ৳${MIN_ORDER_AMOUNT - totalPrice} more to checkout.`
                    )
                  );
                  return;
                }
                closeCart();
                navigate("/checkout");
              }}
              disabled={items.length === 0}
              className="group/cta mt-4 w-full relative h-14 rounded-2xl overflow-hidden bg-gradient-to-r from-emerald-700 via-emerald-800 to-emerald-900 text-white font-bold text-base shadow-[0_10px_28px_-10px_rgba(16,80,30,0.6)] hover:shadow-[0_14px_36px_-10px_rgba(16,80,30,0.75)] active:scale-[0.99] transition-all disabled:opacity-60"
            >
              <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
              <span className="absolute inset-0 -translate-x-full group-hover/cta:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700" />
              <span className="relative flex items-center justify-center gap-2">
                <span>{t("চেকআউট করুন", "Proceed to Checkout")}</span>
                <ArrowRight className="w-5 h-5 group-hover/cta:translate-x-1 transition-transform" />
              </span>
            </button>

            {totalPrice > 0 && totalPrice < MIN_ORDER_AMOUNT && (
              <p className="text-center text-[11px] text-rose-600 font-semibold mt-2">
                {t(
                  `সর্বনিম্ন অর্ডার ৳${MIN_ORDER_AMOUNT} — আরও ৳${MIN_ORDER_AMOUNT - totalPrice} যোগ করুন`,
                  `Minimum order ৳${MIN_ORDER_AMOUNT} — add ৳${MIN_ORDER_AMOUNT - totalPrice} more`
                )}
              </p>
            )}

            <p className="text-center text-[10.5px] text-gray-400 mt-2.5">
              🔒 {t("নিরাপদ অর্ডার • ক্যাশ অন ডেলিভারি", "Secure checkout • Cash on delivery")}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
