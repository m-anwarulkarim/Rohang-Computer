import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

interface PlaceholderPageProps {
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
}

export default function PlaceholderPage({ title, titleEn, description, descriptionEn }: PlaceholderPageProps) {
  const { t } = useLanguage();
  const displayTitle = titleEn ? t(title, titleEn) : title;
  const displayDesc = description && descriptionEn ? t(description, descriptionEn) : description;

  return (
    <div className="space-y-4">
      <Card className="border-border border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Construction className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="font-display text-lg font-semibold text-foreground mb-2">
            {displayTitle} - {t("শীঘ্রই আসছে", "Coming Soon")}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md">
            {t("এই সেকশনটি তৈরি হচ্ছে। খুব শীঘ্রই সম্পূর্ণ ফিচার পাবেন।", "This section is under development. Full features coming soon.")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
