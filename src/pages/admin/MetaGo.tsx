import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Eye, ShoppingCart, Megaphone, MessageSquare, ChevronRight, Loader2 } from "lucide-react";
import { PixelDialog } from "@/components/admin/TrackingDialog";
import { MetaAdsApiDialog } from "@/components/admin/MetaAdsApiDialog";
import { useNavigate } from "react-router-dom";

interface MetaCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  status?: "active" | "inactive";
  onClick: () => void;
  badge?: string;
}

function MetaCard({ icon: Icon, title, description, status, onClick, badge }: MetaCardProps) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30 group"
      onClick={onClick}
    >
      <CardContent className="p-4 flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {status && (
              <Badge variant={status === "active" ? "default" : "secondary"} className="text-[10px] px-1.5 py-0">
                {status === "active" ? "Active" : "Inactive"}
              </Badge>
            )}
            {badge && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">
                {badge}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
      </CardContent>
    </Card>
  );
}

export default function MetaGo() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [pixelOpen, setPixelOpen] = useState(false);
  const [metaAdsOpen, setMetaAdsOpen] = useState(false);

  const { data: statuses, isLoading } = useQuery({
    queryKey: ["meta-go-statuses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("key")
        .in("key", ["meta_pixel_id", "meta_capi_token", "meta_ads_access_token", "meta_ad_account_id"]);
      if (error) throw error;
      const keys = new Set(data?.map((r) => r.key) || []);
      return {
        pixel: keys.has("meta_pixel_id") ? "active" as const : "inactive" as const,
        capi: keys.has("meta_capi_token") ? "active" as const : "inactive" as const,
        ads: keys.has("meta_ads_access_token") && keys.has("meta_ad_account_id") ? "active" as const : "inactive" as const,
      };
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tracking Section */}
      <div>
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
          {t("ট্র্যাকিং ও কনভার্সন", "Tracking & Conversions")}
        </h3>
        <div className="space-y-2">
          <MetaCard
            icon={Eye}
            title={t("Meta Pixel ও Conversions API", "Meta Pixel & Conversions API")}
            description={t("ফেসবুক পিক্সেল ও সার্ভার-সাইড ট্র্যাকিং (Purchase, AddToCart, InitiateCheckout)", "Facebook Pixel & server-side tracking (Purchase, AddToCart, InitiateCheckout)")}
            status={statuses?.pixel}
            onClick={() => setPixelOpen(true)}
            badge={statuses?.capi === "active" ? "CAPI ✓" : undefined}
          />
        </div>
      </div>

      {/* Ads Section */}
      <div>
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
          {t("অ্যাডভার্টাইজিং", "Advertising")}
        </h3>
        <div className="space-y-2">
          <MetaCard
            icon={Megaphone}
            title={t("Meta Ads API", "Meta Ads API")}
            description={t("ক্যাম্পেইন পারফর্মেন্স ডাটা — Spend, Impressions, Clicks, CTR, Conversions", "Campaign performance data — Spend, Impressions, Clicks, CTR, Conversions")}
            status={statuses?.ads}
            onClick={() => setMetaAdsOpen(true)}
          />
        </div>
      </div>

      {/* Commerce Section */}
      <div>
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
          {t("কমার্স", "Commerce")}
        </h3>
        <div className="space-y-2">
          <MetaCard
            icon={ShoppingCart}
            title={t("Meta Catalog / Product Feed", "Meta Catalog / Product Feed")}
            description={t("প্রোডাক্ট ক্যাটালগ মেটাতে সিঙ্ক করুন — ডাইনামিক অ্যাডের জন্য", "Sync product catalog to Meta — for dynamic ads")}
            onClick={() => {}}
            badge={t("শীঘ্রই আসছে", "Coming Soon")}
          />
        </div>
      </div>

      <PixelDialog open={pixelOpen} onOpenChange={setPixelOpen} />
      <MetaAdsApiDialog open={metaAdsOpen} onOpenChange={setMetaAdsOpen} />
    </div>
  );
}
