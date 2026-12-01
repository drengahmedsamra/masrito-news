import type { CategorySlug } from "./categories";

export interface RssSourceConfig {
  id: string;
  name: string;
  url: string;
  defaultCategory: CategorySlug | "auto";
  priority: number;
  throttleGroup?: "youm7" | "direct";
}

export const RSS_SOURCES: RssSourceConfig[] = [
  // Direct Egyptian RSS feeds with full thumbnails and direct article URLs
  {
    id: "youm7-breaking",
    name: "بوابة أخبار عاجلة",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=65",
    defaultCategory: "breaking",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-politics",
    name: "بوابة تقارير مصرية",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=97",
    defaultCategory: "auto",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-politics-main",
    name: "بوابة السياسة",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=319",
    defaultCategory: "politics",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-economy",
    name: "بوابة الاقتصاد",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=297",
    defaultCategory: "economy",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-sports",
    name: "بوابة الرياضة",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=298",
    defaultCategory: "sports",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-accidents",
    name: "بوابة الحوادث",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=203",
    defaultCategory: "accidents",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-tech",
    name: "بوابة التكنولوجيا",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=328",
    defaultCategory: "tech",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-arts",
    name: "بوابة الفن",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=48",
    defaultCategory: "arts",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-variety",
    name: "بوابة المنوعات",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=89",
    defaultCategory: "variety",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-world-football",
    name: "بوابة كرة عالمية",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=332",
    defaultCategory: "sports",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-provinces",
    name: "بوابة المحافظات",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=296",
    defaultCategory: "auto",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "youm7-features",
    name: "بوابة تحقيقات وملفات",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=12",
    defaultCategory: "auto",
    priority: 1,
    throttleGroup: "youm7",
  },

  // Direct Arabic & Regional feeds with full images and openable content
  {
    id: "skynews-general",
    name: "الأخبار الإقليمية",
    url: "https://www.skynewsarabia.com/web/rss.xml",
    defaultCategory: "auto",
    priority: 2,
    throttleGroup: "direct",
  },
  {
    id: "skynews-sport",
    name: "الرياضة الإقليمية",
    url: "https://www.skynewsarabia.com/web/rss/sport.xml",
    defaultCategory: "sports",
    priority: 2,
    throttleGroup: "direct",
  },
  {
    id: "skynews-business",
    name: "الاقتصاد الإقليمي",
    url: "https://www.skynewsarabia.com/web/rss/business.xml",
    defaultCategory: "economy",
    priority: 2,
    throttleGroup: "direct",
  },
  {
    id: "skynews-tech",
    name: "التكنولوجيا الإقليمية",
    url: "https://www.skynewsarabia.com/web/rss/technology.xml",
    defaultCategory: "tech",
    priority: 2,
    throttleGroup: "direct",
  },
  {
    id: "youm7-world",
    name: "بوابة الأخبار الدولية",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=286",
    defaultCategory: "international",
    priority: 1,
    throttleGroup: "youm7",
  },
  {
    id: "bbc-arabic",
    name: "الأخبار الدولية",
    url: "https://feeds.bbci.co.uk/arabic/rss.xml",
    defaultCategory: "international",
    priority: 2,
    throttleGroup: "direct",
  },
  {
    id: "rt-arabic",
    name: "مستجدات العالم",
    url: "https://arabic.rt.com/rss/",
    defaultCategory: "international",
    priority: 3,
    throttleGroup: "direct",
  },
  {
    id: "france24-arabic",
    name: "تغطيات دولية",
    url: "https://www.france24.com/ar/rss",
    defaultCategory: "international",
    priority: 3,
    throttleGroup: "direct",
  },
];
