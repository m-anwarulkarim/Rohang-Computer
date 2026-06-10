import { Link } from "react-router-dom";
import { ArrowRight, Sprout, Droplets, Leaf, Bug, ShieldCheck, Package } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import SEOHead from "@/components/SEOHead";
import { services } from "@/data/services";

const iconMap: Record<string, any> = {
  sprout: Sprout,
  droplets: Droplets,
  leaf: Leaf,
  bug: Bug,
  shield: ShieldCheck,
  package: Package,
};

export default function Services() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title="কৃষি সেবা — Shikder Seeds"
        description="ফসল চাষ, যত্ন ও ব্যবস্থাপনা সংক্রান্ত আমাদের সকল সেবা ও পরামর্শ।"
      />
      <Navbar />
      <SideCart />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/5 px-4 py-4 mb-5">
            <span className="inline-block text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full mb-1.5">
              কৃষি সেবা
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
              আমাদের সেবাসমূহ
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              ফসলের সঠিক যত্ন, ব্যবস্থাপনা ও কৃষি পরামর্শ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s) => {
              const Icon = iconMap[s.icon] || Sprout;
              return (
                <div
                  key={s.slug}
                  className="group bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-all p-4 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-foreground leading-tight mb-1.5">
                    {s.title}
                  </h2>
                  <p className="text-xs text-muted-foreground line-clamp-3 flex-1">
                    {s.summary}
                  </p>
                  <Link
                    to={`/services/${s.slug}`}
                    className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-primary hover:underline self-start"
                  >
                    পড়ুন
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
