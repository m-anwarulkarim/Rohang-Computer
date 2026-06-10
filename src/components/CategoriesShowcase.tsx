import { Loader2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const toSlug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

const CategoriesShowcase = () => {
  const { data: categories, isLoading } = useQuery({
    queryKey: ["showcase-categories"],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("position")
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-5 md:py-7">
      <div className="section-container">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/60 dark:from-emerald-950/40 dark:via-green-950/30 dark:to-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/40 p-3 sm:p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-base sm:text-xl font-bold text-foreground leading-tight">
              ক্যাটাগরি অনুযায়ী{" "}
              <span className="text-emerald-600 dark:text-emerald-400">পণ্য দেখুন</span>
            </h2>
            <Link
              to="/categories"
              className="flex items-center gap-1 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              সব দেখুন
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/${toSlug(cat.name)}`}
                className="group relative aspect-square rounded-2xl overflow-hidden shadow-sm hover:shadow-xl ring-1 ring-emerald-200/60 hover:ring-emerald-400 transition-all hover:-translate-y-0.5"
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.display_name || cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-5xl font-bold text-emerald-600/40">
                    {cat.name.charAt(0)}
                  </div>
                )}
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                {/* Label */}
                <div className="absolute inset-x-0 bottom-0 p-2.5 flex items-end justify-between gap-1">
                  <h3 className="text-[12.5px] sm:text-sm font-bold text-white leading-tight line-clamp-2 drop-shadow">
                    {cat.display_name || cat.name}
                  </h3>
                  <span className="shrink-0 w-6 h-6 rounded-full bg-white/95 flex items-center justify-center text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoriesShowcase;
