import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Slide {
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  gradient: string;
}

const fallbackSlides: Slide[] = [
  {
    title: "সেরা মানের সবজি বীজ",
    subtitle: "১০০% অরিজিনাল ও উচ্চ ফলনশীল বীজ — সারাদেশে দ্রুত ডেলিভারি",
    cta: "এখনই কিনুন",
    href: "/shop/vegetable-seeds",
    image: "https://images.unsplash.com/photo-1592419044706-39796d40f98c?w=1200&q=80&auto=format&fit=crop",
    gradient: "from-emerald-600/90 to-green-500/70",
  },
];

export default function HeroSlider() {
  const { data: slides = fallbackSlides } = useQuery({
    queryKey: ["hero-slides"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hero_slides")
        .select("title, subtitle, cta, href, image, gradient")
        .eq("is_active", true)
        .order("position", { ascending: true });
      if (error) throw error;
      return (data && data.length ? data : fallbackSlides) as Slide[];
    },
  });

  const [index, setIndex] = useState(0);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(next, 4500);
    return () => clearInterval(t);
  }, [next, slides.length]);

  useEffect(() => { if (index >= slides.length) setIndex(0); }, [slides.length, index]);

  if (!slides.length) return null;

  return (
    <section className="relative w-full overflow-hidden bg-muted">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 pt-2">
        <div className="relative h-[200px] sm:h-[320px] md:h-[400px] rounded-2xl overflow-hidden shadow-md">
          {slides.map((s, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                i === index ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              <img
                src={s.image}
                alt={s.title}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
                loading={i === 0 ? "eager" : "lazy"}
              />
              <div className={`absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
              <div className="relative z-10 h-full flex flex-col justify-center px-5 sm:px-10 max-w-xl">
                <h2 className="text-white text-xl sm:text-3xl md:text-4xl font-bold leading-tight drop-shadow-md animate-fade-in">
                  {s.title}
                </h2>
                <p className="text-white/90 text-xs sm:text-base mt-2 sm:mt-3 line-clamp-3 drop-shadow">
                  {s.subtitle}
                </p>
                {s.cta && (
                  <Link
                    to={s.href || "/"}
                    className="mt-3 sm:mt-5 inline-flex w-fit items-center gap-1 bg-white text-primary font-semibold text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full shadow hover:scale-105 transition-transform"
                  >
                    {s.cta}
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}

          {slides.length > 1 && (
            <>
              <button
                onClick={prev}
                aria-label="Previous slide"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm transition"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={next}
                aria-label="Next slide"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm transition"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index ? "w-6 bg-white" : "w-1.5 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
