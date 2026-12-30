import type { MetadataRoute } from "next";

// Aggressive SEO, AI training, and scraper crawlers that wake serverless
// functions and Neon compute without bringing human readers.
// Social preview crawlers (facebookexternalhit, WhatsApp, Twitterbot) and
// search engines (Googlebot, Bingbot) remain allowed.
const SCRAPER_BOTS = [
  "meta-webindexer",
  "meta-externalagent",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "CCBot",
  "Amazonbot",
  "PerplexityBot",
  "Applebot-Extended",
  "cohere-ai",
  "Diffbot",
  "Omgilibot",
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
