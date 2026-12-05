import { ensureDbSchema, getSql, isDatabaseConfigured } from "./db";

export const BASE_VIEW_OFFSET = 1000;

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function sanitizeArticleId(raw: string): string | null {
  const trimmed = raw.trim();
  return VALID_ID_RE.test(trimmed) ? trimmed : null;
}

export function formatDisplayViews(realViews: number): number {
  const safe = Number.isFinite(realViews) ? Math.max(0, Math.floor(realViews)) : 0;
  return BASE_VIEW_OFFSET + safe;
}

export async function getArticleViews(articleId: string): Promise<number> {
  const safeId = sanitizeArticleId(articleId);
  if (!safeId || !isDatabaseConfigured()) return 0;
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT views
      FROM article_views
      WHERE article_id = ${safeId}
      LIMIT 1
    `;
    const row = rows[0] as { views?: unknown } | undefined;
    return Math.max(0, Number(row?.views ?? 0));
  } catch {
    return 0;
  }
}

export async function incrementArticleViews(articleId: string): Promise<number> {
  const safeId = sanitizeArticleId(articleId);
  if (!safeId) return 0;
  if (!isDatabaseConfigured()) return 1;
  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO article_views (article_id, views, updated_at)
      VALUES (${safeId}, 1, NOW())
      ON CONFLICT (article_id)
      DO UPDATE SET
        views = article_views.views + 1,
        updated_at = NOW()
      RETURNING views
    `;
    const row = rows[0] as { views?: unknown } | undefined;
    return Math.max(0, Number(row?.views ?? 1));
  } catch {
    return 0;
  }
}

export async function getArticleViewsMap(
  articleIds: string[]
): Promise<Record<string, number>> {
  if (!isDatabaseConfigured() || articleIds.length === 0) return {};

  const uniqueIds = Array.from(
    new Set(
      articleIds
        .map((id) => sanitizeArticleId(id))
        .filter((id): id is string => Boolean(id))
    )
  ).slice(0, 200);

  if (uniqueIds.length === 0) return {};

  try {
    await ensureDbSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT article_id, views
      FROM article_views
      WHERE article_id = ANY(${uniqueIds})
    `;
    const map: Record<string, number> = {};
    for (const r of rows) {
      const row = r as { article_id?: unknown; views?: unknown };
      if (row.article_id) {
        map[String(row.article_id)] = Math.max(0, Number(row.views ?? 0));
      }
    }
    return map;
  } catch {
    return {};
  }
}
