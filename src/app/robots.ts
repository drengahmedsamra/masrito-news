import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api/", "/sources"],
    },
    sitemap: [
      "https://news.masrito.com/sitemap.xml",
      "https://news.masrito.com/news-sitemap.xml",
    ],
  };
}
