import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import ProductCard from "@/components/ProductCard";
import SEOHead from "@/components/SEOHead";
import CategoryTabs from "@/components/CategoryTabs";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { usePageViewTracker } from "@/hooks/useAnalyticsTracker";

const PAGE_SIZE = 12;

export default function AllProducts() {
  usePageViewTracker();
  const [activeCategory, setActiveCategory] = useState("সকল");

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["all-products", activeCategory],
    staleTime: 3 * 60 * 1000,
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from("products_public")
        .select("*")
        .order("position", { ascending: true })
        .order("created_at", { ascending: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);
      if (activeCategory && activeCategory !== "সকল") {
        query = query.eq("category", activeCategory);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < PAGE_SIZE ? undefined : allPages.length * PAGE_SIZE,
  });

  const products = data?.pages.flat() || [];
  const loadMore = useCallback(() => { fetchNextPage(); }, [fetchNextPage]);
  const sentinelRef = useInfiniteScroll(loadMore, !!hasNextPage, isFetchingNextPage);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title="সকল পণ্য"
        description="আমাদের সকল বীজের সংগ্রহ দেখুন।"
      />
      <Navbar />
      <SideCart />
      <CategoryTabs activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-4">
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/5 px-4 py-3 mb-3">
            <h1 className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              {activeCategory === "সকল" ? "সকল পণ্য" : activeCategory}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {activeCategory === "সকল" ? "আমাদের সকল পণ্যের সংগ্রহ" : `${activeCategory} ক্যাটাগরির পণ্য`}
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">পণ্য লোড হচ্ছে...</p>
            </div>
          ) : !products.length ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg">কোনো পণ্য পাওয়া যায়নি</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div ref={sentinelRef} className="flex justify-center py-6">
                {isFetchingNextPage && <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
