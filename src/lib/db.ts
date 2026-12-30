import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

function resolveDatabaseUrl(): string | undefined {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.STORAGE_DATABASE_URL,
    process.env.STORAGE_POSTGRES_URL,
    process.env.STORAGE_URL,
  ];
  for (const c of candidates) {
    const trimmed = c?.trim();
    if (trimmed) return trimmed;
  }
  const dynamicEntry = Object.entries(process.env).find(
    ([key, val]) =>
      val &&
      val.trim().startsWith("postgres") &&
      (key.endsWith("_DATABASE_URL") || key.endsWith("_POSTGRES_URL"))
  );
  return dynamicEntry?.[1]?.trim();
}

export function isDatabaseConfigured(): boolean {
  return Boolean(resolveDatabaseUrl());
}

const globalForDb = globalThis as typeof globalThis & {
  __masritoSchemaReady?: Promise<void>;
};

export function getSql(): NeonQueryFunction<false, false> {
  const url = resolveDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(url);
}

export async function ensureDbSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!globalForDb.__masritoSchemaReady) {
    globalForDb.__masritoSchemaReady = (async () => {
      const sql = getSql();
      // Fast single read-only check: skip all DDL on already-initialized DBs
      // to avoid metadata locks and Neon compute autoscaling on cold starts.
      const check = await sql`
        SELECT
          to_regclass('public.editorial_users') AS u,
          to_regclass('public.editorial_articles') AS a,
          to_regclass('public.pwa_vapid_keys') AS v,
          to_regclass('public.push_subscriptions') AS p,
          to_regclass('public.article_views') AS av,
          to_regclass('public.media_albums') AS ma,
          to_regclass('public.media_items') AS mi,
          to_regclass('public.cached_news_articles') AS cn
      `;
      const row = check[0] as Record<string, unknown> | undefined;
      if (
        row &&
        row.u &&
        row.a &&
        row.v &&
        row.p &&
        row.av &&
        row.ma &&
        row.mi &&
        row.cn
      ) {
        return;
      }

      await sql`
        CREATE TABLE IF NOT EXISTS editorial_users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS editorial_articles (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          summary TEXT NOT NULL,
          content TEXT NOT NULL,
          category TEXT NOT NULL,
          image_url TEXT,
          video_url TEXT,
          is_breaking BOOLEAN NOT NULL DEFAULT false,
          is_featured BOOLEAN NOT NULL DEFAULT false,
          pinned_at TIMESTAMPTZ,
          status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
          author_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE editorial_articles
        ADD COLUMN IF NOT EXISTS video_url TEXT
      `;
      await sql`
        ALTER TABLE editorial_articles
        ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_editorial_articles_status_pub
        ON editorial_articles (status, published_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS pwa_vapid_keys (
          id TEXT PRIMARY KEY,
          public_key TEXT NOT NULL,
          private_key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS push_subscriptions (
          endpoint TEXT PRIMARY KEY,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS article_views (
          article_id TEXT PRIMARY KEY,
          views INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS media_albums (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          cover_image_url TEXT,
          author_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS media_items (
          id TEXT PRIMARY KEY,
          album_id TEXT NOT NULL REFERENCES media_albums(id) ON DELETE CASCADE,
          type TEXT NOT NULL CHECK (type IN ('image', 'video')),
          url TEXT NOT NULL,
          caption TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_media_items_album_order
        ON media_items (album_id, sort_order ASC, created_at ASC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS cached_news_articles (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          summary TEXT NOT NULL,
          content TEXT NOT NULL DEFAULT '',
          link TEXT NOT NULL,
          source_name TEXT NOT NULL,
          source_domain TEXT NOT NULL,
          category TEXT NOT NULL,
          image_url TEXT,
          published_at TIMESTAMPTZ NOT NULL,
          is_breaking BOOLEAN NOT NULL DEFAULT false,
          fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_cached_news_pub
        ON cached_news_articles (published_at DESC)
      `;
    })().catch((err) => {
      globalForDb.__masritoSchemaReady = undefined;
      throw err;
    });
  }
  await globalForDb.__masritoSchemaReady;
}
