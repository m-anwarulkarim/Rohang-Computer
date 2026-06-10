import { Link } from "react-router-dom";
import { Facebook, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { settings } from "@/data/rcContent";
import logo from "@/assets/rohang-logo.png";
import { useUi } from "@/components/site/UiContext";

export default function Footer() {
  const { lang } = useUi();
  const bn = lang === "bn";
  return (
    <footer className="mt-16 border-t border-border bg-foreground text-background">
      <div className="container-page py-12 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <img src={logo} alt="Rohang Computer" className="h-10 w-10 rounded-full object-cover ring-2 ring-secondary/40" />
            <span className="font-display text-lg font-extrabold">{bn ? settings.businessNameBn : settings.businessName}</span>
          </div>
          <p className="text-sm opacity-80">{bn ? settings.taglineBn : settings.tagline}</p>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold mb-3 text-background">{bn ? "দ্রুত লিঙ্ক" : "Quick Links"}</h4>
          <ul className="space-y-2 text-sm opacity-80">
            <li><Link to="/" className="hover:text-secondary">{bn ? "হোম" : "Home"}</Link></li>
            <li><Link to="/about" className="hover:text-secondary">{bn ? "পরিচিতি" : "About"}</Link></li>
            <li><Link to="/services" className="hover:text-secondary">{bn ? "সেবা" : "Services"}</Link></li>
            <li><Link to="/gallery" className="hover:text-secondary">{bn ? "গ্যালারি" : "Gallery"}</Link></li>
            <li><Link to="/order" className="hover:text-secondary">{bn ? "অর্ডার / কোটেশন" : "Order / Quotation"}</Link></li>
            <li><Link to="/contact" className="hover:text-secondary">{bn ? "যোগাযোগ" : "Contact"}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold mb-3 text-background">{bn ? "জনপ্রিয় সেবা" : "Popular Services"}</h4>
          <ul className="space-y-2 text-sm opacity-80">
            <li><Link to="/services/printed-hand-fan" className="hover:text-secondary">{bn ? "প্রিন্টেড হাতপাখা" : "Printed Hand Fan"}</Link></li>
            <li><Link to="/services/wedding-invitation" className="hover:text-secondary">{bn ? "বিয়ের কার্ড" : "Wedding Invitation"}</Link></li>
            <li><Link to="/services/id-card-pvc" className="hover:text-secondary">{bn ? "আইডি কার্ড (পিভিসি)" : "ID Card (PVC)"}</Link></li>
            <li><Link to="/services/mug-printing" className="hover:text-secondary">{bn ? "মগ প্রিন্টিং" : "Mug Printing"}</Link></li>
            <li><Link to="/services/tshirt-printing" className="hover:text-secondary">{bn ? "টি-শার্ট প্রিন্টিং" : "T-shirt Printing"}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold mb-3 text-background">{bn ? "যোগাযোগ" : "Contact"}</h4>
          <ul className="space-y-2 text-sm opacity-80">
            <li className="flex gap-2"><Phone className="h-4 w-4 mt-0.5 shrink-0" /><a href={`tel:${settings.phone}`} className="hover:text-secondary">{settings.phone}</a></li>
            <li className="flex gap-2"><Phone className="h-4 w-4 mt-0.5 shrink-0" /><a href={`tel:${settings.altPhone}`} className="hover:text-secondary">{settings.altPhone}</a></li>
            <li className="flex gap-2"><Mail className="h-4 w-4 mt-0.5 shrink-0" /><a href={`mailto:${settings.email}`} className="hover:text-secondary break-all">{settings.email}</a></li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 shrink-0" /><span>{bn ? settings.addressBn : settings.address}</span></li>
            <li className="flex gap-3 pt-2">
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-secondary"><Facebook className="h-5 w-5" /></a>
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:text-secondary"><MessageCircle className="h-5 w-5" /></a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-background/10">
        <div className="container-page py-4 text-center text-xs opacity-70">
          © {new Date().getFullYear()} {bn ? settings.businessNameBn : settings.businessName}. {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
        </div>
      </div>
    </footer>
  );
}
