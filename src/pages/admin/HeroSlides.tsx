import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  gradient: string;
  position: number;
  is_active: boolean;
}

const GRADIENT_PRESETS = [
  { label: "সবুজ", value: "from-emerald-600/90 to-green-500/70" },
  { label: "গোলাপি", value: "from-pink-600/90 to-rose-500/70" },
  { label: "কমলা", value: "from-orange-600/90 to-amber-500/70" },
  { label: "নীল", value: "from-blue-600/90 to-sky-500/70" },
  { label: "বেগুনি", value: "from-purple-600/90 to-fuchsia-500/70" },
  { label: "কালো", value: "from-slate-900/80 to-slate-700/60" },
];

export default function HeroSlides() {
  const qc = useQueryClient();
  const { data: slides, isLoading } = useQuery({
    queryKey: ["admin-hero-slides"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hero_slides")
        .select("*")
        .order("position", { ascending: true });
      if (error) throw error;
      return data as HeroSlide[];
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-hero-slides"] });
    qc.invalidateQueries({ queryKey: ["hero-slides"] });
  };

  const addSlide = async () => {
    const maxPos = (slides || []).reduce((m, s) => Math.max(m, s.position), 0);
    const { error } = await supabase.from("hero_slides").insert({
      title: "নতুন স্লাইড",
      subtitle: "সাবটাইটেল লিখুন",
      cta: "দেখুন",
      href: "/",
      image: "/placeholder.svg",
      gradient: GRADIENT_PRESETS[0].value,
      position: maxPos + 1,
      is_active: true,
    });
    if (error) return toast.error(error.message);
    toast.success("স্লাইড যোগ হয়েছে");
    refresh();
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">হিরো স্লাইডার</h1>
          <p className="text-sm text-muted-foreground">হোম পেজের ব্যানার ছবি ও লেখা পরিবর্তন করুন</p>
        </div>
        <Button onClick={addSlide}><Plus className="w-4 h-4 mr-1" /> নতুন স্লাইড</Button>
      </div>

      {!slides?.length ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">কোনো স্লাইড নেই। উপরে "নতুন স্লাইড" বাটন চাপুন।</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {slides.map((s, idx) => (
            <SlideEditor key={s.id} slide={s} onChange={refresh} isFirst={idx === 0} isLast={idx === slides.length - 1} allSlides={slides} />
          ))}
        </div>
      )}
    </div>
  );
}

function SlideEditor({ slide, onChange, isFirst, isLast, allSlides }: {
  slide: HeroSlide; onChange: () => void; isFirst: boolean; isLast: boolean; allSlides: HeroSlide[];
}) {
  const [local, setLocal] = useState<HeroSlide>(slide);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("hero_slides").update({
      title: local.title,
      subtitle: local.subtitle,
      cta: local.cta,
      href: local.href,
      image: local.image,
      gradient: local.gradient,
      is_active: local.is_active,
    }).eq("id", local.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("সেভ হয়েছে");
    onChange();
  };

  const remove = async () => {
    if (!confirm("এই স্লাইড মুছে ফেলবেন?")) return;
    const { error } = await supabase.from("hero_slides").delete().eq("id", local.id);
    if (error) return toast.error(error.message);
    toast.success("মুছে ফেলা হয়েছে");
    onChange();
  };

  const move = async (dir: -1 | 1) => {
    const sorted = [...allSlides].sort((a, b) => a.position - b.position);
    const i = sorted.findIndex((x) => x.id === local.id);
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const a = sorted[i], b = sorted[j];
    const { error: e1 } = await supabase.from("hero_slides").update({ position: b.position }).eq("id", a.id);
    const { error: e2 } = await supabase.from("hero_slides").update({ position: a.position }).eq("id", b.id);
    if (e1 || e2) return toast.error((e1 || e2)!.message);
    onChange();
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Preview */}
          <div className="relative h-48 rounded-lg overflow-hidden bg-muted">
            <img src={local.image || "/placeholder.svg"} alt="" className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")} />
            <div className={`absolute inset-0 bg-gradient-to-r ${local.gradient}`} />
            <div className="relative z-10 h-full flex flex-col justify-center px-4 max-w-sm">
              <p className="text-white font-bold text-lg leading-tight drop-shadow">{local.title}</p>
              <p className="text-white/90 text-xs mt-1 line-clamp-2">{local.subtitle}</p>
              {local.cta && <span className="mt-2 inline-flex w-fit bg-white text-primary text-xs font-semibold px-3 py-1 rounded-full">{local.cta}</span>}
            </div>
          </div>

          {/* Form */}
          <div className="space-y-2">
            <div>
              <Label className="text-xs">টাইটেল</Label>
              <Input value={local.title} onChange={(e) => setLocal({ ...local, title: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">সাবটাইটেল</Label>
              <Textarea value={local.subtitle} rows={2} onChange={(e) => setLocal({ ...local, subtitle: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">বাটন লেখা</Label>
                <Input value={local.cta} onChange={(e) => setLocal({ ...local, cta: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">বাটন লিঙ্ক</Label>
                <Input value={local.href} onChange={(e) => setLocal({ ...local, href: e.target.value })} placeholder="/shop/..." />
              </div>
            </div>
            <div>
              <Label className="text-xs">ছবির URL</Label>
              <Input value={local.image} onChange={(e) => setLocal({ ...local, image: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <Label className="text-xs">গ্রেডিয়েন্ট রঙ</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setLocal({ ...local, gradient: g.value })}
                    className={`px-2.5 py-1 text-xs rounded-md border bg-gradient-to-r ${g.value} text-white ${local.gradient === g.value ? "ring-2 ring-primary" : ""}`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch checked={local.is_active} onCheckedChange={(v) => setLocal({ ...local, is_active: v })} />
              <span className="text-xs">{local.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
            </div>
            <Button size="sm" variant="outline" onClick={() => move(-1)} disabled={isFirst}><ArrowUp className="w-3.5 h-3.5" /></Button>
            <Button size="sm" variant="outline" onClick={() => move(1)} disabled={isLast}><ArrowDown className="w-3.5 h-3.5" /></Button>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="destructive" onClick={remove}><Trash2 className="w-3.5 h-3.5 mr-1" /> মুছুন</Button>
            <Button size="sm" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-1" />} সেভ
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
