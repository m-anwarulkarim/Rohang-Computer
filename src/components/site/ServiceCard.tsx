import { Link } from "react-router-dom";
import { ArrowRight, Tag } from "lucide-react";
import { categoryBn, type Service } from "@/data/rcContent";
import { serviceImages } from "@/data/rcImages";
import { useUi } from "@/components/site/UiContext";

export default function ServiceCard({ service }: { service: Service }) {
  const { lang } = useUi();
  const bn = lang === "bn";
  const img = serviceImages[service.slug];
  const name = bn ? service.nameBn : service.name;
  const desc = bn ? service.shortDescBn : service.shortDesc;
  const cat = bn ? categoryBn[service.category] : service.category;
  return (
    <div className="group relative flex flex-col rounded-2xl border border-border bg-card shadow-card hover:shadow-elevated hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      <Link to={`/services/${service.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        {img ? (
          <img src={img} alt={name} loading="lazy" width={768} height={576} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-5xl">{service.emoji}</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {service.priceFrom !== undefined && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur px-2.5 py-1 text-[11px] font-extrabold text-foreground shadow-soft">
            <Tag className="h-3 w-3 text-primary" />
            {bn ? `৳${service.priceFrom} থেকে` : `From ৳${service.priceFrom}`}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-foreground px-3 py-1.5 text-xs font-bold shadow-elevated">
            {bn ? "বিস্তারিত দেখুন" : "View Details"} <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <div className="text-[11px] uppercase tracking-wide font-semibold text-secondary-foreground bg-secondary inline-block self-start px-2 py-0.5 rounded mb-2">
          {cat}
        </div>
        <h3 className="font-display text-lg font-bold mb-1.5 group-hover:text-primary transition-colors">{name}</h3>
        <p className="text-sm text-muted-foreground flex-1 line-clamp-2">{desc}</p>
        <div className="mt-4 flex items-center gap-3">
          <Link to={`/services/${service.slug}`} className="text-sm font-semibold text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            {bn ? "বিস্তারিত" : "View Details"} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to={`/order?service=${encodeURIComponent(service.name)}`} className="ml-auto text-sm font-semibold rounded-md bg-primary text-primary-foreground px-3 py-1.5 hover:opacity-90">
            {bn ? "অর্ডার" : "Order Now"}
          </Link>
        </div>
      </div>
    </div>
  );
}
