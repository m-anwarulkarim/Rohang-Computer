import { Link } from "react-router-dom";
import { Award, CheckCircle2, Clock, MapPin, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { settings } from "@/data/rcContent";
import { useUi } from "@/components/site/UiContext";

const features = [
  { icon: MapPin, en: { title: "Local Presence", text: "Located in Balukhali, Ukhiya — serving all of Cox's Bazar district." }, bn: { title: "স্থানীয় উপস্থিতি", text: "বালুখালী, উখিয়ায় অবস্থিত — পুরো কক্সবাজার জেলায় সেবা।" } },
  { icon: Award, en: { title: "Quality Printing", text: "High-grade materials and modern printing equipment." }, bn: { title: "মানসম্পন্ন প্রিন্টিং", text: "উচ্চ মানের ম্যাটেরিয়াল ও আধুনিক প্রিন্টিং যন্ত্রপাতি।" } },
  { icon: Wallet, en: { title: "Affordable Pricing", text: "Competitive pricing with bulk discounts available." }, bn: { title: "সাশ্রয়ী দাম", text: "প্রতিযোগিতামূলক দাম, বাল্ক অর্ডারে ডিসকাউন্ট।" } },
  { icon: Clock, en: { title: "Fast Support", text: "Same-day quotations and quick turnaround on orders." }, bn: { title: "দ্রুত সাপোর্ট", text: "একই দিনে কোটেশন ও দ্রুত অর্ডার ডেলিভারি।" } },
  { icon: Sparkles, en: { title: "Custom Design", text: "Bring your own design or our team will create one for you." }, bn: { title: "কাস্টম ডিজাইন", text: "নিজের ডিজাইন দিন অথবা আমাদের টিম আপনার জন্য বানিয়ে দেবে।" } },
  { icon: CheckCircle2, en: { title: "Trusted Service", text: "Years of experience serving weddings, schools, madrasas, shops & offices." }, bn: { title: "বিশ্বস্ত সেবা", text: "বিয়ে, স্কুল, মাদ্রাসা, দোকান ও অফিসে বহু বছরের অভিজ্ঞতা।" } },
];

export default function About() {
  const { lang } = useUi();
  const bn = lang === "bn";
  return (
    <div>
      <section className="bg-gradient-paper border-b border-border">
        <div className="container-page py-14 md:py-20 text-center max-w-3xl">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "আমাদের সম্পর্কে" : "About Us"}</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">{bn ? settings.businessNameBn : settings.businessName}</h1>
          <p className="text-muted-foreground text-base md:text-lg">
            {bn
              ? "রোহাং কম্পিউটার বালুখালী, উখিয়া, কক্সবাজারে অবস্থিত একটি বিশ্বস্ত গ্রাফিক ডিজাইন ও প্রিন্টিং সেবা। বিয়ে, স্কুল, মাদ্রাসা, দোকান, অফিস ও ব্যক্তিগত অনুষ্ঠানের জন্য মানসম্পন্ন প্রিন্টিং সেবা দিয়ে থাকি।"
              : "Rohang Computer is a trusted graphic design and printing service located in Balukhali, Ukhiya, Cox's Bazar. We provide quality printing services for weddings, schools, madrasas, shops, offices and personal events."}
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-page grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const t = bn ? f.bn : f.en;
            return (
              <div key={t.title} className="rounded-xl border border-border bg-card p-6 shadow-card">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold mb-2">{t.title}</h3>
                <p className="text-sm text-muted-foreground">{t.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-foreground text-background py-14 md:py-20">
        <div className="container-page text-center max-w-2xl">
          <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-3">
            {bn ? `${settings.addressBn}-এ আসুন` : `Visit us in ${settings.address}`}
          </h2>
          <p className="opacity-80 mb-6">{bn ? "দোকানে আসুন বা অনলাইনে ডিজাইন পাঠান — আমরা প্রিন্ট ও ডেলিভারি করে দেবো।" : "Drop by our shop or send your design online — we'll print and deliver."}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary"><Link to="/contact">{bn ? "যোগাযোগ করুন" : "Contact Us"}</Link></Button>
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90"><Link to="/order">{bn ? "অর্ডার করুন" : "Place an Order"}</Link></Button>
          </div>
        </div>
      </section>
    </div>
  );
}
