import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Sparkles, Crown, Package, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import WaveDivider from "@/components/site/WaveDivider";
import { categoryBn, services, settings } from "@/data/rcContent";
import { useUi } from "@/components/site/UiContext";

type Pkg = {
  name: string; nameBn: string;
  tagline: string; taglineBn: string;
  price: string;
  unit?: string; unitBn?: string;
  icon: typeof Package;
  featured?: boolean;
  features: string[]; featuresBn: string[];
  cta: string; ctaBn: string;
};

const packages: Pkg[] = [
  {
    name: "Starter", nameBn: "স্টার্টার",
    tagline: "Personal & small gifts", taglineBn: "ব্যক্তিগত ও ছোট গিফট",
    price: "৳250",
    unit: "/ item", unitBn: "/ প্রতি আইটেম",
    icon: Package,
    features: [
      "Single piece order accepted",
      "Free basic design (1 revision)",
      "Standard print quality",
      "Local pickup or courier",
      "WhatsApp support",
    ],
    featuresBn: [
      "এক পিস অর্ডারও নেওয়া হয়",
      "ফ্রি বেসিক ডিজাইন (১ রিভিশন)",
      "স্ট্যান্ডার্ড প্রিন্ট কোয়ালিটি",
      "স্থানীয় পিকআপ বা কুরিয়ার",
      "WhatsApp সাপোর্ট",
    ],
    cta: "Order Starter", ctaBn: "স্টার্টার অর্ডার",
  },
  {
    name: "Event", nameBn: "ইভেন্ট",
    tagline: "Wedding · School · Madrasa", taglineBn: "বিয়ে · স্কুল · মাদ্রাসা",
    price: "৳1,500",
    unit: "starting", unitBn: "থেকে শুরু",
    icon: Sparkles,
    featured: true,
    features: [
      "Hand fan / card / ID combo",
      "Premium custom design (3 revisions)",
      "HD print on premium stock",
      "Bulk 100+ pcs discount",
      "Priority delivery",
      "Free delivery inside Cox's Bazar",
    ],
    featuresBn: [
      "হাতপাখা / কার্ড / আইডি কম্বো",
      "প্রিমিয়াম কাস্টম ডিজাইন (৩ রিভিশন)",
      "প্রিমিয়াম পেপারে এইচডি প্রিন্ট",
      "১০০+ পিসে বাল্ক ডিসকাউন্ট",
      "অগ্রাধিকার ডেলিভারি",
      "কক্সবাজারের ভেতরে ফ্রি ডেলিভারি",
    ],
    cta: "Plan My Event", ctaBn: "ইভেন্ট প্ল্যান করুন",
  },
  {
    name: "Business", nameBn: "বিজনেস",
    tagline: "Shop promotion & branding", taglineBn: "দোকান প্রোমোশন ও ব্র্যান্ডিং",
    price: "Custom",
    unit: "quote", unitBn: "কোটেশন",
    icon: Crown,
    features: [
      "Banner, leaflet, business card",
      "Brand identity design",
      "Unlimited revisions",
      "Bulk PVC ID + lanyard",
      "Dedicated account manager",
      "Monthly reprint discount",
    ],
    featuresBn: [
      "ব্যানার, লিফলেট, বিজনেস কার্ড",
      "ব্র্যান্ড আইডেন্টিটি ডিজাইন",
      "আনলিমিটেড রিভিশন",
      "বাল্ক পিভিসি আইডি + ল্যানিয়ার্ড",
      "ডেডিকেটেড অ্যাকাউন্ট ম্যানেজার",
      "মাসিক রিপ্রিন্ট ডিসকাউন্ট",
    ],
    cta: "Get a Quote", ctaBn: "কোটেশন নিন",
  },
];

