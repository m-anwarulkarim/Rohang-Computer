import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MessageCircle, Phone, Quote, Star } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import { useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import ServiceCard from "@/components/site/ServiceCard";
import HowItWorks from "@/components/site/HowItWorks";
import PricingPackages from "@/components/site/PricingPackages";
import GalleryPreview from "@/components/site/GalleryPreview";
import TrustBadges from "@/components/site/TrustBadges";
import WaveDivider from "@/components/site/WaveDivider";
import { faqs, reviews, services, settings } from "@/data/rcContent";
import { heroImage, serviceImages } from "@/data/rcImages";
import { reviewAvatars } from "@/data/rcReviewImages";
import { useUi } from "@/components/site/UiContext";

export default function Home() {
  const autoplay = useRef(Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true }));
  const { lang } = useUi();
  const bn = lang === "bn";

  const stats = bn
    ? [
        { v: "৫+", l: "বছর" },
        { v: "২K+", l: "অর্ডার" },
        { v: "৫০০+", l: "ক্লায়েন্ট" },
        { v: "১৩+", l: "সেবা" },
      ]
    : [
        { v: "5+", l: "Years" },
        { v: "2K+", l: "Orders" },
        { v: "500+", l: "Clients" },
        { v: "13+", l: "Services" },
      ];

  const fanFeatures = bn
    ? [
        "উচ্চ মানের প্রিন্ট",
        "সাশ্রয়ী দাম",
        "বাল্ক অর্ডার পাওয়া যায়",
        "কাস্টম ডিজাইন পাওয়া যায়",
        "বিয়ে ও প্রোগ্রাম প্রোমোশনের জন্য সেরা",
      ]
    : [
        "High-quality printing",
        "Affordable price",
        "Bulk order available",
        "Custom design available",
        "Best for wedding and program promotion",
      ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-paper border-b border-border">
        <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-secondary/30 blur-3xl" />

        <div className="container-page relative py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } } }}>
            <motion.div variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
              <Star className="h-3.5 w-3.5 fill-current" /> {bn ? "কক্সবাজারে বিশ্বস্ত" : "Trusted in Cox's Bazar"}
            </motion.div>

            <motion.h1 variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }} className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
              {bn ? "রোহাং কম্পিউটার" : "Rohang Computer"} <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-primary via-primary to-secondary-foreground bg-clip-text text-transparent">
                {bn ? "প্রিন্টিং সার্ভিস" : "Printing Service"}
              </span>
            </motion.h1>

            <motion.p variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }} className="text-base md:text-lg text-muted-foreground max-w-xl mb-6">
              {bn
                ? "কক্সবাজারে বিয়ের কার্ড, আইডি কার্ড, সার্টিফিকেট ফ্রেম, ক্রেস্ট, ট্রফি, মগ প্রিন্ট, টি-শার্ট প্রিন্ট, কী-চেইন ও কাস্টম প্রিন্টেড হাতপাখা সার্ভিস।"
                : "Wedding invitation, ID card, certificate frame, crest, trophy, mug print, T-shirt print, keychain and custom printed hand fan service in Cox's Bazar."}
            </motion.p>

            <motion.div variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }} className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/order">{bn ? "এখনই অর্ডার করুন" : "Order Now"} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/order">{bn ? "কোটেশন নিন" : "Get Quotation"}</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <a href={`tel:${settings.phone}`}><Phone className="h-4 w-4" /> {bn ? "কল করুন" : "Call Now"}</a>
              </Button>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }} className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                <MessageCircle className="h-4 w-4 text-green-600" /> {bn ? "হোয়াটসঅ্যাপ" : "WhatsApp us"}
              </a>
              <a href={settings.messengerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                <MessageCircle className="h-4 w-4 text-blue-600" /> Messenger
              </a>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }} className="mt-8 grid grid-cols-4 gap-2 max-w-lg rounded-2xl border border-border bg-card/80 backdrop-blur p-3 shadow-soft">
              {stats.map((s) => (
                <div key={s.l} className="text-center">
                  <div className="font-display text-xl md:text-2xl font-extrabold text-primary leading-none">{s.v}</div>
                  <div className="text-[11px] text-muted-foreground mt-1">{s.l}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <div className="relative">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} className="aspect-square rounded-2xl overflow-hidden shadow-elevated ring-1 ring-border">
              <img src={heroImage} alt="Rohang Computer printing workshop" width={1024} height={1024} className="h-full w-full object-cover" />
            </motion.div>

            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="hidden sm:block absolute -top-6 -left-6 h-24 w-24 rounded-2xl overflow-hidden ring-2 ring-card shadow-elevated bg-card">
              <img src={serviceImages["mug-printing"]} alt="Mug" className="h-full w-full object-cover" loading="lazy" />
            </motion.div>
            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }} className="hidden sm:block absolute top-1/3 -right-8 h-28 w-28 rounded-2xl overflow-hidden ring-2 ring-card shadow-elevated bg-card">
              <img src={serviceImages["trophy"]} alt="Trophy" className="h-full w-full object-cover" loading="lazy" />
            </motion.div>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }} className="hidden sm:block absolute -bottom-6 right-10 h-24 w-32 rounded-xl overflow-hidden ring-2 ring-card shadow-elevated bg-card">
              <img src={serviceImages["wedding-invitation"]} alt="Wedding card" className="h-full w-full object-cover" loading="lazy" />
            </motion.div>

            <div className="absolute -bottom-4 -left-4 bg-card border border-border rounded-xl shadow-elevated px-4 py-3">
              <div className="text-2xl font-display font-extrabold text-primary">{bn ? "১৩+" : "13+"}</div>
              <div className="text-xs text-muted-foreground">{bn ? "সেবা উপলব্ধ" : "Services available"}</div>
            </div>
            <div className="absolute -top-4 -right-4 bg-card border border-border rounded-xl shadow-elevated px-4 py-3">
              <div className="flex items-center gap-1 text-secondary-foreground bg-secondary px-2 py-0.5 rounded">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{bn ? "ক্রেতাদের ভরসা" : "Trusted by customers"}</div>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* POPULAR SERVICES */}
      <section className="py-14 md:py-20">
        <div className="container-page">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-3">
            <div>
              <div className="text-sm font-semibold text-primary mb-1">{bn ? "আমরা যা করি" : "What we do"}</div>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold">{bn ? "জনপ্রিয় সেবা" : "Popular Services"}</h2>
            </div>
            <Link to="/services" className="text-sm font-semibold text-primary inline-flex items-center gap-1 hover:gap-2 transition-all">
              {bn ? "সব সেবা দেখুন" : "View All Services"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.slice(0, 6).map((s) => <ServiceCard key={s.slug} service={s} />)}
          </div>
        </div>
      </section>

      <HowItWorks />

      <PricingPackages />

      <GalleryPreview />



      <WaveDivider fill="hsl(var(--foreground))" />

      {/* FEATURED HAND FAN */}
      <section className="bg-foreground text-background py-14 md:py-20 -mt-px">
        <div className="container-page grid md:grid-cols-2 gap-10 items-center">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-elevated ring-1 ring-background/10">
            <img src={serviceImages["printed-hand-fan"]} alt="Printed Hand Fan" loading="lazy" width={768} height={576} className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="text-secondary text-sm font-semibold mb-2">{bn ? "ফিচার্ড প্রোডাক্ট" : "Featured Product"}</div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4">
              {bn ? "সুন্দর প্রিন্টেড হাতপাখা পাওয়া যাচ্ছে" : "Beautiful Printed Hand Fan Available"}
            </h2>
            <p className="opacity-80 mb-6">
              {bn
                ? "গরমে আমাদের কাস্টম প্রিন্টেড হাতপাখা দিয়ে স্বস্তিতে থাকুন। বিয়ের প্রোগ্রাম, স্কুল ও মাদ্রাসার অনুষ্ঠান, দোকান প্রোমোশন ও ব্যক্তিগত ডিজাইন প্রিন্টের জন্য পারফেক্ট।"
                : "Stay cool in hot weather with our custom printed hand fans. Perfect for wedding programs, school and madrasa programs, shop promotion and personal design printing."}
            </p>
            <ul className="space-y-2 mb-6">
              {fanFeatures.map((p) => (
                <li key={p} className="flex items-start gap-2"><CheckCircle2 className="h-5 w-5 text-secondary mt-0.5 shrink-0" /><span>{p}</span></li>
              ))}
            </ul>
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Link to="/order?service=Printed%20Hand%20Fan">{bn ? "হাতপাখা অর্ডার করুন" : "Order Hand Fan Now"} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
        <WaveDivider fill="hsl(var(--background))" className="mt-14 md:mt-20 -mb-14 md:-mb-20" />
      </section>

      {/* ABOUT */}
      <section className="py-14 md:py-20">
        <div className="container-page max-w-3xl text-center">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "আমরা কারা" : "Who we are"}</div>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4">{bn ? "রোহাং কম্পিউটার সম্পর্কে" : "About Rohang Computer"}</h2>
          <p className="text-muted-foreground text-base md:text-lg mb-6">
            {bn
              ? "রোহাং কম্পিউটার বালুখালী, উখিয়া, কক্সবাজারে অবস্থিত একটি বিশ্বস্ত গ্রাফিক ডিজাইন ও প্রিন্টিং সেবা। বিয়ে, স্কুল, মাদ্রাসা, দোকান, অফিস ও ব্যক্তিগত অনুষ্ঠানের জন্য মানসম্পন্ন প্রিন্টিং সেবা দিয়ে থাকি।"
              : "Rohang Computer is a trusted graphic design and printing service located in Balukhali, Ukhiya, Cox's Bazar. We provide quality printing services for weddings, schools, madrasas, shops, offices and personal events."}
          </p>
          <Button asChild variant="outline"><Link to="/about">{bn ? "আমাদের সম্পর্কে আরও জানুন" : "Learn More About Us"}</Link></Button>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="bg-gradient-to-b from-muted/40 to-background py-14 md:py-20 overflow-hidden">
        <div className="container-page">
          <div className="text-center mb-10">
            <div className="text-sm font-semibold text-primary mb-1">{bn ? "ক্রেতাদের ভালোবাসা" : "Customer love"}</div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">{bn ? "ক্রেতারা যা বলেন" : "What customers say"}</h2>
            <p className="text-muted-foreground mt-2">{bn ? "কক্সবাজারজুড়ে আমাদের খুশি ক্রেতাদের সত্যিকারের ফিডব্যাক।" : "Real feedback from our happy customers across Cox's Bazar."}</p>
          </div>

          <Carousel opts={{ align: "start", loop: true }} plugins={[autoplay.current]} className="relative">
            <CarouselContent className="-ml-4">
              {reviews.map((r, i) => {
                const name = bn ? r.nameBn : r.name;
                const text = bn ? r.text : r.textEn;
                const svc = bn ? r.serviceBn : r.service;
                const loc = bn ? r.locationBn : r.location;
                return (
                  <CarouselItem key={i} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <div className="h-full rounded-2xl bg-card border border-border p-6 shadow-card hover:shadow-elevated transition-shadow relative">
                      <Quote className="absolute top-4 right-4 h-8 w-8 text-primary/10" />
                      <div className="flex gap-1 mb-3 text-amber-500">
                        {[...Array(r.rating)].map((_, j) => <Star key={j} className="h-4 w-4 fill-current" />)}
                      </div>
                      <p className="text-foreground text-[15px] leading-relaxed mb-5 line-clamp-5">"{text}"</p>
                      <div className="flex items-center gap-3 pt-4 border-t border-border">
                        <img src={reviewAvatars[i % reviewAvatars.length]} alt={name} loading="lazy" width={56} height={56} className="h-12 w-12 rounded-full object-cover ring-2 ring-primary/10" />
                        <div>
                          <div className="text-sm font-bold">{name}</div>
                          <div className="text-xs text-muted-foreground">{svc}{loc ? ` · ${loc}` : ""}</div>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex -left-4" />
            <CarouselNext className="hidden md:flex -right-4" />
          </Carousel>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20">
        <div className="container-page max-w-3xl">
          <div className="text-center mb-10">
            <div className="text-sm font-semibold text-primary mb-1">FAQ</div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">{bn ? "সাধারণ প্রশ্ন" : "Common Questions"}</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details key={i} className="group rounded-xl border border-border bg-card p-5 shadow-card open:shadow-elevated">
                <summary className="cursor-pointer font-semibold list-none flex items-center justify-between">
                  <span>{bn ? f.q : f.qEn}</span>
                  <span className="text-primary text-xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-muted-foreground">{bn ? f.a : f.aEn}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20 bg-gradient-hero">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }} />

        <div className="container-page relative">
          <div className="mx-auto max-w-3xl text-center text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              {bn ? "ফ্রি কোটেশন • দ্রুত ডেলিভারি" : "Free Quotation • Quick Turnaround"}
            </span>
            <h2 className="font-display mt-5 text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
              {bn ? "অর্ডার শুরু করতে প্রস্তুত?" : "Ready to start your order?"}
            </h2>
            <p className="mt-4 text-base md:text-lg text-white/85 max-w-xl mx-auto">
              {bn ? "আপনার ডিজাইন পাঠান অথবা প্রয়োজনের কথা বলুন — যত্ন, মান ও সময়মতো ডেলিভারি আমরা নিশ্চিত করবো।" : "Send us your design or share what you need — we'll handle the rest with care, quality and on-time delivery."}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg shadow-accent/30">
                <Link to="/order">{bn ? "অর্ডার করুন" : "Submit Order"}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white hover:text-foreground backdrop-blur-sm">
                <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" /> {bn ? "হোয়াটসঅ্যাপ" : "WhatsApp Us"}
                </a>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-xl mx-auto text-white">
              <div>
                <div className="font-display text-2xl font-bold">{bn ? "৫০০+" : "500+"}</div>
                <div className="text-xs text-white/70">{bn ? "খুশি ক্লায়েন্ট" : "Happy Clients"}</div>
              </div>
              <div className="border-x border-white/15">
                <div className="font-display text-2xl font-bold">{bn ? "২৪ ঘন্টা" : "24h"}</div>
                <div className="text-xs text-white/70">{bn ? "দ্রুত রেসপন্স" : "Quick Reply"}</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold">{bn ? "১০০%" : "100%"}</div>
                <div className="text-xs text-white/70">{bn ? "মানসম্পন্ন প্রিন্ট" : "Quality Print"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
