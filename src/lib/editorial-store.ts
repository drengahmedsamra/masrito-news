import crypto from "node:crypto";
import { unstable_cache } from "next/cache";
import type { CategorySlug } from "./categories";
import { hashPassword, type UserRole } from "./auth";
import { ensureDbSchema, getSql, isDatabaseConfigured } from "./db";

export interface EditorialUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface EditorialArticleRecord {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: CategorySlug;
  imageUrl: string | null;
  videoUrl: string | null;
  isBreaking: boolean;
  isFeatured: boolean;
  pinnedAt: string | null;
  status: "published" | "draft";
  authorId: string;
  authorName: string;
  publishedAt: string;
  updatedAt: string;
  views?: number;
}

function mapArticleRow(r: Record<string, unknown>): EditorialArticleRecord {
  return {
    id: String(r.id),
    title: String(r.title),
    summary: String(r.summary),
    content: String(r.content),
    category: String(r.category) as CategorySlug,
    imageUrl: r.image_url ? String(r.image_url) : null,
    videoUrl: r.video_url ? String(r.video_url) : null,
    isBreaking: Boolean(r.is_breaking),
    isFeatured: Boolean(r.is_featured),
    pinnedAt: r.pinned_at ? new Date(String(r.pinned_at)).toISOString() : null,
    status: (r.status === "draft" ? "draft" : "published") as
      | "published"
      | "draft",
    authorId: String(r.author_id),
    authorName: String(r.author_name),
    publishedAt: new Date(String(r.published_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
    views: Math.max(0, Number(r.views ?? 0)),
  };
}

function mapUserRow(r: Record<string, unknown>): EditorialUserRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    role: r.role === "admin" ? "admin" : "editor",
    isActive: Boolean(r.is_active),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function getUserCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*)::int AS count FROM editorial_users`;
  return Number((rows[0] as { count: number })?.count ?? 0);
}

export const getCachedUserCount = unstable_cache(
  async (): Promise<number> => {
    try {
      return await getUserCount();
    } catch {
      return 1;
    }
  },
  ["editorial-user-count-v1"],
  {
    revalidate: 86400,
    tags: ["admin-users"],
  }
);

export async function bootstrapFirstAdmin(input: {
  name: string;
  email: string;
  password: string;
}): Promise<EditorialUserRecord> {
  await ensureDbSchema();
  const sql = getSql();
  const existing = await getUserCount();
  if (existing > 0) {
    throw new Error("يوجد حساب مدير عام بالفعل");
  }
  const id = `usr-${crypto.randomUUID().slice(0, 10)}`;
  const email = input.email.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);

  const rows = await sql`
    INSERT INTO editorial_users (id, name, email, password_hash, role, is_active)
    VALUES (${id}, ${input.name.trim()}, ${email}, ${passwordHash}, 'admin', true)
    RETURNING id, name, email, role, is_active, created_at
  `;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function findUserForLogin(email: string): Promise<{
  user: EditorialUserRecord;
  passwordHash: string;
} | null> {
  if (!isDatabaseConfigured()) return null;
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, password_hash, role, is_active, created_at
    FROM editorial_users
    WHERE email = ${email.trim().toLowerCase()}
    LIMIT 1
  `;
  const row = rows[0] as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    user: mapUserRow(row),
    passwordHash: String(row.password_hash),
  };
}

