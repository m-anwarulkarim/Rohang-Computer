import { Link } from "react-router-dom";
import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { gallery } from "@/data/rcContent";
import { galleryImages } from "@/data/rcImages";
import { useUi } from "@/components/site/UiContext";

export default function GalleryPreview() {
  const { lang } = useUi();
  const bn = lang === "bn";
  const autoplay = useRef(Autoplay({ delay: 3500, stopOnInteraction: false, stopOnMouseEnter: true }));

  return (
    <section className="py-14 md:py-20 bg-muted/30">
      <div className="container-page">
        <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
          <div>
            <div className="text-sm font-semibold text-primary mb-1">{bn ? "আমাদের কাজ" : "Our Work"}</div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">{bn ? "গ্যালারি" : "Gallery"}</h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-soft hover:shadow-elevated hover:opacity-90 transition-all"
          >
            {bn ? "সব দেখুন" : "View All"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Carousel opts={{ align: "start", loop: true }} plugins={[autoplay.current]} className="relative">
          <CarouselContent className="-ml-4">
            {gallery.map((g) => {
              const img = galleryImages[g.category];
              const title = bn ? g.titleBn : g.title;
              return (
                <CarouselItem key={g.id} className="pl-4 basis-2/3 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                  <Link to="/gallery" className="group block">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-card border border-border shadow-card hover:shadow-elevated transition-all">
                      {img ? (
                        <img
                          src={img}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-6xl bg-muted">{g.emoji}</div>
                      )}
                    </div>
                    <div className="mt-3 text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {title}
                    </div>
                  </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex -left-4" />
          <CarouselNext className="hidden md:flex -right-4" />
        </Carousel>
      </div>
    </section>
  );
}
