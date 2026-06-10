import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import { Loader2 } from "lucide-react";
import SEOHead from "@/components/SEOHead";

export default function Categories() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ["public-categories"],
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("position").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <SideCart />

      <SEOHead
        title="বীজের ক্যাটাগরি — ফুল, ফল, সবজি বীজ"
        description="Reliable Seed এর সকল বীজ ক্যাটাগরি দেখুন — ফুলের বীজ, সবজি বীজ, ফলের বীজ, হাইব্রিড বীজ ও আরও অনেক কিছু। আপনার পছন্দের ক্যাটাগরি বেছে নিন।"
      />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-muted-foreground mb-3">ক্যাটাগরি অনুযায়ী পণ্য দেখুন</p>
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : !categories?.length ? (
            <p className="text-center py-16 text-muted-foreground">কোনো ক্যাটাগরি পাওয়া যায়নি</p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${encodeURIComponent(cat.name)}`}
                  className="group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                        <span className="text-3xl">{cat.name.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 md:p-5">
                    <h3 className="font-display font-bold text-base md:text-lg text-foreground">{cat.display_name || cat.name}</h3>
                    {cat.description && (
                      <p className="text-xs md:text-sm text-muted-foreground font-body mt-1 line-clamp-2">{cat.description}</p>
                    )}
                    <span className="inline-block mt-3 text-xs md:text-sm font-display font-semibold text-secondary group-hover:underline">
                      পণ্য দেখুন →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
