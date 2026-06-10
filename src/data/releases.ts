export interface Release {
  version: string;
  date: string;
  changes: { bn: string; en: string }[];
}

export const RELEASES: Release[] = [
  {
    version: "260.50.160",
    date: "১৬ মে, ২০২৬",
    changes: [
      { bn: "সাইট আইকন পরিবর্তন করা হয়েছে", en: "Site icon updated" },
      { bn: "ছোটখাটো কিছু বাগ ফিক্স করা হয়েছে", en: "Minor bug fixes" },
      { bn: "ডার্ক এবং লাইট থিম আলাদা করে ব্যবস্থাপনা করা হয়েছে", en: "Dark and light themes separated" },
      { bn: "অপারেটিং / বিলিং সিস্টেমে কিছু পরিবর্তন আনা হয়েছে", en: "Operating / billing system improvements" },
      { bn: "মাসিক খরচের তালিকায় নতুন Development কলাম যুক্ত করা হয়েছে", en: "Added Development column in monthly cost list" },
      { bn: "মাসিক খরচের কার্ডে Hosting / Development / Fraud Check আলাদা ভাবে দেখানো হচ্ছে", en: "Monthly cost cards now show Hosting / Development / Fraud Check breakdown" },
    ],
  },
];

export const CURRENT_VERSION = RELEASES[0].version;
