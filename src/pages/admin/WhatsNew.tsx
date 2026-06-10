import { Sparkles, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { RELEASES } from "@/data/releases";

export default function WhatsNew() {
  const { t } = useLanguage();
  const current = RELEASES[0];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">{t("কী নতুন আছে?", "What's new?")}</h1>
          <p className="text-xs text-muted-foreground">
            {t("সর্বশেষ আপডেট এবং পরিবর্তনসমূহ", "Latest updates and changes")}
          </p>
        </div>
      </div>

      <Card className="p-5 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-0">
              {t("বর্তমান ভার্সন", "Current Version")}
            </Badge>
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {current.version}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">{current.date}</span>
        </div>
      </Card>

      {RELEASES.map((rel) => (
        <Card key={rel.version} className="p-5">
          <div className="flex items-baseline justify-between mb-3 pb-3 border-b">
            <h2 className="text-base font-semibold">v{rel.version}</h2>
            <span className="text-xs text-muted-foreground">{rel.date}</span>
          </div>
          <ul className="space-y-2.5">
            {rel.changes.map((c, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{t(c.bn, c.en)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
