import type { CategorySlug } from "./categories";

export interface RssSourceConfig {
  id: string;
  name: string;
  url: string;
  defaultCategory: CategorySlug | "auto";
  priority: number;
  throttleGroup?: "google" | "direct";
}

export const RSS_SOURCES: RssSourceConfig[] = [
  // Direct Egyptian sources with rich thumbnails
  {
    id: "youm7-politics",
    name: "اليوم السابع - سياسة",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=97",
    defaultCategory: "politics",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "youm7-economy",
    name: "اليوم السابع - اقتصاد",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=297",
    defaultCategory: "economy",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "youm7-tech",
    name: "اليوم السابع - تكنولوجيا",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=328",
    defaultCategory: "tech",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "youm7-arts",
    name: "اليوم السابع - فن",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=48",
    defaultCategory: "arts",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "youm7-variety",
    name: "اليوم السابع - منوعات",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=89",
    defaultCategory: "variety",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "youm7-egypt",
    name: "اليوم السابع - أخبار مصر",
    url: "https://www.youm7.com/rss/SectionRss?SectionID=319",
    defaultCategory: "auto",
    priority: 1,
    throttleGroup: "direct",
  },
  {
    id: "almasry-alyoum",
    name: "المصري اليوم",
    url: "https://www.almasryalyoum.com/rss/rssfeeds",
    defaultCategory: "auto",
    priority: 1,
    throttleGroup: "direct",
  },

  // Google News Egypt localized feeds (throttled politely to avoid 429)
  {
    id: "gn-breaking",
    name: "أخبار مصر العاجلة",
    url: "https://news.google.com/rss/search?q=%D8%B9%D8%A7%D8%AC%D9%84+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "breaking",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-politics",
    name: "أخبار مصر - سياسة",
    url: "https://news.google.com/rss/search?q=%D8%B3%D9%8A%D8%A7%D8%B3%D8%A9+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "politics",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-economy",
    name: "أخبار مصر - اقتصاد",
    url: "https://news.google.com/rss/search?q=%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "economy",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-sports",
    name: "أخبار مصر - رياضة",
    url: "https://news.google.com/rss/search?q=%D8%B1%D9%8A%D8%A7%D8%B6%D8%A9+%D9%85%D8%B5%D8%B1+%D8%A7%D9%84%D8%A3%D9%87%D9%84%D9%8A+%D8%A7%D9%84%D8%B2%D9%85%D8%A7%D9%84%D9%83&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "sports",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-education",
    name: "أخبار مصر - تعليم",
    url: "https://news.google.com/rss/search?q=%D8%A7%D9%84%D8%AA%D8%B9%D9%84%D9%8A%D9%85+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "education",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-accidents",
    name: "أخبار مصر - حوادث",
    url: "https://news.google.com/rss/search?q=%D8%AD%D9%88%D8%A7%D8%AF%D8%AB+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "accidents",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-tech",
    name: "أخبار مصر - تكنولوجيا",
    url: "https://news.google.com/rss/search?q=%D8%AA%D9%83%D9%86%D9%88%D9%84%D9%88%D8%AC%D9%8A%D8%A7+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "tech",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-arts",
    name: "أخبار مصر - فن",
    url: "https://news.google.com/rss/search?q=%D9%81%D9%86+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "arts",
    priority: 2,
    throttleGroup: "google",
  },
  {
    id: "gn-variety",
    name: "أخبار مصر - منوعات",
    url: "https://news.google.com/rss/search?q=%D9%85%D9%86%D9%88%D8%B9%D8%A7%D8%AA+%D9%85%D8%B5%D8%B1&hl=ar&gl=EG&ceid=EG:ar",
    defaultCategory: "variety",
    priority: 2,
    throttleGroup: "google",
  },
];
