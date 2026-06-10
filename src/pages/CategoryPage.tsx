import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import ProductCard from "@/components/ProductCard";
import { Loader2, ChevronRight } from "lucide-react";
import SEOHead from "@/components/SEOHead";

export default function CategoryPage() {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name || "");
  const [showFullDesc, setShowFullDesc] = useState(false);

  const { data: category } = useQuery({
    queryKey: ["category", decodedName],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").eq("name", decodedName).single();
      if (error) throw error;
      return data;
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["category-products", decodedName],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products_public")
        .select("*")
        .eq("category", decodedName)
        .order("position", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title={`${category?.display_name || decodedName} — বীজ ও পণ্য কিনুন`}
        description={category?.description || `${decodedName} ক্যাটাগরির সেরা বীজ ও পণ্য সংগ্রহ করুন Reliable Seed থেকে। সারাদেশে দ্রুত ডেলিভারি।`}
        image={category?.image}
      />
      <Navbar />
      <SideCart />

      {/* Cover Photo Hero */}
      <div className="relative w-full h-48 md:h-64 lg:h-72 overflow-hidden bg-muted">
        {category?.image ? (
          <>
            <img
              src={category.image}
              alt={decodedName}
              className="w-full h-full object-cover scale-105"
            />
            <div className="absolute inset-0 backdrop-blur-[1px]" />
            <div className="absolute bottom-0 left-0 right-0 h-2/3 backdrop-blur-sm" />
          </>
        ) : (
          <div className="w-full h-full bg-primary/10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/60 to-white/30" />
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 max-w-7xl mx-auto">
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
            <Link to="/" className="hover:text-foreground transition-colors">হোম</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/categories" className="hover:text-foreground transition-colors">ক্যাটাগরি</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">{decodedName}</span>
          </nav>
          <h1 className="text-2xl md:text-4xl font-display font-bold text-foreground">{decodedName}</h1>
          {category?.description && (
            <div className="mt-2 max-w-2xl">
              <p className={`text-sm text-foreground/80 ${showFullDesc ? "" : "line-clamp-2"}`}>
                {category.description}
              </p>
              {category.description.length > 120 && (
                <button
                  onClick={() => setShowFullDesc(!showFullDesc)}
                  className="text-xs text-primary font-bold mt-1 hover:underline"
                >
                  {showFullDesc ? "সংক্ষেপে দেখুন" : "আরো পড়ুন"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : !products?.length ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>এই ক্যাটাগরিতে কোনো পণ্য পাওয়া যায়নি</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 md:gap-2.5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="flex justify-center mt-10 mb-4">
            <Link
              to="/categories"
              className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-display font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              সকল ক্যাটাগরি দেখুন
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
