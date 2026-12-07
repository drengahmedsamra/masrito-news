import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { listMediaAlbums } from "@/lib/media-store";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const dynamic = "force-dynamic";

const SITE_URL = "https://news.masrito.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [payload, albums] = await Promise.all([
    getAggregatedNews(),
    listMediaAlbums(),
  ]);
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
    {
      url: `${SITE_URL}/masrito`,
      lastModified: baseDate,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/media`,
      lastModified: baseDate,
      changeFrequency: "daily",
      priority: 0.85,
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

  const mediaRoutes: MetadataRoute.Sitemap = albums.map((album) => ({
    url: `${SITE_URL}/media/${album.id}`,
    lastModified: new Date(album.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes, ...mediaRoutes];
}
