import ServiceCard from "@/components/site/ServiceCard";
import { categories, categoryBn, services } from "@/data/rcContent";
import { useUi } from "@/components/site/UiContext";

export default function ServicesPage() {
  const { lang } = useUi();
  const bn = lang === "bn";
  return (
    <div>
      <section className="bg-gradient-paper border-b border-border">
        <div className="container-page py-12 md:py-16 text-center max-w-3xl">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "আমাদের সেবা" : "Our Services"}</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-3">{bn ? "সব প্রিন্টিং সেবা" : "All Printing Services"}</h1>
          <p className="text-muted-foreground">{bn ? "বিয়ের কার্ড থেকে টি-শার্ট — এক ছাদের নিচে সব প্রিন্টিং সমাধান।" : "From wedding cards to T-shirts — full printing solutions under one roof."}</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-page space-y-12">
          {categories.map((cat) => {
            const items = services.filter((s) => s.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat}>
                <h2 className="font-display text-2xl md:text-3xl font-extrabold mb-5">{bn ? categoryBn[cat] : cat}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((s) => <ServiceCard key={s.slug} service={s} />)}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
