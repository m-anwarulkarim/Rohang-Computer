import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Lock, Link2 } from "lucide-react";

/**
 * Built-in redirects (must stay in sync with src/components/RedirectHandler.tsx).
 * This page is now read-only — new redirects cannot be added.
 */
const BUILTIN_REDIRECTS: { from_path: string; to_path: string }[] = [
  { from_path: "/hn/lau/", to_path: "/product/lau" },
  { from_path: "/hn/capsicum/", to_path: "/product/capsicum" },
  { from_path: "/hn/blu-berry/", to_path: "/product/buluberry" },
  { from_path: "/hn/hn-sim-final/", to_path: "/product/sim" },
  { from_path: "/hn/morich-final/", to_path: "/product/colurmorich" },
  { from_path: "/hn/sammam/", to_path: "/product/shammam" },
  { from_path: "/hn/tormuj-final-step/", to_path: "/product/kalo-tormuj" },
  { from_path: "/hn/dheros-1/", to_path: "/product/laldheros" },
  { from_path: "/hn/bombaichilli/", to_path: "/product/bombai" },
  { from_path: "/hn/pepe-1/", to_path: "/product/pepee" },
  { from_path: "/hn/newchar-2/", to_path: "/product/trisprokar" },
  { from_path: "/hn/dosprokar-ful/", to_path: "/product/dosprokar" },
];

export default function UrlRedirects() {
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">{t("URL রিডাইরেক্ট", "URL Redirects")}</h2>
        <p className="text-sm text-muted-foreground">
          {t(
            "পুরনো বা ভাঙা লিঙ্ক থেকে সঠিক পেজে রিডাইরেক্ট",
            "Redirects from old or broken links to the correct page"
          )}
        </p>
      </div>

      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-3 flex items-start gap-2">
          <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            {t(
              "এই রিডাইরেক্টগুলো কোডে built-in করা আছে। নতুন কোনো রিডাইরেক্ট যোগ করা বা মুছে ফেলা যাবে না।",
              "These redirects are built into the code. No new redirects can be added or removed."
            )}
          </p>
        </CardContent>
      </Card>

      {BUILTIN_REDIRECTS.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground text-sm">
          <Link2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
          {t("কোনো রিডাইরেক্ট নেই", "No redirects")}
        </div>
      ) : (
        <div className="space-y-2">
          {BUILTIN_REDIRECTS.map((r) => (
            <Card key={r.from_path}>
              <CardContent className="p-3 flex items-center gap-3">
                <Badge variant="secondary" className="text-[10px] shrink-0">
                  {t("সক্রিয়", "Active")}
                </Badge>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded text-destructive font-mono truncate max-w-[240px]">
                      {r.from_path}
                    </code>
                    <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded text-primary font-mono truncate max-w-[240px]">
                      {r.to_path}
                    </code>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
