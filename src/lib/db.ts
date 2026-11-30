import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

const globalForDb = globalThis as typeof globalThis & {
  __masritoSchemaReady?: Promise<void>;
};

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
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
          is_breaking BOOLEAN NOT NULL DEFAULT false,
          is_featured BOOLEAN NOT NULL DEFAULT false,
          status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
          author_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_editorial_articles_status_pub
        ON editorial_articles (status, published_at DESC)
      `;
    })().catch((err) => {
      globalForDb.__masritoSchemaReady = undefined;
      throw err;
    });
  }
  await globalForDb.__masritoSchemaReady;
}
