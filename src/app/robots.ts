import type { MetadataRoute } from "next";

// Aggressive SEO/scraper crawlers that add load without bringing readers.
// Every uncached request they make is billed as Vercel origin transfer.
const SCRAPER_BOTS = [
  "SemrushBot",
  "AhrefsBot",
  "MJ12bot",
  "DotBot",
  "PetalBot",
  "Bytespider",
  "BLEXBot",
  "DataForSeoBot",
  "MegaIndex",
  "serpstatbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/sources", "/search"],
      },
      {
        userAgent: SCRAPER_BOTS,
        disallow: "/",
      },
    ],
    sitemap: [
      "https://news.masrito.com/sitemap.xml",
      "https://news.masrito.com/news-sitemap.xml",
    ],
  };
}
