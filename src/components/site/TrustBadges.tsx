import { Award, Clock, ShieldCheck, Sparkles, Truck, Wallet } from "lucide-react";
import { useUi } from "@/components/site/UiContext";

const badges = [
  { icon: ShieldCheck, en: { label: "100% Quality", sub: "Premium material" }, bn: { label: "১০০% মান", sub: "প্রিমিয়াম ম্যাটেরিয়াল" } },
  { icon: Clock, en: { label: "Quick Turnaround", sub: "Fast delivery" }, bn: { label: "দ্রুত ডেলিভারি", sub: "তাড়াতাড়ি পৌঁছানো" } },
  { icon: Wallet, en: { label: "Best Price", sub: "No hidden charges" }, bn: { label: "সেরা দাম", sub: "লুকানো চার্জ নেই" } },
  { icon: Truck, en: { label: "Home Delivery", sub: "All Cox's Bazar" }, bn: { label: "হোম ডেলিভারি", sub: "পুরো কক্সবাজার" } },
  { icon: Award, en: { label: "5★ Rated", sub: "By 500+ clients" }, bn: { label: "৫★ রেটেড", sub: "৫০০+ ক্লায়েন্ট" } },
  { icon: Sparkles, en: { label: "Custom Design", sub: "Free consultation" }, bn: { label: "কাস্টম ডিজাইন", sub: "ফ্রি পরামর্শ" } },
];

export default function TrustBadges() {
  const { lang } = useUi();
  return (
    <section className="bg-card border-y border-border py-6">
      <div className="container-page">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
          {badges.map((b) => {
            const Icon = b.icon;
            const t = lang === "bn" ? b.bn : b.en;
            return (
              <div key={t.label} className="flex flex-col items-center text-center gap-1.5 group">
                <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <div className="text-[11px] md:text-sm font-bold leading-tight">{t.label}</div>
                <div className="hidden md:block text-[11px] text-muted-foreground -mt-1">{t.sub}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
