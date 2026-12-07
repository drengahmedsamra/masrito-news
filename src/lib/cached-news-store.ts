import type { CategorySlug } from "./categories";
import { ensureDbSchema, getSql, isDatabaseConfigured } from "./db";
import type { NewsArticle } from "./news-types";

function mapCachedRow(r: Record<string, unknown>): NewsArticle {
  return {
    id: String(r.id),
    title: String(r.title),
    summary: String(r.summary),
    content: r.content ? String(r.content) : "",
    link: String(r.link),
    sourceName: String(r.source_name),
    sourceDomain: String(r.source_domain),
    category: String(r.category) as CategorySlug,
    imageUrl: r.image_url ? String(r.image_url) : null,
    publishedAt: new Date(String(r.published_at)).toISOString(),
    isBreaking: Boolean(r.is_breaking),
    isEditorial: false,
  };
}

export async function listRecentCachedNews(
  limit: number = 300,
  includeContent: boolean = false
): Promise<NewsArticle[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = includeContent
      ? await sql`
          SELECT id, title, summary, content, link, source_name, source_domain, category, image_url, published_at, is_breaking
          FROM cached_news_articles
          WHERE image_url IS NOT NULL
            AND LENGTH(content) >= 120
          ORDER BY published_at DESC
          LIMIT ${limit}
        `
      : await sql`
          SELECT id, title, summary, '' AS content, link, source_name, source_domain, category, image_url, published_at, is_breaking
          FROM cached_news_articles
          WHERE image_url IS NOT NULL
            AND LENGTH(content) >= 120
          ORDER BY published_at DESC
          LIMIT ${limit}
        `;
    return rows.map((r) => mapCachedRow(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function listCachedNewsByCategory(
  category: CategorySlug,
  excludeId: string,
  limit: number = 6
): Promise<NewsArticle[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, summary, '' AS content, link, source_name, source_domain, category, image_url, published_at, is_breaking
      FROM cached_news_articles
      WHERE category = ${category}
        AND id <> ${excludeId}
        AND image_url IS NOT NULL
        AND LENGTH(content) >= 120
      ORDER BY published_at DESC
      LIMIT ${limit}
    `;
    return rows.map((r) => mapCachedRow(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getCachedNewsArticleById(
  id: string
): Promise<NewsArticle | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, summary, content, link, source_name, source_domain, category, image_url, published_at, is_breaking
      FROM cached_news_articles
      WHERE id = ${id}
      LIMIT 1
    `;
    const row = rows[0] as Record<string, unknown> | undefined;
    return row ? mapCachedRow(row) : null;
  } catch {
    return null;
  }
}

export async function upsertCachedNewsArticles(
  articles: NewsArticle[]
): Promise<void> {
  if (!isDatabaseConfigured() || articles.length === 0) return;

  try {
    await ensureDbSchema();
    const sql = getSql();

    const toSave = articles.filter(
      (a) => !a.isEditorial && Boolean(a.imageUrl) && Boolean(a.content)
    );
    if (toSave.length === 0) return;

    // Batch upsert in parallel chunks of 10
    for (let i = 0; i < toSave.length; i += 10) {
      const chunk = toSave.slice(i, i + 10);
      await Promise.all(
        chunk.map(
          (a) => sql`
            INSERT INTO cached_news_articles (
              id, title, summary, content, link, source_name, source_domain,
              category, image_url, published_at, is_breaking, fetched_at
            )
            VALUES (
              ${a.id}, ${a.title}, ${a.summary}, ${a.content ?? ""},
              ${a.link}, ${a.sourceName}, ${a.sourceDomain},
              ${a.category}, ${a.imageUrl}, ${a.publishedAt},
              ${Boolean(a.isBreaking)}, NOW()
            )
            ON CONFLICT (id) DO UPDATE SET
              title = EXCLUDED.title,
              summary = EXCLUDED.summary,
              content = EXCLUDED.content,
              category = EXCLUDED.category,
              image_url = EXCLUDED.image_url,
              is_breaking = EXCLUDED.is_breaking,
              fetched_at = NOW()
          `
        )
      );
    }

    // Keep last 14 days so URLs stay valid cleanly without unbounded growth
    await sql`
      DELETE FROM cached_news_articles
      WHERE fetched_at < NOW() - INTERVAL '14 days'
    `;
  } catch {
    // Do not fail aggregation if DB cache write hits a transient error
  }
}
