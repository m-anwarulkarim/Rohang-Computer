import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { z } from "zod";
import { MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { services, settings } from "@/data/rcContent";
import { supabase } from "@/integrations/supabase/client";
import { useUi } from "@/components/site/UiContext";

const schema = z.object({
  customer_name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z.string().trim().min(10, "Valid phone required").max(20),
  whatsapp: z.string().trim().max(20).optional().or(z.literal("")),
  service_name: z.string().trim().min(1, "Please select a service").max(100),
  quantity: z.string().trim().max(50).optional().or(z.literal("")),
  size: z.string().trim().max(50).optional().or(z.literal("")),
  has_design: z.boolean(),
  delivery_location: z.string().trim().max(200).optional().or(z.literal("")),
  instructions: z.string().trim().max(1000).optional().or(z.literal("")),
});

type FormState = z.infer<typeof schema>;

export default function OrderPage() {
  const { lang } = useUi();
  const bn = lang === "bn";
  const [params] = useSearchParams();
  const initialService = params.get("service") ?? "";

  const [form, setForm] = useState<FormState>({
    customer_name: "",
    phone: "",
    whatsapp: "",
    service_name: initialService,
    quantity: "",
    size: "",
    has_design: false,
    delivery_location: "",
    instructions: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const buildWhatsappText = () =>
    [
      `*New Order Request — Rohang Computer*`,
      `Name: ${form.customer_name}`,
      `Phone: ${form.phone}`,
      form.whatsapp ? `WhatsApp: ${form.whatsapp}` : "",
      `Service: ${form.service_name}`,
      form.quantity ? `Quantity: ${form.quantity}` : "",
      form.size ? `Size: ${form.size}` : "",
      `Has Design: ${form.has_design ? "Yes" : "No"}`,
      form.delivery_location ? `Delivery: ${form.delivery_location}` : "",
      form.instructions ? `Notes: ${form.instructions}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(bn ? "অনুগ্রহ করে ফর্ম যাচাই করুন" : parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await (supabase as any).from("rc_orders").insert(parsed.data);
      if (error) throw error;
      toast.success(bn ? "অর্ডার পাঠানো হয়েছে! আমরা শীঘ্রই যোগাযোগ করবো।" : "Order submitted! We'll contact you shortly.");
      setForm({
        customer_name: "",
        phone: "",
        whatsapp: "",
        service_name: "",
        quantity: "",
        size: "",
        has_design: false,
        delivery_location: "",
        instructions: "",
      });
    } catch (err: any) {
      toast.error(`${bn ? "জমা দিতে ব্যর্থ" : "Submission failed"}: ${err?.message ?? (bn ? "আবার চেষ্টা করুন অথবা WhatsApp ব্যবহার করুন।" : "Please try again or use WhatsApp.")}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsapp = () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(bn ? "প্রয়োজনীয় ঘরগুলো পূরণ করুন" : parsed.error.issues[0]?.message ?? "Please fill required fields");
      return;
    }
    const url = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(buildWhatsappText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div>
      <section className="bg-gradient-paper border-b border-border">
        <div className="container-page py-12 md:py-16 text-center max-w-3xl">
          <div className="text-sm font-semibold text-primary mb-2">{bn ? "অর্ডার / কোটেশন" : "Order / Quotation"}</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-3">{bn ? "অর্ডার করুন" : "Place Your Order"}</h1>
          <p className="text-muted-foreground">{bn ? "নিচের ফর্মটি পূরণ করুন, আমরা আপনার অর্ডার ও কোটেশন কনফার্ম করতে যোগাযোগ করবো।" : "Fill the form below and we'll contact you to confirm your order and quotation."}</p>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container-page max-w-3xl">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-card space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">{bn ? "আপনার নাম *" : "Your Name *"}</Label>
                <Input id="name" value={form.customer_name} onChange={(e) => update("customer_name", e.target.value)} placeholder={bn ? "পুরো নাম" : "Your full name"} />
              </div>
              <div>
                <Label htmlFor="phone">{bn ? "ফোন *" : "Phone *"}</Label>
                <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <Label htmlFor="wa">{bn ? "হোয়াটসঅ্যাপ (ঐচ্ছিক)" : "WhatsApp (optional)"}</Label>
                <Input id="wa" value={form.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <Label htmlFor="service">{bn ? "সেবা *" : "Service *"}</Label>
                <select
                  id="service"
                  value={form.service_name}
                  onChange={(e) => update("service_name", e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">{bn ? "সেবা নির্বাচন করুন" : "Select a service"}</option>
                  {services.map((s) => <option key={s.slug} value={s.name}>{bn ? s.nameBn : s.name}</option>)}
                  <option value="Other">{bn ? "অন্যান্য / কাস্টম" : "Other / Custom"}</option>
                </select>
              </div>
              <div>
                <Label htmlFor="qty">{bn ? "পরিমাণ" : "Quantity"}</Label>
                <Input id="qty" value={form.quantity} onChange={(e) => update("quantity", e.target.value)} placeholder={bn ? "যেমন: ১০০ পিস" : "e.g. 100 pcs"} />
              </div>
              <div>
                <Label htmlFor="size">{bn ? "সাইজ / ভ্যারিয়েন্ট" : "Size / Variant"}</Label>
                <Input id="size" value={form.size} onChange={(e) => update("size", e.target.value)} placeholder={bn ? "যেমন: A4, লার্জ" : "e.g. A4, Large, etc."} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="loc">{bn ? "ডেলিভারি ঠিকানা" : "Delivery Location"}</Label>
                <Input id="loc" value={form.delivery_location} onChange={(e) => update("delivery_location", e.target.value)} placeholder={bn ? "ঠিকানা বা পিকআপ" : "Address or pickup"} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="notes">{bn ? "বিশেষ নির্দেশনা" : "Special Instructions"}</Label>
                <Textarea id="notes" value={form.instructions} onChange={(e) => update("instructions", e.target.value)} rows={4} placeholder={bn ? "ডিজাইন বিস্তারিত, ডেডলাইন ইত্যাদি জানান" : "Anything we should know — design details, deadline, etc."} />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  id="hasdesign"
                  type="checkbox"
                  checked={form.has_design}
                  onChange={(e) => update("has_design", e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <Label htmlFor="hasdesign" className="cursor-pointer">{bn ? "আমার রেডি ডিজাইন আছে (WhatsApp / Messenger-এ পাঠাবো)" : "I have a ready design (will share via WhatsApp / Messenger)"}</Label>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" size="lg" disabled={submitting}>
                <Send className="h-4 w-4" /> {submitting ? (bn ? "জমা হচ্ছে…" : "Submitting…") : (bn ? "অর্ডার পাঠান" : "Submit Order Request")}
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={handleWhatsapp}>
                <MessageCircle className="h-4 w-4 text-green-600" /> {bn ? "হোয়াটসঅ্যাপে পাঠান" : "Send to WhatsApp"}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              {bn ? "জমা দিলে আপনি সম্মত হচ্ছেন যে রোহাং কম্পিউটার উপরের নম্বরে আপনার সাথে যোগাযোগ করবে।" : "By submitting, you agree to be contacted by Rohang Computer at the phone number above."}
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
