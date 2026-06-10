import { MessageSquare, FileText, CheckCircle2, Truck } from "lucide-react";
import { useUi } from "@/components/site/UiContext";

const steps = [
  {
    icon: MessageSquare,
    en: { title: "Share Your Design", desc: "Send us your design or idea via WhatsApp, Messenger or call. We'll guide you." },
    bn: { title: "ডিজাইন শেয়ার করুন", desc: "WhatsApp, Messenger বা কলের মাধ্যমে আপনার ডিজাইন বা আইডিয়া পাঠান — আমরা গাইড করবো।" },
  },
  {
    icon: FileText,
    en: { title: "Get Free Quotation", desc: "We send a clear price quote within minutes — no hidden charges, ever." },
    bn: { title: "ফ্রি কোটেশন নিন", desc: "মিনিটের মধ্যে পরিষ্কার দাম জানানো হবে — কোনো লুকানো চার্জ নেই।" },
  },
  {
    icon: CheckCircle2,
    en: { title: "Approve & Print", desc: "Confirm the design proof and we start printing with premium quality material." },
    bn: { title: "অনুমোদন ও প্রিন্ট", desc: "ডিজাইন প্রুফ কনফার্ম করুন, আমরা প্রিমিয়াম মানের ম্যাটেরিয়ালে প্রিন্ট শুরু করবো।" },
  },
  {
    icon: Truck,
    en: { title: "Fast Delivery", desc: "Pick up from our shop or get delivery anywhere in Cox's Bazar." },
    bn: { title: "দ্রুত ডেলিভারি", desc: "দোকান থেকে নিন অথবা কক্সবাজারের যেকোনো জায়গায় ডেলিভারি নিন।" },
  },
];

export default function HowItWorks() {
  const { lang } = useUi();
  return (
    <section className="py-14 md:py-20 bg-gradient-paper">
      <div className="container-page">
        <div className="text-center mb-12">
          <div className="text-sm font-semibold text-primary mb-1">
            {lang === "bn" ? "সহজ প্রক্রিয়া" : "Simple process"}
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold">
            {lang === "bn" ? "কীভাবে কাজ করে" : "How It Works"}
          </h2>
          <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
            {lang === "bn"
              ? "আইডিয়া থেকে ডেলিভারি পর্যন্ত মাত্র ৪ ধাপে — দ্রুত, স্বচ্ছ ও ঝামেলামুক্ত।"
              : "From idea to delivery in 4 easy steps — fast, transparent, hassle-free."}
          </p>
        </div>

        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] border-t-2 border-dashed border-primary/25" />
          {steps.map((s, i) => {
            const Icon = s.icon;
            const txt = lang === "bn" ? s.bn : s.en;
            return (
              <div
                key={txt.title}
                className="relative group bg-card border border-border rounded-2xl p-5 text-center shadow-soft hover:shadow-elevated transition-all hover:-translate-y-1"
              >
                <div className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-hero text-white shadow-elevated">
                  <Icon className="h-8 w-8" />
                  <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-extrabold border-2 border-card">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold mb-1.5">{txt.title}</h3>
                <p className="text-sm text-muted-foreground">{txt.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
