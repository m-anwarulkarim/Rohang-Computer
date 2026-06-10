// Rohang Computer — static content (services, gallery, FAQ, settings)

export const settings = {
  businessName: "Rohang Computer",
  businessNameBn: "রোহাং কম্পিউটার",
  tagline: "Printing Service · Graphic Design · Custom Product Order",
  taglineBn: "প্রিন্টিং সার্ভিস · গ্রাফিক ডিজাইন · কাস্টম প্রোডাক্ট অর্ডার",
  phone: "+8801306147715",
  altPhone: "+8801906760201",
  whatsapp: "8801306147715",
  messengerUrl: "https://m.me/rohangcomputer",
  email: "rohangict@gmail.com",
  address: "Balukhali, Ukhiya, Cox's Bazar",
  addressBn: "বালুখালী, উখিয়া, কক্সবাজার",
  facebookUrl: "https://facebook.com/rohangcomputer",
};

export type ServiceCategory =
  | "Wedding & Event"
  | "Office & Institution"
  | "Gift & Custom"
  | "Award & Branding";

export const categoryBn: Record<ServiceCategory, string> = {
  "Wedding & Event": "বিয়ে ও অনুষ্ঠান",
  "Office & Institution": "অফিস ও প্রতিষ্ঠান",
  "Gift & Custom": "গিফট ও কাস্টম",
  "Award & Branding": "অ্যাওয়ার্ড ও ব্র্যান্ডিং",
};

export type Service = {
  slug: string;
  name: string;
  nameBn: string;
  category: ServiceCategory;
  shortDesc: string;
  shortDescBn: string;
  longDesc: string;
  longDescBn: string;
  emoji: string;
  isFeatured?: boolean;
  options?: string[];
  optionsBn?: string[];
  priceFrom?: number;
};

