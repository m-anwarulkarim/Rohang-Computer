import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useLanguage } from "@/contexts/LanguageContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

import { toast } from "sonner";
import { ArrowLeft, Upload, X, Loader2, Check, FolderOpen, Copy, EyeOff, Eye, Plus, Trash2 } from "lucide-react";
import { MediaPickerDialog } from "@/components/admin/MediaPickerDialog";
import { Switch } from "@/components/ui/switch";

const productSchema = z.object({
  name: z.string().min(1, "পণ্যের নাম আবশ্যক"),
  sku: z.string().min(1, "SKU আবশ্যক"),
  slug: z.string().optional(),
  category: z.string().optional(),
  short_description: z.string().optional(),
  regular_price: z.coerce.number().min(0, "মূল্য ০ বা তার বেশি হতে হবে"),
  offer_price: z.coerce.number().optional().nullable(),
  buying_price: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().int().min(0, "স্টক ০ বা তার বেশি হতে হবে"),
  full_description: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface Variation {
  id?: string;
  name: string;
  buying_price: number | null;
  selling_price: number;
  offer_price: number | null;
  image: string | null;
  note: string | null;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const isEdit = !!id;
  const backUrl = `/admin/products${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [productImage, setProductImage] = useState<string | null>(null);
  const [imageGallery, setImageGallery] = useState<string[]>([]);
  
  const [mainImagePickerOpen, setMainImagePickerOpen] = useState(false);
  const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);
  const [variationPickerIdx, setVariationPickerIdx] = useState<number | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  
  const [variations, setVariations] = useState<Variation[]>([]);

  const { data: availableCategories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      slug: "",
      category: "",
      short_description: "",
      regular_price: 0,
      offer_price: null,
      buying_price: null,
      stock: 0,
      full_description: "",
    },
  });

  useEffect(() => {
    if (isEdit) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id!)
      .single();

    if (error) {
      toast.error("পণ্য লোড করতে সমস্যা হয়েছে");
      return;
    }

    if (data) {
      form.reset({
        name: data.name,
        sku: data.sku,
        slug: data.slug || "",
        category: data.category || "",
        short_description: data.short_description || "",
        regular_price: data.regular_price,
        offer_price: data.offer_price,
        buying_price: data.buying_price,
        stock: data.stock ?? 0,
        full_description: data.full_description || "",
      });
      setProductImage(data.product_image);
      setImageGallery(data.image_gallery || []);
      setIsHidden((data as any).is_hidden || false);

      // Load variations
      const { data: vars } = await supabase
        .from("product_variations")
        .select("*")
        .eq("product_id", id!)
        .order("position");
      if (vars && vars.length > 0) {
        setVariations(vars.map(v => ({
          id: v.id,
          name: v.name,
          buying_price: v.buying_price,
          selling_price: v.selling_price,
          offer_price: (v as any).offer_price ?? null,
          image: (v as any).image ?? null,
          note: (v as any).note ?? null,
        })));
      }
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(fileName, file, { cacheControl: "31536000" });

    if (error) {
      toast.error("ছবি আপলোড করতে সমস্যা হয়েছে");
      return null;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleMainImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageLoading(true);
    const url = await uploadImage(file);
    if (url) setProductImage(url);
    setImageLoading(false);
  };

  const handleGalleryImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setImageLoading(true);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadImage(file);
      if (url) urls.push(url);
    }
    setImageGallery((prev) => [...prev, ...urls]);
    setImageLoading(false);
  };

  const removeGalleryImage = (index: number) => {
    setImageGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: ProductFormValues) => {
    // Validate offer price
    if (values.offer_price && values.offer_price > values.regular_price) {
      toast.error("অফার মূল্য রেগুলার মূল্যের চেয়ে বেশি হতে পারে না");
      return;
    }

    // Auto-remove offer price if same as regular
    let finalOfferPrice = values.offer_price || null;
    if (finalOfferPrice && finalOfferPrice === values.regular_price) {
      finalOfferPrice = null;
    }

    setLoading(true);

    const slugValue = values.slug?.trim() || null;

    const productData = {
      name: values.name,
      sku: values.sku,
      slug: slugValue,
      category: values.category || null,
      tag: null,
      short_description: values.short_description || null,
      regular_price: values.regular_price,
      offer_price: finalOfferPrice,
      buying_price: values.buying_price || null,
      stock: values.stock ?? 0,
      full_description: values.full_description || null,
      product_image: productImage,
      image_gallery: imageGallery.length > 0 ? imageGallery : null,
      is_hidden: isHidden,
    };

    let error;
    let productId = id;

    if (isEdit) {
      const { error: updateError, data: updated } = await supabase
        .from("products")
        .update(productData)
        .eq("id", id!)
        .select();
      error = updateError;
      if (!updateError && (!updated || updated.length === 0)) {
        setLoading(false);
        toast.error("আপডেট করা যায়নি। আপনি লগইন আছেন কিনা নিশ্চিত করুন।");
        return;
      }
    } else {
      const { data: inserted, error: insertErr } = await supabase.from("products").insert([productData]).select().single();
      error = insertErr;
      if (inserted) productId = inserted.id;
    }

    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    // Save variations
    if (productId) {
      // Delete existing variations
      await supabase.from("product_variations").delete().eq("product_id", productId);
      // Insert new ones
      if (variations.length > 0) {
        const varData = variations.map((v, i) => ({
          product_id: productId!,
          name: v.name,
          buying_price: v.buying_price,
          selling_price: v.selling_price,
          offer_price: v.offer_price,
          image: v.image,
          note: v.note,
          position: i,
        }));
        await supabase.from("product_variations").insert(varData);
      }
    }


    // Invalidate all product-related queries
    queryClient.invalidateQueries({ queryKey: ["shop-products"] });
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    queryClient.invalidateQueries({ queryKey: ["category-products"] });

    toast.success(isEdit ? "পণ্য আপডেট হয়েছে" : "পণ্য তৈরি হয়েছে");
    navigate(backUrl);
  };

  const handleDuplicate = async () => {
    if (!id) return;
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) {
      toast.error("পণ্য লোড করতে সমস্যা হয়েছে");
      return;
    }
    const { id: _id, created_at, updated_at, slug, sku, ...rest } = data;
    const newSku = sku + "-copy-" + Date.now().toString(36).slice(-4);
    const { data: newProduct, error: insertErr } = await supabase
      .from("products")
      .insert([{ ...rest, sku: newSku, slug: null, name: data.name + " (কপি)" }])
      .select()
      .single();
    if (insertErr) {
      toast.error(insertErr.message);
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["products"] });
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    toast.success("পণ্য ডুপ্লিকেট হয়েছে!");
    navigate(`/admin/products/edit/${newProduct.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(backUrl)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          {isEdit && (
            <>
              <div className="flex items-center gap-2">
                {isHidden ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-primary" />}
                <Switch checked={isHidden} onCheckedChange={setIsHidden} />
                <span className="text-xs text-muted-foreground">{isHidden ? t("লুকানো", "Hidden") : t("দৃশ্যমান", "Visible")}</span>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleDuplicate}>
                <Copy className="w-4 h-4 mr-1.5" />
                {t("ডুপ্লিকেট", "Duplicate")}
              </Button>
            </>
          )}
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("মৌলিক তথ্য", "Basic Info")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                   <FormLabel>{t("পণ্যের নাম", "Product Name")} *</FormLabel>
                  <FormControl><Input placeholder={t("পণ্যের নাম লিখুন", "Enter product name")} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="sku" render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU *</FormLabel>
                  <FormControl><Input placeholder="SKU কোড" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t("স্লাগ (URL)", "Slug (URL)")}</FormLabel>
                  <FormControl><Input placeholder={t("যেমন: watermelon-seed-hybrid (ফাঁকা রাখলে অটো তৈরি হবে)", "e.g. watermelon-seed-hybrid (auto-generated if empty)")} {...field} /></FormControl>
                  <p className="text-xs text-muted-foreground mt-1">{t("প্রোডাক্ট URL-এ ব্যবহৃত হবে: /product/your-slug", "Used in product URL: /product/your-slug")}</p>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem className="md:col-span-2">
                   <FormLabel>{t("ক্যাটাগরি", "Category")}</FormLabel>
                  <div className="flex flex-wrap gap-2 p-3 border border-border rounded-lg min-h-[48px]">
                    {availableCategories.map((cat) => {
                      const isSelected = field.value === cat.name;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => field.onChange(isSelected ? "" : cat.name)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            isSelected
                              ? "bg-secondary text-secondary-foreground border-secondary"
                              : "bg-muted text-muted-foreground border-border hover:border-secondary/50"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                          {cat.name}
                        </button>
                      );
                    })}
                    {availableCategories.length === 0 && (
                      <span className="text-xs text-muted-foreground">{t("কোনো ক্যাটাগরি পাওয়া যায়নি।", "No categories found.")}</span>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="short_description" render={({ field }) => (
                <FormItem className="md:col-span-2">
                   <FormLabel>{t("সংক্ষিপ্ত বিবরণ", "Short Description")}</FormLabel>
                  <FormControl><Textarea placeholder={t("পণ্যের সংক্ষিপ্ত বিবরণ", "Short product description")} rows={3} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("ছবি", "Images")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label>{t("প্রোডাক্ট ইমেজ", "Product Image")} *</Label>
                <div className="mt-2 flex items-center gap-4">
                  {productImage ? (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-border">
                      <img src={productImage} alt="Product" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setProductImage(null)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMainImagePickerOpen(true)}
                      className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors"
                    >
                      <FolderOpen className="w-6 h-6 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground mt-1">{t("ছবি নির্বাচন", "Select Image")}</span>
                    </button>
                  )}
                </div>
                <MediaPickerDialog
                  open={mainImagePickerOpen}
                  onOpenChange={setMainImagePickerOpen}
                  onSelect={(url) => setProductImage(url)}
                />
              </div>

              <div>
                <Label>{t("ইমেজ গ্যালারি (ঐচ্ছিক)", "Image Gallery (Optional)")}</Label>
                <div className="mt-2 flex flex-wrap gap-3">
                  {imageGallery.map((url, i) => (
                    <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-border">
                      <img src={url} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(i)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setGalleryPickerOpen(true)}
                    className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors"
                  >
                    <FolderOpen className="w-5 h-5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground mt-1">{t("যোগ করুন", "Add")}</span>
                  </button>
                </div>
                <MediaPickerDialog
                  open={galleryPickerOpen}
                  onOpenChange={setGalleryPickerOpen}
                  multiple
                  onSelect={(url) => setImageGallery((prev) => [...prev, url])}
                  onSelectMultiple={(urls) => setImageGallery((prev) => [...prev, ...urls])}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("মূল্য", "Pricing")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 grid-cols-2 md:grid-cols-4">
              <FormField control={form.control} name="regular_price" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("নিয়মিত মূল্য", "Regular Price")} *</FormLabel>
                  <FormControl><Input type="number" step="0.01" placeholder="০" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="offer_price" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("অফার মূল্য", "Offer Price")}</FormLabel>
                  <FormControl><Input type="number" step="0.01" placeholder="ঐচ্ছিক" {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="buying_price" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("ক্রয় মূল্য", "Buying Price")}</FormLabel>
                  <FormControl><Input type="number" step="0.01" placeholder="ঐচ্ছিক" {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stock" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("স্টক", "Stock")} *</FormLabel>
                  <FormControl><Input type="number" step="1" min="0" placeholder="০" {...field} value={field.value ?? 0} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Variations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span>{t("ভ্যারিয়েশন", "Variations")}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setVariations(prev => [...prev, { name: "", buying_price: null, selling_price: 0, offer_price: null, image: null, note: null }])}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {t("যোগ করুন", "Add")}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {t(
                  "ভ্যারিয়েশনের জন্য আলাদা ইনভয়েস রাখা হয় না। সব ভ্যারিয়েশন বেস প্রোডাক্টের ইনভয়েস ব্যবহার করবে।",
                  "Variations do not keep separate invoices. All variations use the base product invoice."
                )}
              </p>
              {variations.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">{t("কোনো ভ্যারিয়েশন নেই। প্রয়োজনে যোগ করুন।", "No variations. Add if needed.")}</p>
              )}
              {variations.map((v, idx) => (
                <div key={idx} className="p-3 rounded-lg border border-border bg-muted/30 space-y-2">
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <Label className="text-xs">{t("নাম", "Name")}</Label>
                      <Input
                        placeholder={t("যেমন: ৫০০ গ্রাম", "e.g. 500g")}
                        value={v.name}
                        onChange={(e) => {
                          const updated = [...variations];
                          updated[idx] = { ...updated[idx], name: e.target.value };
                          setVariations(updated);
                        }}
                      />
                    </div>
                    <div className="w-24">
                      <Label className="text-xs">{t("ক্রয় মূল্য", "Buy")}</Label>
                      <Input
                        type="number"
                        placeholder="ঐচ্ছিক"
                        value={v.buying_price ?? ""}
                        onChange={(e) => {
                          const updated = [...variations];
                          updated[idx] = { ...updated[idx], buying_price: e.target.value ? Number(e.target.value) : null };
                          setVariations(updated);
                        }}
                      />
                    </div>
                    <div className="w-24">
                      <Label className="text-xs">{t("বিক্রয় মূল্য", "Sell")}</Label>
                      <Input
                        type="number"
                        placeholder="০"
                        value={v.selling_price}
                        onChange={(e) => {
                          const updated = [...variations];
                          updated[idx] = { ...updated[idx], selling_price: Number(e.target.value) || 0 };
                          setVariations(updated);
                        }}
                      />
                    </div>
                    <div className="w-24">
                      <Label className="text-xs">{t("অফার মূল্য", "Offer")}</Label>
                      <Input
                        type="number"
                        placeholder="ঐচ্ছিক"
                        value={v.offer_price ?? ""}
                        onChange={(e) => {
                          const updated = [...variations];
                          updated[idx] = { ...updated[idx], offer_price: e.target.value ? Number(e.target.value) : null };
                          setVariations(updated);
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 text-destructive hover:bg-destructive/10"
                      onClick={() => setVariations(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <Label className="text-xs">{t("নোট/ট্যাগ", "Note/Tag")}</Label>
                      <Input
                        placeholder={t("যেমন: বিশেষ ছাড়, good deal", "e.g. Special offer")}
                        value={v.note ?? ""}
                        onChange={(e) => {
                          const updated = [...variations];
                          updated[idx] = { ...updated[idx], note: e.target.value || null };
                          setVariations(updated);
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Label className="text-xs">{t("ছবি", "Image")}</Label>
                      <div className="flex items-center gap-2 mt-1">
                        {v.image && (
                          <img src={v.image} alt="" className="w-9 h-9 rounded-md object-cover border border-border" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs"
                          onClick={() => setVariationPickerIdx(idx)}
                        >
                          <FolderOpen className="w-3.5 h-3.5 mr-1" />
                          {v.image ? t("পরিবর্তন", "Change") : t("সিলেক্ট", "Select")}
                        </Button>
                        {v.image && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => {
                              const updated = [...variations];
                              updated[idx] = { ...updated[idx], image: null };
                              setVariations(updated);
                            }}
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <MediaPickerDialog
            open={variationPickerIdx !== null}
            onOpenChange={(open) => { if (!open) setVariationPickerIdx(null); }}
            onSelect={(url) => {
              if (variationPickerIdx !== null) {
                const updated = [...variations];
                updated[variationPickerIdx] = { ...updated[variationPickerIdx], image: url };
                setVariations(updated);
              }
              setVariationPickerIdx(null);
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("বিস্তারিত বিবরণ (ঐচ্ছিক)", "Full Description (Optional)")}</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField control={form.control} name="full_description" render={({ field }) => (
                <FormItem>
                  <FormControl><Textarea placeholder={t("পণ্যের বিস্তারিত বিবরণ লিখুন...", "Write detailed product description...")} rows={8} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate(backUrl)}>
              {t("বাতিল", "Cancel")}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEdit ? t("আপডেট করুন", "Update") : t("পণ্য তৈরি করুন", "Create Product")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}