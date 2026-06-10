import { Link } from "react-router-dom";
import { MessageCircle, Phone, ShoppingCart } from "lucide-react";
import { settings } from "@/data/rcContent";
import { useUi } from "@/components/site/UiContext";

export default function StickyMobileBar() {
  const { lang } = useUi();
  const bn = lang === "bn";
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.15)]">
      <div className="grid grid-cols-3 divide-x divide-border">
        <a href={`tel:${settings.phone}`} className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-semibold text-primary active:bg-primary/5 transition-colors">
          <Phone className="h-5 w-5" />
          {bn ? "কল" : "Call"}
        </a>
        <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-semibold text-green-600 active:bg-green-500/10 transition-colors">
          <MessageCircle className="h-5 w-5" />
          {bn ? "হোয়াটসঅ্যাপ" : "WhatsApp"}
        </a>
        <Link to="/order" className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-semibold bg-primary text-primary-foreground active:bg-primary/90 transition-colors">
          <ShoppingCart className="h-5 w-5" />
          {bn ? "অর্ডার করুন" : "Order Now"}
        </Link>
      </div>
      <div className="h-[env(safe-area-inset-bottom)] bg-background" />
    </div>
  );
}
