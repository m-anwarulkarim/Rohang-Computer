import { ShoppingCart, Search, Menu, Home, LayoutGrid, ClipboardList, Sprout, UserRoundCog, ArrowRight, Palette, Check, HelpCircle, Image as ImageIcon, Languages, LogIn, LogOut, Truck } from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme, ThemeMode } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import reliableLogo from "@/assets/reliable-logo.png";
import SearchPopup from "@/components/SearchPopup";
import { getCustomerSession, clearCustomerSession } from "@/components/CustomerLogin";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { NAVBAR_ICONS, DEFAULT_NAVBAR_ITEMS } from "@/lib/navbarIcons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";



const Navbar = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { openCart, totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, setLang } = useLanguage();
  const [session, setSession] = useState(() => getCustomerSession());

  useEffect(() => {
    if (menuOpen) setSession(getCustomerSession());
  }, [menuOpen]);

  const handleLogout = () => {
    clearCustomerSession();
    setSession(null);
    setMenuOpen(false);
    navigate("/profile");
  };

  return (

    <>
      {/* Top notice marquee */}
      <div className="sticky top-0 z-[51] bg-primary text-primary-foreground text-[11px] overflow-hidden">
        <div className="text-center py-1 font-medium">
          ✅ ১০০% খাঁটি ও পরীক্ষিত বীজ — কৃষকের আস্থায় Reliable Seed
        </div>
      </div>

      {/* Desktop header */}
      <header className="hidden lg:block sticky top-6 z-50 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={reliableLogo} alt="Reliable Seed" className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20 bg-white" />
            <span className="font-extrabold text-[18px] text-primary tracking-tight">Reliable Seed</span>
          </Link>

          <nav className="flex items-center gap-1 flex-1 justify-center">
            {[
              { label: "হোম", to: "/", icon: Home },
              { label: "সকল পণ্য", to: "/all-products", icon: ClipboardList },
              { label: "ক্যাটাগরি", to: "/categories", icon: LayoutGrid },
              { label: "কৃষি সেবা", to: "/services", icon: Sprout },
              { label: "চার্জ দেখুন", to: "/charges", icon: Truck },
              

            ].map((it) => {
              const Icon = it.icon;
              const active = location.pathname === it.to;
              return (
                <Link
                  key={it.label}
                  to={it.to}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-medium transition-colors",
                    active ? "bg-primary/10 text-primary" : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {it.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-700 hover:bg-gray-100"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Language picker */}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  aria-label="Language"
                  className="h-9 px-2.5 flex items-center gap-1 rounded-full text-gray-700 hover:bg-gray-100 text-[12px] font-semibold"
                >
                  <Languages className="w-4 h-4" />
                  {lang === "en" ? "EN" : "বাং"}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-36 p-1">
                <button
                  onClick={() => setLang("bn")}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm hover:bg-muted ${lang === "bn" ? "bg-muted font-semibold" : ""}`}
                >
                  বাংলা
                  {lang === "bn" && <Check className="w-3.5 h-3.5 text-primary" />}
                </button>
                <button
                  onClick={() => setLang("en")}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm hover:bg-muted ${lang === "en" ? "bg-muted font-semibold" : ""}`}
                >
                  English
                  {lang === "en" && <Check className="w-3.5 h-3.5 text-primary" />}
                </button>
              </PopoverContent>
            </Popover>


            {/* Theme picker */}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  aria-label="Theme"
                  className="w-9 h-9 flex items-center justify-center rounded-full text-gray-700 hover:bg-gray-100"
                >
                  <Palette className="w-4 h-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 p-3">
                <div className="text-xs font-semibold text-gray-700 mb-2">থিম নির্বাচন করুন</div>
                <DesktopThemeGrid />
              </PopoverContent>
            </Popover>

            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#fff7e6] border border-amber-200 text-[13px] font-semibold text-[#1b5e20]"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-4 h-4" />
              অর্ডার
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </button>

            <Link
              to="/profile"
              aria-label="Profile"
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-700 hover:bg-gray-100"
            >
              <UserRoundCog className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </header>

      {/* Mobile header */}
      <header className="lg:hidden sticky top-6 z-50 bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-2.5 pt-2 pb-2">
          <div className="flex items-center gap-2 h-12">
            {/* Logo (left) */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <img
                src={reliableLogo}
                alt="Reliable Seed"
                className="w-11 h-11 rounded-full object-cover ring-2 ring-primary/20 shadow-sm bg-white"
              />
              <div className="leading-tight">
                <div className="font-extrabold text-[15px] text-primary tracking-tight">Reliable Seed</div>
                <div className="text-[9px] text-gray-500 hidden xs:block">নির্ভরযোগ্য বীজের ঠিকানা</div>
              </div>
            </Link>

            <div className="flex-1" />

            {/* Right: Cart + Menu */}
            <button
              onClick={openCart}
              className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#fff7e6] border border-amber-200"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-4 h-4 text-[#1b5e20]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-emerald-600 text-white text-[9px] font-extrabold ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Menu"
              className="p-1.5 rounded-md text-gray-700 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Search bar below */}
          <button
            onClick={() => setSearchOpen(true)}
            className="mt-2 w-full flex items-center gap-2 h-10 pl-3 pr-2 rounded-lg bg-white border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
            aria-label="Search"
          >
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="flex-1 text-[13px] text-gray-400 truncate">পণ্য খুঁজুন...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 text-[10px] font-mono text-gray-500">
              ⌘K
            </kbd>
          </button>
        </div>
      </header>


      {/* Search Popup */}
      <SearchPopup open={searchOpen} onOpenChange={setSearchOpen} />

      {/* Slide-in menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60]" onClick={() => setMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <aside
            onClick={(e) => e.stopPropagation()}
            className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl flex flex-col"
          >
            <div className="flex items-center gap-2 p-4 border-b border-gray-100">
              <img src={reliableLogo} alt="" className="w-9 h-9 rounded-full" />
              <div>
                <div className="font-bold text-sm text-primary">Reliable Seed</div>
                <div className="text-[10px] text-gray-500">নির্ভরযোগ্য বীজের ঠিকানা</div>
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto py-2 text-sm">
              <NavMenuItems onNavigate={(to) => { setMenuOpen(false); navigate(to); }} />


              <ThemePicker />

              {/* Login / Logout */}
              {session ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 text-left px-4 py-3 hover:bg-red-50 border-b border-gray-50 text-red-600"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>{lang === "en" ? "Logout" : "লগ আউট করুন"}</span>
                </button>
              ) : (
                <button
                  onClick={() => { setMenuOpen(false); navigate("/profile"); }}
                  className="w-full flex items-center gap-3 text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 text-primary font-semibold"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>{lang === "en" ? "Login" : "লগ ইন করুন"}</span>
                </button>
              )}

              {/* Language toggle */}
              <div className="px-4 py-3 border-b border-gray-50">
                <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-gray-700">
                  <Languages className="w-3.5 h-3.5" />
                  {lang === "en" ? "Language" : "ভাষা"}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: "bn" as const, label: "বাংলা" },
                    { value: "en" as const, label: "English" },
                  ]).map((l) => {
                    const active = lang === l.value;
                    return (
                      <button
                        key={l.value}
                        onClick={() => setLang(l.value)}
                        className={cn(
                          "rounded-lg border-2 py-2 text-xs font-medium transition-all",
                          active ? "border-primary bg-primary/10 text-primary" : "border-gray-200 text-gray-700 hover:border-gray-300"
                        )}
                      >
                        {l.label}
                      </button>
                    );
                  })}
                </div>
              </div>


            </nav>
          </aside>
        </div>
      )}

      {/* Bottom tab bar (fixed) */}
      <BottomNav pathname={location.pathname} />
    </>
  );
};

