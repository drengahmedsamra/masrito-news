import { getAggregatedNews } from "@/lib/news-aggregator";

export const revalidate = 14400;

const SITE_URL = "https://news.masrito.com";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const payload = await getAggregatedNews();
  const cutoff = new Date(payload.fetchedAt).getTime() - 48 * 60 * 60 * 1000;

  const recentArticles = payload.articles
    .filter((a) => new Date(a.publishedAt).getTime() >= cutoff)
    .slice(0, 150);

  const itemsXml = recentArticles
    .map((article) => {
      const url = `${SITE_URL}/article/${article.id}`;
      const pubDate = new Date(article.publishedAt).toISOString();
      const title = escapeXml(article.title);
      return `  <url>
    <loc>${escapeXml(url)}</loc>
    <news:news>
      <news:publication>
        <news:name>مصريتو نيوز</news:name>
        <news:language>ar</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${itemsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=14400, stale-while-revalidate=86400",
      "CDN-Cache-Control": "public, s-maxage=14400, stale-while-revalidate=86400",
      "Netlify-CDN-Cache-Control":
        "public, durable, s-maxage=14400, stale-while-revalidate=86400",
    },
  });
}
