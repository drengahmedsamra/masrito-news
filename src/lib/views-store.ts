import { unstable_cache } from "next/cache";
import { getSql, isDatabaseConfigured } from "./db";

export const BASE_VIEW_OFFSET = 1000;

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

// Flush buffered article view increments to Neon at most every 45 minutes
// (or when 40 views accumulate) so Neon stays auto-suspended most of the day.
const VIEW_FLUSH_INTERVAL_MS = 45 * 60 * 1000;
const VIEW_FLUSH_THRESHOLD = 40;

type ViewsBufferState = {
  pending: Map<string, number>;
  totalPending: number;
  lastFlushAt: number;
  flushing: boolean;
};

const globalForViews = globalThis as typeof globalThis & {
  __masritoViewsBuffer?: ViewsBufferState;
};

function getBufferState(): ViewsBufferState {
  if (!globalForViews.__masritoViewsBuffer) {
    globalForViews.__masritoViewsBuffer = {
      pending: new Map<string, number>(),
      totalPending: 0,
      lastFlushAt: Date.now(),
      flushing: false,
    };
  }
  return globalForViews.__masritoViewsBuffer;
}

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

export const getCachedArticleViews = unstable_cache(
  async (articleId: string): Promise<number> => getArticleViews(articleId),
  ["article-views-by-id-v1"],
  {
    revalidate: 3600,
    tags: ["views"],
  }
);

async function flushPendingViewsIfReady(force = false): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const state = getBufferState();
  if (state.flushing || state.totalPending === 0) return false;

  const elapsed = Date.now() - state.lastFlushAt;
  if (
    !force &&
    state.totalPending < VIEW_FLUSH_THRESHOLD &&
    elapsed < VIEW_FLUSH_INTERVAL_MS
  ) {
    return false;
  }

  state.flushing = true;
  const entries = Array.from(state.pending.entries());
  state.pending.clear();
  state.totalPending = 0;
  state.lastFlushAt = Date.now();

  try {
    const sql = getSql();
    const ids = entries.map(([id]) => id);
    const deltas = entries.map(([, delta]) => delta);

    await sql`
      INSERT INTO article_views (article_id, views, updated_at)
      SELECT t.article_id, t.delta, NOW()
      FROM UNNEST(${ids}::text[], ${deltas}::int[]) AS t(article_id, delta)
      ON CONFLICT (article_id)
      DO UPDATE SET
        views = article_views.views + EXCLUDED.views,
        updated_at = NOW()
    `;
    return true;
  } catch {
    // Re-queue on transient DB error without throwing
    for (const [id, delta] of entries) {
      state.pending.set(id, (state.pending.get(id) ?? 0) + delta);
      state.totalPending += delta;
    }
    return false;
  } finally {
    state.flushing = false;
  }
}

export async function recordArticleViewBuffered(articleId: string): Promise<{
  flushed: boolean;
  bufferedDelta: number;
}> {
  const safeId = sanitizeArticleId(articleId);
  if (!safeId || !isDatabaseConfigured()) {
    return { flushed: false, bufferedDelta: 0 };
  }

  const state = getBufferState();
  const nextDelta = (state.pending.get(safeId) ?? 0) + 1;
  state.pending.set(safeId, nextDelta);
  state.totalPending += 1;

  const flushed = await flushPendingViewsIfReady(false);
  return { flushed, bufferedDelta: nextDelta };
}

export async function incrementArticleViews(articleId: string): Promise<number> {
  const safeId = sanitizeArticleId(articleId);
  if (!safeId) return 0;
  if (!isDatabaseConfigured()) return 1;
  try {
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
