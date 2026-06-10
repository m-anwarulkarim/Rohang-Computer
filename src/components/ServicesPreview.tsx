import { Link } from "react-router-dom";
import { ArrowRight, Sprout, Droplets, Leaf, Bug, ShieldCheck, Package } from "lucide-react";
import { services } from "@/data/services";

const iconMap: Record<string, any> = {
  sprout: Sprout,
  droplets: Droplets,
  leaf: Leaf,
  bug: Bug,
  shield: ShieldCheck,
  package: Package,
};

export default function ServicesPreview() {
  const items = services.slice(0, 4);
  return (
    <section className="py-6 md:py-8">
      <div className="section-container">
        <div className="flex items-end justify-between mb-4">
          <div>
            <span className="inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-0.5 rounded-full mb-1">
              কৃষি সেবা
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              আমাদের সেবাসমূহ
            </h2>
          </div>
          <Link
            to="/services"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            সব সার্ভিস দেখুন
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {items.map((s) => {
            const Icon = iconMap[s.icon] || Sprout;
            return (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                className="group bg-card rounded-xl border border-border hover:border-emerald-400 hover:shadow-md transition-all p-3 flex flex-col items-start gap-2"
              >
                <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <h3 className="text-[12.5px] font-bold text-foreground leading-tight line-clamp-2">
                  {s.title}
                </h3>
              </Link>
            );
          })}
        </div>

        <div className="mt-4 flex justify-center sm:hidden">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-full hover:bg-emerald-100"
          >
            সব সার্ভিস দেখুন
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