function NavMenuItems({ onNavigate }: { onNavigate: (to: string) => void }) {
  const { data: items } = useQuery({
    queryKey: ["navbar-menu-items"],
    queryFn: async () => {
      const { data } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "navbar_menu_items")
        .maybeSingle();
      if (data?.value) {
        try {
          const parsed = JSON.parse(data.value);
          if (Array.isArray(parsed) && parsed.length) return parsed as typeof DEFAULT_NAVBAR_ITEMS;
        } catch {}
      }
      return DEFAULT_NAVBAR_ITEMS;
    },
    staleTime: 5 * 60 * 1000,
  });
  const list = items || DEFAULT_NAVBAR_ITEMS;
  return (
    <>
      {list.map((it, idx) => {
        const Icon = NAVBAR_ICONS[it.icon] || Home;
        return (
          <button
            key={`${it.label}-${idx}`}
            onClick={() => onNavigate(it.href)}
            className="w-full flex items-center gap-3 text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50"
          >
            <Icon className="w-4 h-4 text-primary shrink-0" />
            <span>{it.label}</span>
          </button>
        );
      })}
    </>
  );
}


function BottomNav({ pathname }: { pathname: string }) {
  const items = [
    { label: "হোম", icon: Home, to: "/", match: (p: string) => p === "/" },
    { label: "সকল পণ্য", icon: ClipboardList, to: "/all-products", match: (p: string) => p.startsWith("/all-products") || p.startsWith("/products") || p.startsWith("/shop") },
    { label: "ক্যাটাগরি", icon: LayoutGrid, to: "/categories", match: (p: string) => p.startsWith("/categor") },
    { label: "কৃষি সেবা", icon: Sprout, to: "/help", match: (p: string) => p === "/help" },
    { label: "একাউন্ট", icon: UserRoundCog, to: "/profile", match: (p: string) => p.startsWith("/profile") },
  ];

  return (
    <nav className="fixed bottom-2 left-1/2 -translate-x-1/2 w-[calc(100%-1rem)] max-w-[640px] z-40 bg-white border border-gray-200 rounded-2xl shadow-[0_4px_16px_-4px_rgba(0,0,0,0.15)] overflow-hidden">
      <div className="grid grid-cols-5 h-14">
        {items.map((it) => {
          const active = it.match(pathname);
          const Icon = it.icon;
          return (
            <Link
              key={it.label}
              to={it.to}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] ${
                active ? "text-primary" : "text-gray-500"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-gray-500"}`} strokeWidth={active ? 2.4 : 2} />
              <span className="font-medium leading-none">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const THEME_OPTIONS: { value: ThemeMode; label: string; colors: string[] }[] = [
  { value: "light", label: "লাইট", colors: ["bg-white", "bg-green-700", "bg-amber-500"] },
  { value: "leaf", label: "লিফ", colors: ["bg-green-50", "bg-green-700", "bg-lime-600"] },
  { value: "sky", label: "স্কাই", colors: ["bg-sky-50", "bg-sky-500", "bg-indigo-500"] },
  { value: "ocean", label: "ওশান", colors: ["bg-blue-50", "bg-blue-600", "bg-purple-500"] },
  { value: "sunset", label: "সানসেট", colors: ["bg-orange-50", "bg-pink-600", "bg-orange-500"] },
  { value: "rose", label: "রোজ", colors: ["bg-pink-50", "bg-pink-500", "bg-orange-400"] },
  { value: "doodle", label: "ডুডল", colors: ["bg-amber-50", "bg-amber-600", "bg-orange-600"] },
  { value: "dark", label: "ডার্ক", colors: ["bg-slate-800", "bg-green-500", "bg-amber-500"] },
  { value: "midnight", label: "মিডনাইট", colors: ["bg-slate-900", "bg-blue-500", "bg-purple-500"] },
  { value: "silver", label: "সিলভার", colors: ["bg-gray-900", "bg-gray-600", "bg-gray-300"] },
];

function ThemePicker() {
  const { publicTheme, setPublicTheme } = useTheme();
  return (
    <div className="px-4 py-3 border-t border-gray-100 mt-2">
      <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold text-gray-700">
        <Palette className="w-3.5 h-3.5" />
        থিম নির্বাচন করুন
      </div>
      <div className="grid grid-cols-3 gap-2">
        {THEME_OPTIONS.map((th) => {
          const active = publicTheme === th.value;
          return (
            <button
              key={th.value}
              onClick={() => setPublicTheme(th.value)}
              className={cn(
                "relative rounded-lg border-2 p-2 text-center transition-all",
                active ? "border-primary ring-2 ring-primary/20" : "border-gray-200 hover:border-gray-300"
              )}
            >
              {active && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white" />
                </div>
              )}
              <div className="flex gap-0.5 justify-center mb-1">
                {th.colors.map((c, i) => (
                  <div key={i} className={cn("w-3 h-3 rounded-full border border-gray-200", c)} />
                ))}
              </div>
              <p className="text-[10px] font-medium text-gray-700">{th.label}</p>
            </button>
          );
        })}
      </div>
      <TexturePicker />
    </div>
  );
}

const TEXTURE_OPTIONS: { value: "bamboo" | "tropical" | "golden" | "shadow"; label: string; preview: string }[] = [
  { value: "bamboo", label: "বাঁশপাতা", preview: "linear-gradient(135deg,#dcfce7,#86efac)" },
  { value: "tropical", label: "ট্রপিক্যাল", preview: "linear-gradient(135deg,#d1fae5,#10b981)" },
  { value: "golden", label: "গোল্ডেন", preview: "linear-gradient(135deg,#fef3c7,#f59e0b)" },
  { value: "shadow", label: "শ্যাডো", preview: "linear-gradient(135deg,#e2e8f0,#475569)" },
];

function TexturePicker() {
  const { texture, setTexture, textureEnabled, setTextureEnabled } = useTheme();
  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <ImageIcon className="w-3.5 h-3.5" />
          টেক্সচার
        </div>
        <button
          onClick={() => setTextureEnabled(!textureEnabled)}
          className={cn(
            "relative w-9 h-5 rounded-full transition-colors",
            textureEnabled ? "bg-primary" : "bg-gray-300"
          )}
          aria-label="Toggle texture"
        >
          <span
            className={cn(
              "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
              textureEnabled ? "translate-x-4" : "translate-x-0.5"
            )}
          />
        </button>
      </div>
      {textureEnabled && (
      <div className="grid grid-cols-2 gap-2">

        {TEXTURE_OPTIONS.map((tx) => {
          const active = texture === tx.value;
          return (
            <button
              key={tx.value}
              onClick={() => setTexture(tx.value)}
              className={cn(
                "relative rounded-lg border-2 p-2 text-center transition-all overflow-hidden",
                active ? "border-primary ring-2 ring-primary/20" : "border-gray-200 hover:border-gray-300"
              )}
            >
              {active && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center z-10">
                  <Check className="w-2.5 h-2.5 text-white" />
                </div>
              )}
              <div className="h-8 rounded-md mb-1" style={{ background: tx.preview }} />
              <p className="text-[10px] font-medium text-gray-700">{tx.label}</p>
            </button>
          );
        })}
      </div>
      )}
    </div>

  );
}

function DesktopThemeGrid() {
  const { publicTheme, setPublicTheme } = useTheme();
  return (
    <div className="grid grid-cols-3 gap-2">
      {THEME_OPTIONS.map((th) => {
        const active = publicTheme === th.value;
        return (
          <button
            key={th.value}
            onClick={() => setPublicTheme(th.value)}
            className={cn(
              "relative rounded-lg border-2 p-2 text-center transition-all",
              active ? "border-primary ring-2 ring-primary/20" : "border-gray-200 hover:border-gray-300"
            )}
          >
            {active && (
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-white" />
              </div>
            )}
            <div className="flex gap-0.5 justify-center mb-1">
              {th.colors.map((c, i) => (
                <div key={i} className={cn("w-3 h-3 rounded-full border border-gray-200", c)} />
              ))}
            </div>
            <p className="text-[10px] font-medium text-gray-700">{th.label}</p>
          </button>
        );
      })}
    </div>
  );
}

export default Navbar;