export const services: Service[] = [
  {
    slug: "printed-hand-fan",
    name: "Printed Hand Fan",
    nameBn: "প্রিন্টেড হাতপাখা",
    category: "Wedding & Event",
    shortDesc: "Custom printed hand fan for wedding, school, madrasa programs and shop promotion.",
    shortDescBn: "বিয়ে, স্কুল, মাদ্রাসার অনুষ্ঠান ও দোকান প্রোমোশনের জন্য কাস্টম প্রিন্টেড হাতপাখা।",
    longDesc:
      "Stay cool in hot weather with our custom printed hand fans. Perfect for wedding programs, school and madrasa programs, shop promotion and personal design printing. High-quality print on durable card stock with smooth handle.",
    longDescBn:
      "গরমে স্বস্তি দিতে আমাদের কাস্টম প্রিন্টেড হাতপাখা। বিয়ে, স্কুল ও মাদ্রাসার অনুষ্ঠান, দোকান প্রোমোশন এবং ব্যক্তিগত ডিজাইন প্রিন্টের জন্য পারফেক্ট। মজবুত কার্ড স্টকে উচ্চ মানের প্রিন্ট, মসৃণ হাতল।",
    emoji: "🪭",
    isFeatured: true,
    priceFrom: 15,
    options: ["Single side print", "Double side print", "Bulk discount 100+ pcs", "Custom design"],
    optionsBn: ["এক পাশে প্রিন্ট", "দুই পাশে প্রিন্ট", "১০০+ পিসে বাল্ক ডিসকাউন্ট", "কাস্টম ডিজাইন"],
  },
  {
    slug: "wedding-invitation",
    name: "Wedding Invitation",
    nameBn: "বিয়ের কার্ড",
    category: "Wedding & Event",
    shortDesc: "Elegant wedding invitation cards with custom design.",
    shortDescBn: "কাস্টম ডিজাইনের সুন্দর বিয়ের নিমন্ত্রণ কার্ড।",
    longDesc:
      "Beautiful, premium wedding invitation cards with custom design — Bangla, English or both. Multiple paper finishes, gold/silver foil and embossing available.",
    longDescBn:
      "কাস্টম ডিজাইনে সুন্দর ও প্রিমিয়াম বিয়ের কার্ড — বাংলা, ইংরেজি বা উভয় ভাষায়। বিভিন্ন পেপার ফিনিশ, গোল্ড/সিলভার ফয়েল ও এম্বসিং পাওয়া যায়।",
    emoji: "💍",
    priceFrom: 25,
    options: ["Standard card", "Premium folded card", "Gold/Silver foil", "Custom envelope"],
    optionsBn: ["স্ট্যান্ডার্ড কার্ড", "প্রিমিয়াম ফোল্ডেড কার্ড", "গোল্ড/সিলভার ফয়েল", "কাস্টম খাম"],
  },
  {
    slug: "program-card",
    name: "Program & Invitation Card",
    nameBn: "প্রোগ্রাম ও নিমন্ত্রণ কার্ড",
    category: "Wedding & Event",
    shortDesc: "Event program cards and invitation items for any occasion.",
    shortDescBn: "যেকোনো অনুষ্ঠানের প্রোগ্রাম কার্ড ও নিমন্ত্রণ আইটেম।",
    longDesc: "Print custom program cards for any wedding, school or community event with professional design.",
    longDescBn: "বিয়ে, স্কুল বা সামাজিক অনুষ্ঠানের জন্য প্রফেশনাল ডিজাইনে কাস্টম প্রোগ্রাম কার্ড প্রিন্ট।",
    emoji: "✉️",
    priceFrom: 12,
  },
  {
    slug: "id-card-pvc",
    name: "ID Card (PVC)",
    nameBn: "আইডি কার্ড (পিভিসি)",
    category: "Office & Institution",
    shortDesc: "Durable plastic PVC ID cards for offices, schools and madrasas.",
    shortDescBn: "অফিস, স্কুল ও মাদ্রাসার জন্য মজবুত প্লাস্টিক পিভিসি আইডি কার্ড।",
    longDesc:
      "Long-lasting plastic PVC ID cards with HD photo printing. Perfect for schools, madrasas, NGOs, offices and events. Bulk order available with discount.",
    longDescBn:
      "এইচডি ফটো প্রিন্টে দীর্ঘস্থায়ী প্লাস্টিক পিভিসি আইডি কার্ড। স্কুল, মাদ্রাসা, এনজিও, অফিস ও অনুষ্ঠানের জন্য পারফেক্ট। বাল্ক অর্ডারে ডিসকাউন্ট।",
    emoji: "🪪",
    priceFrom: 50,
    options: ["Single side PVC", "Double side PVC", "With chip / barcode", "Bulk discount"],
    optionsBn: ["এক পাশে পিভিসি", "দুই পাশে পিভিসি", "চিপ / বারকোডসহ", "বাল্ক ডিসকাউন্ট"],
  },
  {
    slug: "id-card-ribbon",
    name: "ID Card Ribbon (Lanyard)",
    nameBn: "আইডি কার্ড রিবন (ল্যানিয়ার্ড)",
    category: "Office & Institution",
    shortDesc: "Custom printed ribbon / lanyard for ID cards.",
    shortDescBn: "আইডি কার্ডের জন্য কাস্টম প্রিন্টেড রিবন / ল্যানিয়ার্ড।",
    longDesc: "Branded lanyards with custom print, available in multiple colors and widths.",
    longDescBn: "কাস্টম প্রিন্টে ব্র্যান্ডেড ল্যানিয়ার্ড, একাধিক রং ও সাইজে পাওয়া যায়।",
    emoji: "🎗️",
    priceFrom: 35,
  },
  {
    slug: "certificate-frame",
    name: "Certificate Frame",
    nameBn: "সার্টিফিকেট ফ্রেম",
    category: "Office & Institution",
    shortDesc: "Premium framing for certificates with glass and matte options.",
    shortDescBn: "গ্লাস ও ম্যাট অপশনসহ প্রিমিয়াম সার্টিফিকেট ফ্রেম।",
    longDesc:
      "Quality wooden and synthetic frames for certificates with glass cover. Multiple sizes and finishes available — perfect for schools, madrasas and offices.",
    longDescBn:
      "গ্লাস কভারসহ মানসম্পন্ন কাঠ ও সিন্থেটিক সার্টিফিকেট ফ্রেম। স্কুল, মাদ্রাসা ও অফিসের জন্য একাধিক সাইজ ও ফিনিশ।",
    emoji: "🖼️",
    priceFrom: 250,
  },
  {
    slug: "school-madrasa-printing",
    name: "School & Madrasa Program Printing",
    nameBn: "স্কুল ও মাদ্রাসা প্রোগ্রাম প্রিন্টিং",
    category: "Office & Institution",
    shortDesc: "Full print package for school and madrasa programs.",
    shortDescBn: "স্কুল ও মাদ্রাসার অনুষ্ঠানের জন্য পূর্ণাঙ্গ প্রিন্ট প্যাকেজ।",
    longDesc:
      "Program banners, invitation cards, ID cards, certificates and souvenir items — a complete printing package for school and madrasa events.",
    longDescBn:
      "প্রোগ্রাম ব্যানার, নিমন্ত্রণ কার্ড, আইডি কার্ড, সার্টিফিকেট ও স্মারক আইটেম — স্কুল ও মাদ্রাসার অনুষ্ঠানের সম্পূর্ণ প্রিন্ট প্যাকেজ।",
    emoji: "🏫",
    priceFrom: 500,
  },
  {
    slug: "mug-printing",
    name: "Mug Printing",
    nameBn: "মগ প্রিন্টিং",
    category: "Gift & Custom",
    shortDesc: "Custom printed mugs — photo, logo or any design.",
    shortDescBn: "কাস্টম প্রিন্টেড মগ — ছবি, লোগো বা যেকোনো ডিজাইন।",
    longDesc:
      "High-quality sublimation mug printing with your photo, logo or any custom design. White, magic colour-change, and inside-colour mugs available.",
    longDescBn:
      "উচ্চ মানের সাবলিমেশন মগ প্রিন্টে আপনার ছবি, লোগো বা যেকোনো কাস্টম ডিজাইন। সাদা, ম্যাজিক কালার-চেঞ্জ ও ইনসাইড-কালার মগ।",
    emoji: "☕",
    priceFrom: 250,
    options: ["White mug", "Magic mug (heat reveal)", "Inside-color mug", "Couple set"],
    optionsBn: ["সাদা মগ", "ম্যাজিক মগ (হিট রিভিল)", "ইনসাইড কালার মগ", "কাপল সেট"],
  },
  {
    slug: "tshirt-printing",
    name: "T-shirt Printing",
    nameBn: "টি-শার্ট প্রিন্টিং",
    category: "Gift & Custom",
    shortDesc: "Custom T-shirt printing for events, teams and personal use.",
    shortDescBn: "অনুষ্ঠান, টিম ও ব্যক্তিগত ব্যবহারের জন্য কাস্টম টি-শার্ট প্রিন্ট।",
    longDesc:
      "Sublimation and heat-press T-shirt printing. Single piece to bulk team orders. Round neck, polo, half / full sleeve in many colors.",
    longDescBn:
      "সাবলিমেশন ও হিট-প্রেস টি-শার্ট প্রিন্ট। এক পিস থেকে বাল্ক টিম অর্ডার। রাউন্ড নেক, পোলো, হাফ / ফুল স্লিভ অনেক রঙে।",
    emoji: "👕",
    priceFrom: 350,
    options: ["Single piece", "Team / event bulk", "Polo / round neck", "Photo print"],
    optionsBn: ["এক পিস", "টিম / ইভেন্ট বাল্ক", "পোলো / রাউন্ড নেক", "ফটো প্রিন্ট"],
  },
  {
    slug: "keychain-printing",
    name: "Keychain Printing",
    nameBn: "কী-চেইন প্রিন্টিং",
    category: "Gift & Custom",
    shortDesc: "Custom printed keychains for gifts, events and promotions.",
    shortDescBn: "গিফট, অনুষ্ঠান ও প্রোমোশনের জন্য কাস্টম প্রিন্টেড কী-চেইন।",
    longDesc: "Acrylic and metal keychains with custom photo or logo print.",
    longDescBn: "কাস্টম ছবি বা লোগো প্রিন্টে অ্যাক্রিলিক ও মেটাল কী-চেইন।",
    emoji: "🔑",
    priceFrom: 60,
  },
  {
    slug: "crest-design",
    name: "Crest Design",
    nameBn: "ক্রেস্ট ডিজাইন",
    category: "Award & Branding",
    shortDesc: "Custom crest design for awards, recognition and ceremonies.",
    shortDescBn: "অ্যাওয়ার্ড, স্বীকৃতি ও অনুষ্ঠানের জন্য কাস্টম ক্রেস্ট ডিজাইন।",
    longDesc:
      "Premium acrylic and wooden crests with engraving, full-color print and metallic plate options. Perfect for awards, recognition and farewell ceremonies.",
    longDescBn:
      "এনগ্রেভিং, ফুল-কালার প্রিন্ট ও মেটালিক প্লেট অপশনসহ প্রিমিয়াম অ্যাক্রিলিক ও কাঠের ক্রেস্ট। অ্যাওয়ার্ড, স্বীকৃতি ও বিদায় অনুষ্ঠানের জন্য পারফেক্ট।",
    emoji: "🏅",
    priceFrom: 400,
  },
  {
    slug: "trophy",
    name: "Trophy",
    nameBn: "ট্রফি",
    category: "Award & Branding",
    shortDesc: "Premium trophies for sports, cultural and academic events.",
    shortDescBn: "খেলাধুলা, সাংস্কৃতিক ও একাডেমিক অনুষ্ঠানের জন্য প্রিমিয়াম ট্রফি।",
    longDesc: "Wide range of trophy sizes and styles with custom engraving and plate printing.",
    longDescBn: "কাস্টম এনগ্রেভিং ও প্লেট প্রিন্টে বিভিন্ন সাইজ ও স্টাইলের ট্রফি।",
    emoji: "🏆",
    priceFrom: 350,
  },
  {
    slug: "shop-promotion-print",
    name: "Shop Promotion Print",
    nameBn: "দোকান প্রোমোশন প্রিন্ট",
    category: "Award & Branding",
    shortDesc: "Banners, leaflets, posters and stickers for shop promotion.",
    shortDescBn: "দোকান প্রোমোশনের জন্য ব্যানার, লিফলেট, পোস্টার ও স্টিকার।",
    longDesc:
      "Complete shop & business promotion printing — banners, festoons, posters, leaflets, business cards and stickers. Bulk discount available.",
    longDescBn:
      "সম্পূর্ণ দোকান ও ব্যবসা প্রোমোশন প্রিন্ট — ব্যানার, ফেস্টুন, পোস্টার, লিফলেট, বিজনেস কার্ড ও স্টিকার। বাল্ক ডিসকাউন্ট।",
    emoji: "📢",
    priceFrom: 150,
  },
];

