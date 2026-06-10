import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoryBn, services, settings } from "@/data/rcContent";
import { serviceImages } from "@/data/rcImages";
import { useUi } from "@/components/site/UiContext";

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { lang } = useUi();
  const bn = lang === "bn";
  const service = services.find((s) => s.slug === slug);
  if (!service) return <Navigate to="/services" replace />;

  const related = services.filter((s) => s.category === service.category && s.slug !== service.slug).slice(0, 3);
  const name = bn ? service.nameBn : service.name;
  const desc = bn ? service.longDescBn : service.longDesc;
  const cat = bn ? categoryBn[service.category] : service.category;
  const opts = bn ? service.optionsBn : service.options;

  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <Link to="/services" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> {bn ? "সেবায় ফিরে যান" : "Back to services"}
        </Link>

        <div className="grid md:grid-cols-2 gap-10 items-start">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-elevated ring-1 ring-border">
            {serviceImages[service.slug] ? (
              <img src={serviceImages[service.slug]} alt={name} width={768} height={576} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-hero text-white flex items-center justify-center text-9xl">{service.emoji}</div>
            )}
          </div>

          <div>
            <div className="text-xs font-semibold text-primary mb-2">{cat}</div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-3">{name}</h1>
            <p className="text-muted-foreground text-base md:text-lg mb-5">{desc}</p>

            {opts?.length ? (
              <div className="mb-6">
                <div className="font-display text-sm font-bold mb-2">{bn ? "যেসব অপশন আছে" : "Available options"}</div>
                <ul className="space-y-2">
                  {opts.map((o) => (
                    <li key={o} className="flex items-start gap-2"><CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" /><span>{o}</span></li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to={`/order?service=${encodeURIComponent(service.name)}`}>{bn ? "অর্ডার করুন" : "Order Now"}</Link></Button>
              <Button asChild size="lg" variant="outline">
                <a href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(bn ? `আসসালামু আলাইকুম, আমি অর্ডার করতে চাই: ${service.nameBn}` : `Hi, I'd like to order: ${service.name}`)}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href={`tel:${settings.phone}`}><Phone className="h-4 w-4" /> {bn ? "কল" : "Call"}</a>
              </Button>
            </div>
          </div>
        </div>

        {related.length ? (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold mb-5">{bn ? "সম্পর্কিত সেবা" : "Related services"}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => (
                <Link key={r.slug} to={`/services/${r.slug}`} className="rounded-xl border border-border bg-card shadow-card hover:shadow-elevated transition-shadow overflow-hidden block">
                  {serviceImages[r.slug] && (
                    <div className="aspect-[4/3] overflow-hidden bg-muted">
                      <img src={serviceImages[r.slug]} alt={bn ? r.nameBn : r.name} loading="lazy" width={768} height={576} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="font-display font-bold mb-1">{bn ? r.nameBn : r.name}</div>
                    <div className="text-sm text-muted-foreground line-clamp-2">{bn ? r.shortDescBn : r.shortDesc}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
