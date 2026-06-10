import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Sparkles, Crown, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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

export default function PricingPackages({ showHeading = true }: { showHeading?: boolean }) {
  const { lang } = useUi();
  const bn = lang === "bn";

  return (
    <section className="py-14 md:py-20">
      <div className="container-page">
        {showHeading && (
          <div className="text-center mb-10">
            <div className="text-sm font-semibold text-primary mb-1">
              {bn ? "প্যাকেজ ও মূল্য" : "Packages & Pricing"}
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">
              {bn ? "আপনার জন্য সেরা প্যাকেজ বেছে নিন" : "Pick the right package for you"}
            </h2>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">
              {bn
                ? "স্বচ্ছ শুরুর দাম — পরিমাণ ও ডিজাইন অনুযায়ী চূড়ান্ত কোটেশন।"
                : "Transparent starting prices — final quote depends on quantity and design."}
            </p>
          </div>
        )}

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
          {bn
            ? "* দাম পরিমাণ, ম্যাটেরিয়াল ও ডিজাইনের উপর নির্ভর করে কম-বেশি হতে পারে। সব প্যাকেজে বাল্ক ডিসকাউন্ট পাওয়া যায়।"
            : "* Prices may vary based on quantity, material and design. Bulk discount available on all packages."}
        </p>
      </div>
    </section>
  );
}
