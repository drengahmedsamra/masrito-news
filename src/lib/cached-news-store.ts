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

    // Single batched UNNEST upsert instead of dozens of parallel queries
    // to prevent Neon compute autoscaling spikes.
    const ids = toSave.map((a) => a.id);
    const titles = toSave.map((a) => a.title);
    const summaries = toSave.map((a) => a.summary);
    const contents = toSave.map((a) => a.content ?? "");
    const links = toSave.map((a) => a.link);
    const sourceNames = toSave.map((a) => a.sourceName);
    const sourceDomains = toSave.map((a) => a.sourceDomain);
    const categories = toSave.map((a) => a.category);
    const imageUrls = toSave.map((a) => a.imageUrl ?? "");
    const publishedAts = toSave.map((a) => a.publishedAt);
    const isBreakings = toSave.map((a) => Boolean(a.isBreaking));

    await sql`
      INSERT INTO cached_news_articles (
        id, title, summary, content, link, source_name, source_domain,
        category, image_url, published_at, is_breaking, fetched_at
      )
      SELECT
        t.id, t.title, t.summary, t.content, t.link, t.source_name, t.source_domain,
        t.category, NULLIF(t.image_url, ''), t.published_at, t.is_breaking, NOW()
      FROM UNNEST(
        ${ids}::text[],
        ${titles}::text[],
        ${summaries}::text[],
        ${contents}::text[],
        ${links}::text[],
        ${sourceNames}::text[],
        ${sourceDomains}::text[],
        ${categories}::text[],
        ${imageUrls}::text[],
        ${publishedAts}::timestamptz[],
        ${isBreakings}::boolean[]
      ) AS t(
        id, title, summary, content, link, source_name, source_domain,
        category, image_url, published_at, is_breaking
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        summary = EXCLUDED.summary,
        content = EXCLUDED.content,
        category = EXCLUDED.category,
        image_url = EXCLUDED.image_url,
        is_breaking = EXCLUDED.is_breaking,
        fetched_at = NOW()
    `;

    // Keep last 14 days so URLs stay valid cleanly without unbounded growth
    await sql`
      DELETE FROM cached_news_articles
      WHERE fetched_at < NOW() - INTERVAL '14 days'
    `;
  } catch {
    // Do not fail aggregation if DB cache write hits a transient error
  }
}
