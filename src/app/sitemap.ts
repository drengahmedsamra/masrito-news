import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { getAggregatedNews } from "@/lib/news-aggregator";

const SITE_URL = "https://news.masrito.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getAggregatedNews();
  const baseDate = new Date(payload.fetchedAt);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: baseDate,
      changeFrequency: "always",
      priority: 1,
    },
    {
      url: `${SITE_URL}/editor-in-chief`,
      lastModified: baseDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: baseDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
    url: `${SITE_URL}/category/${cat.slug}`,
    lastModified: baseDate,
    changeFrequency: "hourly",
    priority: 0.9,
  }));

  const articleRoutes: MetadataRoute.Sitemap = payload.articles
    .slice(0, 200)
    .map((article) => ({
      url: `${SITE_URL}/article/${article.id}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: "daily",
      priority: article.isEditorial ? 0.9 : 0.75,
    }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
