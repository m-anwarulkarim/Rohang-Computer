import { useState, useCallback, useEffect } from "react";
import { Loader2 } from "lucide-react";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import CategoryTabs from "@/components/CategoryTabs";
import ProductsSection from "@/components/ProductsSection";
import CategoriesShowcase from "@/components/CategoriesShowcase";
import ProductCard from "@/components/ProductCard";
import FeaturesSection from "@/components/FeaturesSection";
import ServicesPreview from "@/components/ServicesPreview";

import HeroSlider from "@/components/HeroSlider";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";
import { useParams, useNavigate } from "react-router-dom";
import { usePageViewTracker } from "@/hooks/useAnalyticsTracker";
import SEOHead from "@/components/SEOHead";

const PAGE_SIZE = 10;

export default function Index() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const [search] = useState("");
  usePageViewTracker();
  const [activeCategory, setActiveCategory] = useState("সকল");

  const { data: categoriesList } = useQuery({
    queryKey: ["public-categories"],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("position").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!categoriesList) return;
    if (categorySlug) {
      const match = categoriesList.find(
        (c) => c.name.toLowerCase().replace(/\s+/g, "-") === categorySlug.toLowerCase()
      );
      setActiveCategory(match ? match.name : "সকল");
    } else {
      setActiveCategory("সকল");
    }
  }, [categorySlug, categoriesList]);

  const handleCategoryChange = useCallback((cat: string) => {
    if (cat === "সকল") {
      navigate(`/`, { replace: true });
    } else {
      const slug = cat.toLowerCase().replace(/\s+/g, "-");
      navigate(`/shop/${slug}`, { replace: true });
    }
    setActiveCategory(cat);
  }, [navigate]);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["shop-products", search, activeCategory],
    staleTime: 3 * 60 * 1000,
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from("products_public")
        .select("*")
        .order("position", { ascending: true })
        .order("created_at", { ascending: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);
      if (search) query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
      if (activeCategory && activeCategory !== "সকল") {
        query = query.eq("category", activeCategory);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => (lastPage.length < PAGE_SIZE ? undefined : allPages.length * PAGE_SIZE),
  });

  const products = data?.pages.flat() || [];
  const loadMore = useCallback(() => { fetchNextPage(); }, [fetchNextPage]);
  const sentinelRef = useInfiniteScroll(loadMore, !!hasNextPage, isFetchingNextPage);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title={`${categoriesList?.find(c => c.name === activeCategory)?.display_name || activeCategory} কিনুন`}
        description={`${categoriesList?.find(c => c.name === activeCategory)?.display_name || activeCategory} ক্যাটাগরির সেরা বীজ সংগ্রহ করুন Reliable Seed থেকে। সারাদেশে দ্রুত ডেলিভারি।`}
      />
      <Navbar />
      <SideCart />
      {activeCategory === "সকল" && <HeroSlider />}
      
      {activeCategory === "সকল" && <CategoriesShowcase />}
      {activeCategory === "সকল" && <ProductsSection />}
      {activeCategory !== "সকল" && (
        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">পণ্য লোড হচ্ছে...</p>
              </div>
            ) : !products.length ? (
              <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg mb-1">কোনো পণ্য পাওয়া যায়নি</p>
                <p className="text-sm">অন্য ক্যাটাগরি বেছে নিন</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 py-4">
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
      )}
      <ServicesPreview />
      <FeaturesSection />

      <Footer />
    </div>
  );
}
