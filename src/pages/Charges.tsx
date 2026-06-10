import { Truck, Gift, MapPin, Clock, Sparkles, X } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import SEOHead from "@/components/SEOHead";

type Row = {
  title: string;
  subtitle: string;
  charge: string;
  highlight?: boolean;
  icon: any;
};

const rows: Row[] = [
  { title: "অর্ডার ৳৬০০ বা তার বেশি", subtitle: "কোনো ডেলিভারি চার্জ লাগবে না 🎉", charge: "ফ্রি", highlight: true, icon: Gift },
  { title: "অর্ডার ৳৪০০ – ৳৫৯৯", subtitle: "সাশ্রয়ী চার্জ", charge: "৳৫০", icon: Truck },
  { title: "অর্ডার ৳২০০ – ৳৩৯৯", subtitle: "নিয়মিত চার্জ", charge: "৳৭০", icon: Truck },
  { title: "অর্ডার ৳২০০ এর কম", subtitle: "ছোট অর্ডারের চার্জ", charge: "৳১২০", icon: Truck },
];

export default function Charges() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title="ডেলিভারি চার্জ — Shikder Seeds"
        description="অর্ডারের মূল্য অনুযায়ী ডেলিভারি চার্জ ও আনুমানিক ডেলিভারি সময়।"
      />
      <Navbar />
      <SideCart />

      <main className="flex-1 py-6">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-4 sm:p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                <h1 className="text-lg font-bold text-foreground">ডেলিভারি চার্জ</h1>
              </div>
              <Link
                to="/"
                aria-label="বন্ধ করুন"
                className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </Link>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              অর্ডার মূল্য অনুযায়ী ডেলিভারি চার্জ
            </p>

            {/* List card */}
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 dark:from-emerald-950/30 dark:via-background dark:to-emerald-950/10 border border-emerald-200/60 dark:border-emerald-800/40 p-2.5 space-y-2">
              {/* Title row */}
              <div className="flex items-center gap-2.5 px-2.5 py-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                  <Truck className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
                </div>
                <div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    ডেলিভারি চার্জ তালিকা
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    সারা বাংলাদেশে হোম ডেলিভারি
                  </div>
                </div>
              </div>

              {rows.map((r) => {
                const Icon = r.icon;
                return (
                  <div
                    key={r.title}
                    className="flex items-center gap-2.5 bg-card rounded-xl px-2.5 py-2.5 border border-border/50"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-foreground leading-tight">
                        {r.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                        {r.subtitle}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-[12px] font-bold px-3 py-1.5 rounded-full ${
                        r.highlight
                          ? "bg-emerald-600 text-white"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {r.charge}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Time */}
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  ডেলিভারি পেতে আনুমানিক সময়
                </h2>
              </div>
              <ul className="space-y-1.5 text-[13px] text-foreground/80 px-1">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    ঢাকার ভিতরে
                  </span>
                  <span className="font-semibold">১ – ২ দিন</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    ঢাকার বাইরে
                  </span>
                  <span className="font-semibold">২ – ৩ দিন</span>
                </li>
              </ul>
            </div>

            {/* Footer note */}
            <div className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 px-3 py-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
                ৳৬০০+ অর্ডার করলেই ডেলিভারি সম্পূর্ণ ফ্রি!
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
