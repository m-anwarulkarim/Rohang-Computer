import { useState } from "react";
import { z } from "zod";
import { Facebook, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { settings } from "@/data/rcContent";
import { supabase } from "@/integrations/supabase/client";
import { useUi } from "@/components/site/UiContext";

const schema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(20),
  service: z.string().trim().max(100).optional().or(z.literal("")),
  details: z.string().trim().min(5).max(1000),
});

export default function ContactPage() {
  const { lang } = useUi();
  const bn = lang === "bn";
  const [form, setForm] = useState({ customer_name: "", phone: "", service: "", details: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(bn ? "ফর্ম যাচাই করুন" : parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await (supabase as any).from("rc_quotations").insert(parsed.data);
      if (error) throw error;
      toast.success(bn ? "মেসেজ পাঠানো হয়েছে! আমরা শীঘ্রই যোগাযোগ করবো।" : "Message sent! We'll get back to you soon.");
      setForm({ customer_name: "", phone: "", service: "", details: "" });
    } catch (err: any) {
      toast.error(`${bn ? "ব্যর্থ" : "Failed"}: ${err?.message ?? (bn ? "আবার চেষ্টা করুন।" : "Please try again.")}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-gradient-paper border-b border-border">
        <div className="container-page py-12 md:py-16 text-center max-w-3xl">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "যোগাযোগ" : "Contact"}</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-3">{bn ? "আমাদের সাথে যোগাযোগ করুন" : "Get in Touch"}</h1>
          <p className="text-muted-foreground">{bn ? "কল, মেসেজ বা সরাসরি দোকানে আসুন। প্রিন্টিং প্রয়োজনে আমরা সাহায্য করতে প্রস্তুত।" : "Call, message or visit us. We're happy to help with your printing needs."}</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container-page grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-card flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0"><Phone className="h-5 w-5" /></div>
              <div>
                <div className="font-display font-bold">{bn ? "ফোন" : "Phone"}</div>
                <a href={`tel:${settings.phone}`} className="block text-muted-foreground hover:text-primary">{settings.phone}</a>
                <a href={`tel:${settings.altPhone}`} className="block text-muted-foreground hover:text-primary">{settings.altPhone}</a>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-card flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-green-500/10 text-green-600 flex items-center justify-center shrink-0"><MessageCircle className="h-5 w-5" /></div>
              <div>
                <div className="font-display font-bold">WhatsApp & Messenger</div>
                <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="block text-muted-foreground hover:text-primary">WhatsApp: {settings.phone}</a>
                <a href={settings.messengerUrl} target="_blank" rel="noopener noreferrer" className="block text-muted-foreground hover:text-primary">Messenger</a>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-card flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-secondary/20 text-secondary-foreground flex items-center justify-center shrink-0"><Mail className="h-5 w-5" /></div>
              <div>
                <div className="font-display font-bold">{bn ? "ইমেইল" : "Email"}</div>
                <a href={`mailto:${settings.email}`} className="text-muted-foreground hover:text-primary break-all">{settings.email}</a>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-card flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0"><MapPin className="h-5 w-5" /></div>
              <div>
                <div className="font-display font-bold">{bn ? "ঠিকানা" : "Location"}</div>
                <div className="text-muted-foreground">{bn ? settings.addressBn : settings.address}</div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-card flex gap-4">
              <div className="h-11 w-11 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0"><Facebook className="h-5 w-5" /></div>
              <div>
                <div className="font-display font-bold">Facebook</div>
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">{bn ? settings.businessNameBn : settings.businessName}</a>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-card space-y-4 h-fit">
            <h2 className="font-display text-xl font-extrabold">{bn ? "আমাদের মেসেজ পাঠান" : "Send us a message"}</h2>
            <div>
              <Label htmlFor="cname">{bn ? "আপনার নাম *" : "Your Name *"}</Label>
              <Input id="cname" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="cphone">{bn ? "ফোন *" : "Phone *"}</Label>
              <Input id="cphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <Label htmlFor="csrv">{bn ? "কোন সেবায় আগ্রহী" : "Service interested in"}</Label>
              <Input id="csrv" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} placeholder={bn ? "যেমন: বিয়ের কার্ড" : "e.g. Wedding invitation"} />
            </div>
            <div>
              <Label htmlFor="cdetails">{bn ? "মেসেজ *" : "Message *"}</Label>
              <Textarea id="cdetails" rows={5} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder={bn ? "আপনার প্রয়োজনের কথা লিখুন..." : "Tell us what you need..."} />
            </div>
            <Button type="submit" size="lg" disabled={submitting}>
              <Send className="h-4 w-4" /> {submitting ? (bn ? "পাঠানো হচ্ছে…" : "Sending…") : (bn ? "মেসেজ পাঠান" : "Send Message")}
            </Button>
          </form>
        </div>

        <div className="container-page mt-10">
          <div className="rounded-2xl overflow-hidden border border-border shadow-card">
            <iframe
              title="Rohang Computer Location"
              src="https://www.google.com/maps?q=Balukhali,Ukhiya,Cox's+Bazar&output=embed"
              className="w-full h-72"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