export async function listEditorialUsers(): Promise<EditorialUserRecord[]> {
  await ensureDbSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, role, is_active, created_at
    FROM editorial_users
    ORDER BY created_at ASC
  `;
  return rows.map((r) => mapUserRow(r as Record<string, unknown>));
}

export async function createEditorialUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<EditorialUserRecord> {
  await ensureDbSchema();
  const sql = getSql();
  const id = `usr-${crypto.randomUUID().slice(0, 10)}`;
  const email = input.email.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);

  const rows = await sql`
    INSERT INTO editorial_users (id, name, email, password_hash, role, is_active)
    VALUES (${id}, ${input.name.trim()}, ${email}, ${passwordHash}, ${input.role}, true)
    RETURNING id, name, email, role, is_active, created_at
  `;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function updateEditorialUser(
  id: string,
  updates: {
    name?: string;
    role?: UserRole;
    isActive?: boolean;
    password?: string;
  }
): Promise<EditorialUserRecord | null> {
  await ensureDbSchema();
  const sql = getSql();
  const existing = await sql`
    SELECT id, name, email, password_hash, role, is_active, created_at
    FROM editorial_users
    WHERE id = ${id}
    LIMIT 1
  `;
  const row = existing[0] as Record<string, unknown> | undefined;
  if (!row) return null;

  const nextName = updates.name?.trim() || String(row.name);
  const nextRole = updates.role || (row.role as UserRole);
  const nextActive =
    typeof updates.isActive === "boolean"
      ? updates.isActive
      : Boolean(row.is_active);
  const nextHash = updates.password?.trim()
    ? hashPassword(updates.password.trim())
    : String(row.password_hash);

  const updated = await sql`
    UPDATE editorial_users
    SET name = ${nextName},
        role = ${nextRole},
        is_active = ${nextActive},
        password_hash = ${nextHash}
    WHERE id = ${id}
    RETURNING id, name, email, role, is_active, created_at
  `;
  return mapUserRow(updated[0] as Record<string, unknown>);
}

export async function deleteEditorialUser(id: string): Promise<void> {
  await ensureDbSchema();
  const sql = getSql();
  await sql`DELETE FROM editorial_users WHERE id = ${id}`;
}

export async function listPublishedEditorialArticles(): Promise<
  EditorialArticleRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, summary, content, category, image_url, video_url, is_breaking, is_featured, pinned_at, status, author_id, author_name, published_at, updated_at
      FROM editorial_articles
      WHERE status = 'published'
      ORDER BY is_featured DESC, pinned_at DESC NULLS LAST, published_at DESC
      LIMIT 100
    `;
    return rows.map((r) => mapArticleRow(r as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getEditorialArticleById(
  id: string
): Promise<EditorialArticleRecord | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, summary, content, category, image_url, video_url, is_breaking, is_featured, pinned_at, status, author_id, author_name, published_at, updated_at
      FROM editorial_articles
      WHERE id = ${id}
      LIMIT 1
    `;
    const row = rows[0] as Record<string, unknown> | undefined;
    return row ? mapArticleRow(row) : null;
  } catch {
    return null;
  }
}

export const getCachedEditorialArticleById = unstable_cache(
  async (id: string): Promise<EditorialArticleRecord | null> =>
    getEditorialArticleById(id),
  ["editorial-article-by-id-v1"],
  {
    revalidate: 86400,
    tags: ["news", "editorial"],
  }
);

export async function listAdminArticles(
  authorIdFilter?: string
): Promise<EditorialArticleRecord[]> {
  await ensureDbSchema();
  const sql = getSql();
  const rows = authorIdFilter
    ? await sql`
        SELECT a.id, a.title, a.summary, a.content, a.category, a.image_url, a.video_url, a.is_breaking, a.is_featured, a.pinned_at, a.status, a.author_id, a.author_name, a.published_at, a.updated_at, COALESCE(v.views, 0)::int AS views
        FROM editorial_articles a
        LEFT JOIN article_views v ON v.article_id = a.id
        WHERE a.author_id = ${authorIdFilter}
        ORDER BY a.is_featured DESC, a.pinned_at DESC NULLS LAST, a.published_at DESC
        LIMIT 150
      `
    : await sql`
        SELECT a.id, a.title, a.summary, a.content, a.category, a.image_url, a.video_url, a.is_breaking, a.is_featured, a.pinned_at, a.status, a.author_id, a.author_name, a.published_at, a.updated_at, COALESCE(v.views, 0)::int AS views
        FROM editorial_articles a
        LEFT JOIN article_views v ON v.article_id = a.id
        ORDER BY a.is_featured DESC, a.pinned_at DESC NULLS LAST, a.published_at DESC
        LIMIT 150
      `;
  return rows.map((r) => mapArticleRow(r as Record<string, unknown>));
}

export async function createEditorialArticle(input: {
  title: string;
  summary: string;
  content: string;
  category: CategorySlug;
  imageUrl: string | null;
  videoUrl: string | null;
  isBreaking: boolean;
  isFeatured: boolean;
  status: "published" | "draft";
  authorId: string;
  authorName: string;
}): Promise<EditorialArticleRecord> {
  await ensureDbSchema();
  const sql = getSql();
  const id = `ed-${crypto.randomBytes(6).toString("hex")}`;

  if (input.isFeatured) {
    await sql`
      UPDATE editorial_articles
      SET is_featured = false, pinned_at = NULL
      WHERE is_featured = true
    `;
  }

  const rows = await sql`
    INSERT INTO editorial_articles (
      id, title, summary, content, category, image_url, video_url,
      is_breaking, is_featured, pinned_at, status, author_id, author_name
    )
    VALUES (
      ${id}, ${input.title.trim()}, ${input.summary.trim()}, ${input.content.trim()},
      ${input.category}, ${input.imageUrl}, ${input.videoUrl}, ${input.isBreaking}, ${input.isFeatured},
      ${input.isFeatured ? new Date().toISOString() : null},
      ${input.status}, ${input.authorId}, ${input.authorName}
    )
    RETURNING id, title, summary, content, category, image_url, video_url, is_breaking, is_featured, pinned_at, status, author_id, author_name, published_at, updated_at
  `;
  return mapArticleRow(rows[0] as Record<string, unknown>);
}

export async function updateEditorialArticle(
  id: string,
  updates: {
    title?: string;
    summary?: string;
    content?: string;
    category?: CategorySlug;
    imageUrl?: string | null;
    videoUrl?: string | null;
    isBreaking?: boolean;
    isFeatured?: boolean;
    status?: "published" | "draft";
  }
): Promise<EditorialArticleRecord | null> {
  await ensureDbSchema();
  const sql = getSql();
  const existing = await getEditorialArticleById(id);
  if (!existing) return null;

  const nextFeatured = updates.isFeatured ?? existing.isFeatured;
  let nextPinnedAt = existing.pinnedAt;

  if (updates.isFeatured === true) {
    await sql`
      UPDATE editorial_articles
      SET is_featured = false, pinned_at = NULL
      WHERE is_featured = true AND id <> ${id}
    `;
    nextPinnedAt = new Date().toISOString();
  } else if (updates.isFeatured === false) {
    nextPinnedAt = null;
  }

  const rows = await sql`
    UPDATE editorial_articles
    SET title = ${updates.title?.trim() ?? existing.title},
        summary = ${updates.summary?.trim() ?? existing.summary},
        content = ${updates.content?.trim() ?? existing.content},
        category = ${updates.category ?? existing.category},
        image_url = ${updates.imageUrl !== undefined ? updates.imageUrl : existing.imageUrl},
        video_url = ${updates.videoUrl !== undefined ? updates.videoUrl : existing.videoUrl},
        is_breaking = ${updates.isBreaking ?? existing.isBreaking},
        is_featured = ${nextFeatured},
        pinned_at = ${nextPinnedAt},
        status = ${updates.status ?? existing.status},
        updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, title, summary, content, category, image_url, video_url, is_breaking, is_featured, pinned_at, status, author_id, author_name, published_at, updated_at
  `;
  return mapArticleRow(rows[0] as Record<string, unknown>);
}

export async function deleteEditorialArticle(id: string): Promise<void> {
  await ensureDbSchema();
  const sql = getSql();
  await sql`DELETE FROM editorial_articles WHERE id = ${id}`;
}
