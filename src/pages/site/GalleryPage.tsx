import { useMemo, useState } from "react";
import { gallery, galleryCategories, galleryCategoryBn } from "@/data/rcContent";
import { galleryImages } from "@/data/rcImages";
import { useUi } from "@/components/site/UiContext";

export default function GalleryPage() {
  const { lang } = useUi();
  const bn = lang === "bn";
  const [active, setActive] = useState<string>("All");
  const items = useMemo(
    () => (active === "All" ? gallery : gallery.filter((g) => g.category === active)),
    [active]
  );

  return (
    <div>
      <section className="bg-gradient-paper border-b border-border">
        <div className="container-page py-12 md:py-16 text-center max-w-3xl">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "গ্যালারি" : "Gallery"}</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-3">{bn ? "আমাদের পূর্বের কাজ" : "Our Previous Work"}</h1>
          <p className="text-muted-foreground">{bn ? "আমাদের কিছু পূর্ববর্তী প্রিন্টিং কাজ দেখুন।" : "Have a look at some of our past printing projects."}</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container-page">
          <div className="flex flex-wrap gap-2 mb-8">
            {galleryCategories.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  active === c
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground/80 border-border hover:border-primary hover:text-primary"
                }`}
              >
                {bn ? (galleryCategoryBn[c] ?? c) : c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((g) => {
              const img = galleryImages[g.category];
              const title = bn ? g.titleBn : g.title;
              const cat = bn ? g.categoryBn : g.category;
              return (
                <div key={g.id} className="rounded-xl bg-card border border-border shadow-card overflow-hidden group">
                  <div className="aspect-square overflow-hidden bg-muted">
                    {img ? (
                      <img src={img} alt={title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-6xl">{g.emoji}</div>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="text-xs text-primary font-semibold">{cat}</div>
                    <div className="text-sm font-display font-bold line-clamp-1">{title}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {!items.length && (
            <div className="text-center text-muted-foreground py-12">{bn ? "এই ক্যাটাগরিতে এখনো কোনো আইটেম নেই।" : "No items in this category yet."}</div>
          )}
        </div>
      </section>
    </div>
  );
}
