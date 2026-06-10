import { Loader2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import ProductCard from "@/components/ProductCard";

const ProductsSection = () => {
  const limit = 8;

  const { data: products, isLoading } = useQuery({
    queryKey: ["popular-products", limit],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data: sold } = await supabase
        .from("order_items")
        .select("product_id, quantity, orders!inner(status, is_deleted)")
        .eq("orders.status", "delivered")
        .eq("orders.is_deleted", false);

      const counts = new Map<string, number>();
      (sold || []).forEach((r: any) => {
        if (!r.product_id) return;
        counts.set(r.product_id, (counts.get(r.product_id) || 0) + (r.quantity || 0));
      });

      const topIds = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([id]) => id);

      if (topIds.length === 0) {
        const { data } = await supabase
          .from("products_public")
          .select("*")
          .order("position", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(limit);
        return data || [];
      }

      const { data: prods } = await supabase
        .from("products_public")
        .select("*")
        .in("id", topIds);

      const ordered = topIds
        .map((id) => (prods || []).find((p: any) => p.id === id))
        .filter(Boolean);

      if (ordered.length < limit) {
        const { data: extra } = await supabase
          .from("products_public")
          .select("*")
          .not("id", "in", `(${topIds.join(",")})`)
          .order("position", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(limit - ordered.length);
        return [...ordered, ...(extra || [])];
      }
      return ordered;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!products || products.length === 0) return null;

  return (
    <section className="py-5 md:py-7">
      <div className="section-container">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/60 dark:from-emerald-950/40 dark:via-green-950/30 dark:to-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/40 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-base sm:text-xl font-bold text-foreground leading-tight">
              জনপ্রিয় পণ্যসমূহ
            </h2>
            <Link
              to="/products"
              className="flex items-center gap-1 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              সকল পণ্য দেখুন
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
