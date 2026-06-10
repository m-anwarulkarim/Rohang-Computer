import { useState, useCallback, useEffect } from "react";
import { Search, X, ArrowRight, Package, LayoutGrid } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface SearchPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SearchPopup({ open, onOpenChange }: SearchPopupProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const navigate = useNavigate();

  const runSearch = useCallback(async (q: string) => {
    setSearching(true);
    setHasSearched(true);
    const { data } = await supabase
      .from("products_public")
      .select("id, name, slug, product_image, regular_price, offer_price")
      .or(`name.ilike.%${q}%,sku.ilike.%${q}%,short_description.ilike.%${q}%`)
      .limit(20);
    setSearchResults(data || []);
    setSearching(false);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }
    const t = setTimeout(() => runSearch(q), 200);
    return () => clearTimeout(t);
  }, [searchQuery, runSearch]);

  useEffect(() => {
    if (!open) return;
    supabase
      .from("categories")
      .select("name, display_name")
      .order("position")
      .order("created_at")
      .then(({ data }) => setCategories(data || []));
  }, [open]);

  const closePopup = () => {
    onOpenChange(false);
    setSearchQuery("");
    setSearchResults([]);
    setHasSearched(false);
  };

  const goTo = (path: string) => {
    closePopup();
    navigate(path);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closePopup()}>
      <DialogContent className="max-w-xl w-[95vw] mx-auto rounded-xl p-0 border border-gray-200 shadow-2xl overflow-hidden [&>button.absolute]:hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 px-3 h-12 border-b border-gray-100">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="পণ্য খুঁজুন..."
            className="flex-1 h-full bg-transparent border-0 outline-none text-sm placeholder:text-gray-400"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-1 rounded text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 text-[10px] font-mono text-gray-500">
            Esc
          </kbd>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto py-2">
          {/* Default view: Pages + Categories */}
          {!hasSearched && (
            <>
              <Section title="Pages">
                <Item icon={<ArrowRight className="w-4 h-4" />} label="হোম" onClick={() => goTo("/")} />
                <Item icon={<ArrowRight className="w-4 h-4" />} label="সকল পণ্য" onClick={() => goTo("/")} />
                <Item icon={<ArrowRight className="w-4 h-4" />} label="ক্যাটাগরি" onClick={() => goTo("/categories")} />
                <Item icon={<ArrowRight className="w-4 h-4" />} label="কৃষি সেবা" onClick={() => goTo("/help")} />
                <Item icon={<ArrowRight className="w-4 h-4" />} label="একাউন্ট" onClick={() => goTo("/profile")} />
              </Section>

              {categories.length > 0 && (
                <Section title="ক্যাটাগরি">
                  {categories.map((c) => (
                    <Item
                      key={c.name}
                      icon={<LayoutGrid className="w-4 h-4" />}
                      label={c.display_name || c.name}
                      onClick={() => goTo(`/shop/${c.name.toLowerCase().replace(/\s+/g, "-")}`)}
                    />
                  ))}
                </Section>
              )}
            </>
          )}

          {searching && (
            <div className="py-8 text-center text-xs text-gray-500">খুঁজছি...</div>
          )}

          {!searching && hasSearched && searchResults.length === 0 && (
            <div className="py-8 text-center text-sm text-gray-500">কোনো পণ্য পাওয়া যায়নি</div>
          )}

          {!searching && searchResults.length > 0 && (
            <Section title={`Products (${searchResults.length})`}>
              {searchResults.map((p: any) => (
                <button
                  key={p.id}
                  onClick={() => goTo(`/product/${p.slug || p.id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                >
                  {p.product_image ? (
                    <img
                      src={p.product_image}
                      alt={p.name}
                      className="w-8 h-8 rounded object-cover bg-gray-100 shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                    />
                  ) : (
                    <Package className="w-4 h-4 text-gray-400 shrink-0" />
                  )}
                  <span className="flex-1 text-sm text-gray-800 truncate">{p.name}</span>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    ৳{p.offer_price || p.regular_price}
                  </span>
                </button>
              ))}
            </Section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
        {title}
      </div>
      {children}
    </div>
  );
}

function Item({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left text-sm text-gray-700"
    >
      <span className="text-gray-400">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
    </button>
  );
}