export const categories: ServiceCategory[] = [
  "Wedding & Event",
  "Office & Institution",
  "Gift & Custom",
  "Award & Branding",
];

export type GalleryItem = {
  id: string;
  title: string;
  titleBn: string;
  category: string;
  categoryBn: string;
  emoji: string;
};

export const gallery: GalleryItem[] = [
  { id: "g1", title: "Wedding Card — Premium", titleBn: "বিয়ের কার্ড — প্রিমিয়াম", category: "Wedding Card", categoryBn: "বিয়ের কার্ড", emoji: "💌" },
  { id: "g2", title: "Printed Hand Fan", titleBn: "প্রিন্টেড হাতপাখা", category: "Hand Fan", categoryBn: "হাতপাখা", emoji: "🪭" },
  { id: "g3", title: "School ID Card Set", titleBn: "স্কুল আইডি কার্ড সেট", category: "ID Card", categoryBn: "আইডি কার্ড", emoji: "🪪" },
  { id: "g4", title: "Certificate with Frame", titleBn: "ফ্রেমসহ সার্টিফিকেট", category: "Certificate", categoryBn: "সার্টিফিকেট", emoji: "🖼️" },
  { id: "g5", title: "Trophy — Sports", titleBn: "ট্রফি — খেলাধুলা", category: "Trophy", categoryBn: "ট্রফি", emoji: "🏆" },
  { id: "g6", title: "Acrylic Crest", titleBn: "অ্যাক্রিলিক ক্রেস্ট", category: "Crest", categoryBn: "ক্রেস্ট", emoji: "🏅" },
  { id: "g7", title: "Couple Mug Print", titleBn: "কাপল মগ প্রিন্ট", category: "Mug", categoryBn: "মগ", emoji: "☕" },
  { id: "g8", title: "Team T-shirt", titleBn: "টিম টি-শার্ট", category: "T-shirt", categoryBn: "টি-শার্ট", emoji: "👕" },
  { id: "g9", title: "Photo Keychain", titleBn: "ফটো কী-চেইন", category: "Keychain", categoryBn: "কী-চেইন", emoji: "🔑" },
  { id: "g10", title: "Shop Banner", titleBn: "দোকান ব্যানার", category: "Shop Promotion", categoryBn: "দোকান প্রোমোশন", emoji: "📢" },
  { id: "g11", title: "Wedding Hand Fan Set", titleBn: "বিয়ের হাতপাখা সেট", category: "Hand Fan", categoryBn: "হাতপাখা", emoji: "🪭" },
  { id: "g12", title: "Madrasa Program Card", titleBn: "মাদ্রাসার প্রোগ্রাম কার্ড", category: "Wedding Card", categoryBn: "বিয়ের কার্ড", emoji: "📜" },
];

