import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  Phone,
  Home,
  Info,
  Wrench,
  Image as ImageIcon,
  ShoppingCart,
  Mail,
  MessageCircle,
  Tag,
  Sun,
  Moon,
  Languages,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { settings } from "@/data/rcContent";
import { useUi, t } from "@/components/site/UiContext";
import logo from "@/assets/rohang-logo.png";

const links = [
  { to: "/", label: "Home", bn: "হোম", icon: Home },
  { to: "/about", label: "About", bn: "পরিচিতি", icon: Info },
  { to: "/services", label: "Services", bn: "সেবা", icon: Wrench },
  { to: "/pricing", label: "Pricing", bn: "মূল্য", icon: Tag },
  { to: "/gallery", label: "Gallery", bn: "গ্যালারি", icon: ImageIcon },
  { to: "/order", label: "Order", bn: "অর্ডার", icon: ShoppingCart },
  { to: "/contact", label: "Contact", bn: "যোগাযোগ", icon: Mail },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme, lang, toggleLang } = useUi();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container-page grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3">
        {/* Left: Logo */}
        <Link to="/" className="flex items-center gap-2 min-w-0" onClick={() => setOpen(false)}>
          <img src={logo} alt="Rohang Computer" className="h-9 w-9 shrink-0 rounded-full object-cover" />
          <div className="leading-tight min-w-0">
            <div className="font-display text-sm sm:text-base font-extrabold text-primary truncate">Rohang Computer</div>
            <div className="hidden sm:block text-[11px] text-muted-foreground">Printing & Design</div>
          </div>
        </Link>

        {/* Center: Nav menu */}
        <nav className="hidden md:flex items-center justify-center gap-1">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? "text-primary bg-primary/5" : "text-foreground/80 hover:text-primary hover:bg-muted"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {lang === "bn" ? l.bn : l.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Lang + Theme + Mobile menu */}
        <div className="flex items-center gap-1.5 justify-self-end">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            title={lang === "en" ? "Switch to Bangla" : "Switch to English"}
            className="inline-flex h-9 items-center gap-1 px-2 rounded-md border border-border text-xs font-bold hover:bg-muted transition-colors"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "en" ? "বাং" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted transition-colors"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>


          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-border hover:bg-muted transition-colors"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] p-0 flex flex-col">
              {/* Brand header */}
              <div className="bg-gradient-hero text-white p-5 pr-12">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="Rohang Computer" className="h-12 w-12 rounded-full object-cover ring-2 ring-white/30" />
                  <div className="leading-tight">
                    <div className="font-display text-lg font-extrabold">Rohang Computer</div>
                    <div className="text-[11px] text-white/80">Printing & Design</div>
                  </div>
                </div>
              </div>

              {/* Nav links with icons */}
              <nav className="flex-1 overflow-y-auto p-3">
                <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Menu
                </div>
                <ul className="space-y-1">
                  {links.map((l) => {
                    const Icon = l.icon;
                    return (
                      <li key={l.to}>
                        <NavLink
                          to={l.to}
                          end={l.to === "/"}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-foreground hover:bg-muted hover:text-primary"
                            }`
                          }
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="flex-1 truncate">{lang === "bn" ? l.bn : l.label}</span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Footer CTAs */}
              <div className="border-t border-border p-3 space-y-2">
                <Button asChild className="w-full justify-start">
                  <a href={`tel:${settings.phone}`}>
                    <Phone className="h-4 w-4" />
                    Call {settings.phone}
                  </a>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Us
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Mobile: horizontally scrolling nav row with icons */}
      <nav className="md:hidden border-t border-border bg-background/95">
        <div className="container-page flex gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {lang === "bn" ? l.bn : l.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

