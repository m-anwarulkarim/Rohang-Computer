import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideCart from "@/components/SideCart";
import SEOHead from "@/components/SEOHead";
import { services } from "@/data/services";

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <SideCart />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
          <p className="text-lg text-muted-foreground mb-4">সেবাটি খুঁজে পাওয়া যায়নি</p>
          <Link to="/services" className="text-primary font-semibold hover:underline">
            ← সকল সেবা দেখুন
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead title={`${service.title} — Shikder Seeds`} description={service.summary} />
      <Navbar />
      <SideCart />

      <main className="flex-1">
        <div
          className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative"
          style={{
            backgroundImage:
              "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22 viewBox=%220 0 400 400%22><g fill=%22%2386c5a0%22 fill-opacity=%220.08%22><path d=%22M50 200c-20-40 0-100 40-120s80 0 60 60-60 100-100 60z%22/><path d=%22M300 100c20 40 0 100-40 120s-80 0-60-60 60-100 100-60z%22/></g></svg>')",
            backgroundRepeat: "repeat",
          }}
        >
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            কৃষি সেবা
          </Link>

          <div className="mb-6">
            <span className="inline-block text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full mb-2">
              {service.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
              {service.title}
            </h1>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              {service.summary}
            </p>
          </div>

          <div className="space-y-5">
            {service.sections.map((sec) => (
              <article
                key={sec.heading}
                className="bg-card/80 backdrop-blur-sm rounded-xl border border-border/60 p-4 sm:p-5"
              >
                <h2 className="text-base sm:text-lg font-bold text-foreground mb-2">
                  {sec.heading}
                </h2>
                <p className="text-[13px] sm:text-sm text-foreground/80 leading-relaxed">
                  {sec.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 pt-5 border-t border-border flex items-center justify-between">
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              সকল কৃষি সেবা দেখুন
            </Link>
            <Link
              to="/all-products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              পণ্য দেখুন
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