export default function PricingPage() {
  const { lang } = useUi();
  const bn = lang === "bn";
  const byCategory = services.reduce<Record<string, typeof services>>((acc, s) => {
    (acc[s.category] ||= []).push(s);
    return acc;
  }, {});

  return (
    <div>
      <section className="relative bg-gradient-hero text-white">
        <div className="container-page py-12 md:py-16 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl md:text-5xl font-extrabold">
            {bn ? "মূল্য ও প্যাকেজ" : "Pricing & Packages"}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-3 text-white/85 max-w-2xl mx-auto text-sm md:text-base">
            {bn ? "স্বচ্ছ শুরুর দাম। চূড়ান্ত কোটেশন পরিমাণ, পেপার/ম্যাটেরিয়াল ও ডিজাইন জটিলতার উপর নির্ভর করে।" : "Transparent starting prices. Final quote depends on quantity, paper/material and design complexity."}
          </motion.p>
        </div>
        <WaveDivider fill="hsl(var(--background))" />
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((p, i) => {
            const Icon = p.icon;
            const name = bn ? p.nameBn : p.name;
            const tagline = bn ? p.taglineBn : p.tagline;
            const unit = bn ? p.unitBn : p.unit;
            const feats = bn ? p.featuresBn : p.features;
            const cta = bn ? p.ctaBn : p.cta;
            return (
              <motion.div key={p.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Card className={`relative h-full overflow-hidden transition-all hover:shadow-xl ${p.featured ? "border-primary border-2 shadow-lg md:scale-105" : "hover:-translate-y-1"}`}>
                  {p.featured && (
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-lg">
                      {bn ? "সবচেয়ে জনপ্রিয়" : "Most Popular"}
                    </div>
                  )}
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${p.featured ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-display text-xl font-bold">{name}</div>
                        <div className="text-xs text-muted-foreground">{tagline}</div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-display text-4xl font-extrabold text-primary">{p.price}</span>
                      {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <ul className="space-y-2">
                      {feats.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span className="text-foreground/80">{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="w-full mt-4" variant={p.featured ? "default" : "outline"}>
                      <Link to="/order">{cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          {bn ? "* দাম পরিমাণ, ম্যাটেরিয়াল ও ডিজাইনের উপর নির্ভর করে কম-বেশি হতে পারে। সব প্যাকেজে বাল্ক ডিসকাউন্ট পাওয়া যায়।" : "* Prices may vary based on quantity, material and design. Bulk discount available on all packages."}
        </p>
      </section>

      <section className="bg-muted/30 border-y border-border py-12 md:py-16">
        <div className="container-page">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-extrabold">{bn ? "সেবা অনুযায়ী শুরুর দাম" : "Service-wise Starting Price"}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{bn ? "প্রতি পিসের দাম — বাল্ক অর্ডারে আরও কম দামে পাবেন" : "Individual item rates — bulk discount available on larger orders"}</p>
          </div>

          <div className="space-y-8">
            {Object.entries(byCategory).map(([cat, items]) => (
              <div key={cat}>
                <h3 className="font-display text-lg font-bold text-primary mb-3">{bn ? categoryBn[cat as keyof typeof categoryBn] : cat}</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((s) => (
                    <Link key={s.slug} to={`/services/${s.slug}`} className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 hover:border-primary hover:shadow-md transition-all">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="text-2xl shrink-0">{s.emoji}</div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate group-hover:text-primary">{bn ? s.nameBn : s.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{bn ? s.shortDescBn : s.shortDesc}</div>
                        </div>
                      </div>
                      {s.priceFrom != null && (
                        <Badge variant="secondary" className="shrink-0 font-bold">
                          {bn ? `৳${s.priceFrom} থেকে` : `From ৳${s.priceFrom}`}
                        </Badge>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-16">
        <div className="rounded-2xl bg-gradient-hero text-white p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-extrabold">{bn ? "কাস্টম কোটেশন দরকার?" : "Need a custom quote?"}</h2>
          <p className="mt-2 text-white/85 max-w-xl mx-auto text-sm md:text-base">
            {bn ? "বাল্ক অর্ডার, মিক্সড আইটেম বা আপনার বাজেট অনুযায়ী প্যাকেজ — আমাদের সাথে কথা বলুন।" : "Bulk order, mixed items, or a package tailored to your budget — talk to us."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg" variant="secondary">
              <a href={`tel:${settings.phone}`}>
                <Phone className="h-4 w-4" />
                {bn ? `কল ${settings.phone}` : `Call ${settings.phone}`}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-white/10 text-white border-white/40 hover:bg-white/20 hover:text-white">
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