export const galleryCategories = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
export const galleryCategoryBn: Record<string, string> = {
  All: "সব",
  ...gallery.reduce<Record<string, string>>((acc, g) => {
    acc[g.category] = g.categoryBn;
    return acc;
  }, {}),
};

export type Faq = { q: string; qEn: string; a: string; aEn: string };

export const faqs: Faq[] = [
  {
    q: "Custom design করা যাবে?",
    qEn: "Can you do custom design?",
    a: "হ্যাঁ, যেকোনো custom design করা যাবে — ছবি, লোগো বা টেক্সট দিয়ে।",
    aEn: "Yes, we can do any custom design — using photos, logos or text.",
  },
  {
    q: "Bulk order নেওয়া হয়?",
    qEn: "Do you accept bulk orders?",
    a: "হ্যাঁ, সব service-এ bulk order available এবং বিশেষ ছাড় দেওয়া হয়।",
    aEn: "Yes, bulk orders are available for all services with special discounts.",
  },
  {
    q: "Delivery করা হয়?",
    qEn: "Do you deliver?",
    a: "Cox's Bazar এর ভেতরে home delivery, বাইরে courier-এর মাধ্যমে পাঠানো হয়।",
    aEn: "Home delivery inside Cox's Bazar; outside the city we ship via courier.",
  },
  {
    q: "Design file দিতে পারবো?",
    qEn: "Can I upload a design file?",
    a: "হ্যাঁ, JPG, PNG বা PDF file upload করতে পারবেন order form-এ।",
    aEn: "Yes, you can upload JPG, PNG or PDF files in the order form.",
  },
  {
    q: "কত দিনে delivery পাবো?",
    qEn: "How long does delivery take?",
    a: "Item ভেদে 1–5 কর্মদিবস। Urgent হলে আগে জানালে দ্রুত করে দেওয়া হবে।",
    aEn: "1–5 working days depending on the item. Urgent orders can be expedited if you let us know in advance.",
  },
  {
    q: "Minimum order quantity আছে কি?",
    qEn: "Is there a minimum order quantity?",
    a: "অধিকাংশ item-এ minimum quantity নেই — একটি পিস থেকেও order করা যায়।",
    aEn: "Most items have no minimum quantity — you can order even a single piece.",
  },
];

export type Review = {
  name: string;
  nameBn: string;
  rating: number;
  text: string;
  textEn: string;
  service: string;
  serviceBn: string;
  location: string;
  locationBn: string;
};

export const reviews: Review[] = [
  {
    name: "Md. Rashed",
    nameBn: "মো. রাশেদ",
    rating: 5,
    text: "আমার বিয়ের জন্য hand fan বানিয়েছি। কাজের মান অসাধারণ! Design থেকে শুরু করে delivery — সবকিছু সময়মতো পেয়েছি।",
    textEn: "Made hand fans for my wedding. The quality is outstanding! From design to delivery — everything was on time.",
    service: "Printed Hand Fan",
    serviceBn: "প্রিন্টেড হাতপাখা",
    location: "Cox's Bazar",
    locationBn: "কক্সবাজার",
  },
  {
    name: "Hasibur Rahman",
    nameBn: "হাসিবুর রহমান",
    rating: 5,
    text: "Madrasa-এর জন্য ID card সময়মতো পেয়েছি। PVC quality অনেক ভালো, ছবি ও print পরিষ্কার এসেছে।",
    textEn: "Got ID cards for our madrasa on time. PVC quality is excellent, photos and print came out crisp.",
    service: "ID Card PVC",
    serviceBn: "পিভিসি আইডি কার্ড",
    location: "Ukhiya",
    locationBn: "উখিয়া",
  },
  {
    name: "Farhana Akter",
    nameBn: "ফারহানা আক্তার",
    rating: 5,
    text: "Mug print-এ ছবি একদম পরিষ্কার এসেছে। আমার husband-কে gift দিয়েছি — সে অনেক খুশি হয়েছে। ধন্যবাদ Rohang Computer.",
    textEn: "The photo on the mug print came out perfectly clear. Gifted it to my husband — he loved it. Thank you Rohang Computer.",
    service: "Mug Printing",
    serviceBn: "মগ প্রিন্টিং",
    location: "Teknaf",
    locationBn: "টেকনাফ",
  },
  {
    name: "Abdul Karim",
    nameBn: "আব্দুল করিম",
    rating: 5,
    text: "School-এর program-এর জন্য banner ও certificate বানিয়েছি। Design থেকে print — সবই professional.",
    textEn: "Made banners and certificates for our school program. From design to print — everything was professional.",
    service: "School Program Printing",
    serviceBn: "স্কুল প্রোগ্রাম প্রিন্টিং",
    location: "Ramu",
    locationBn: "রামু",
  },
  {
    name: "Nasrin Sultana",
    nameBn: "নাসরিন সুলতানা",
    rating: 5,
    text: "Wedding card-এর design খুবই সুন্দর হয়েছে। সবাই প্রশংসা করেছে। অবশ্যই আবার order দিবো।",
    textEn: "The wedding card design was beautiful. Everyone praised it. I'll definitely order again.",
    service: "Wedding Invitation",
    serviceBn: "বিয়ের কার্ড",
    location: "Chakaria",
    locationBn: "চকরিয়া",
  },
];
