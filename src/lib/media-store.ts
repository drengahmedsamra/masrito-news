import crypto from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { ensureDbSchema, getSql, isDatabaseConfigured } from "./db";
import { getYouTubeThumbnailUrl } from "./youtube";

export type MediaItemType = "image" | "video";

export interface MediaItemRecord {
  id: string;
  albumId: string;
  type: MediaItemType;
  url: string;
  caption: string;
  sortOrder: number;
  createdAt: string;
}

export interface MediaAlbumRecord {
  id: string;
  title: string;
  description: string;
  coverImageUrl: string | null;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  items: MediaItemRecord[];
  imageCount: number;
  videoCount: number;
}

export interface MediaItemInput {
  type: MediaItemType;
  url: string;
  caption?: string;
}

function mapMediaItemRow(r: Record<string, unknown>): MediaItemRecord {
  return {
    id: String(r.id),
    albumId: String(r.album_id),
    type: r.type === "video" ? "video" : "image",
    url: String(r.url),
    caption: String(r.caption ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

function resolveAlbumCover(
  explicitCover: string | null,
  items: MediaItemRecord[]
): string | null {
  if (explicitCover) return explicitCover;
  const firstImage = items.find((i) => i.type === "image");
  if (firstImage) return firstImage.url;
  const firstVideo = items.find((i) => i.type === "video");
  if (firstVideo) return getYouTubeThumbnailUrl(firstVideo.url);
  return null;
}

function hydrateAlbums(
  albumRows: Record<string, unknown>[],
  itemRows: Record<string, unknown>[]
): MediaAlbumRecord[] {
  const itemsByAlbum = new Map<string, MediaItemRecord[]>();
  for (const row of itemRows) {
    const item = mapMediaItemRow(row);
    const list = itemsByAlbum.get(item.albumId) ?? [];
    list.push(item);
    itemsByAlbum.set(item.albumId, list);
  }

  return albumRows.map((r) => {
    const id = String(r.id);
    const items = itemsByAlbum.get(id) ?? [];
    const explicitCover = r.cover_image_url ? String(r.cover_image_url) : null;
    const imageCount = items.filter((i) => i.type === "image").length;
    const videoCount = items.filter((i) => i.type === "video").length;

    return {
      id,
      title: String(r.title),
      description: String(r.description ?? ""),
      coverImageUrl: resolveAlbumCover(explicitCover, items),
      authorId: String(r.author_id),
      authorName: String(r.author_name),
      createdAt: new Date(String(r.created_at)).toISOString(),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
      items,
      imageCount,
      videoCount,
    };
  });
}

async function fetchMediaAlbumsDirect(
  authorIdFilter?: string
): Promise<MediaAlbumRecord[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const sql = getSql();

    const albumRows = authorIdFilter
      ? await sql`
          SELECT id, title, description, cover_image_url, author_id, author_name, created_at, updated_at
          FROM media_albums
          WHERE author_id = ${authorIdFilter}
          ORDER BY created_at DESC
          LIMIT 80
        `
      : await sql`
          SELECT id, title, description, cover_image_url, author_id, author_name, created_at, updated_at
          FROM media_albums
          ORDER BY created_at DESC
          LIMIT 80
        `;

    if (albumRows.length === 0) return [];

    const albumIds = albumRows.map((a) => String((a as { id: unknown }).id));
    const itemRows = await sql`
      SELECT id, album_id, type, url, caption, sort_order, created_at
      FROM media_items
      WHERE album_id = ANY(${albumIds})
      ORDER BY sort_order ASC, created_at ASC
    `;

    return hydrateAlbums(
      albumRows as Record<string, unknown>[],
      itemRows as Record<string, unknown>[]
    );
  } catch {
    return [];
  }
}

function toPublicItemUrl(item: MediaItemRecord): string {
  if (item.type === "image" && item.url.startsWith("data:image/")) {
    const version = new Date(item.createdAt).getTime();
    return `/api/images/media/${item.id}?v=${version}`;
  }
  return item.url;
}

function toPublicAlbums(albums: MediaAlbumRecord[]): MediaAlbumRecord[] {
  return albums.map((album) => {
    const publicItems = album.items.map((it) => ({
      ...it,
      url: toPublicItemUrl(it),
    }));
    const firstImage = publicItems.find((i) => i.type === "image");
    const coverImageUrl =
      album.coverImageUrl?.startsWith("data:image/") && firstImage
        ? firstImage.url
        : album.coverImageUrl;

    return {
      ...album,
      coverImageUrl,
      items: publicItems,
    };
  });
}

export const listMediaAlbums = unstable_cache(
  async (): Promise<MediaAlbumRecord[]> => {
    const raw = await fetchMediaAlbumsDirect();
    return toPublicAlbums(raw);
  },
  ["media-albums-v1"],
  {
    revalidate: 604800,
    tags: ["media"],
  }
);

export async function listAdminMediaAlbums(
  authorIdFilter?: string
): Promise<MediaAlbumRecord[]> {
  return fetchMediaAlbumsDirect(authorIdFilter);
}

export async function getMediaAlbumById(
  id: string
): Promise<MediaAlbumRecord | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const sql = getSql();
    const albumRows = await sql`
      SELECT id, title, description, cover_image_url, author_id, author_name, created_at, updated_at
      FROM media_albums
      WHERE id = ${id}
      LIMIT 1
    `;
    if (albumRows.length === 0) return null;

    const itemRows = await sql`
      SELECT id, album_id, type, url, caption, sort_order, created_at
      FROM media_items
      WHERE album_id = ${id}
      ORDER BY sort_order ASC, created_at ASC
    `;

    return (
      hydrateAlbums(
        albumRows as Record<string, unknown>[],
        itemRows as Record<string, unknown>[]
      )[0] ?? null
    );
  } catch {
    return null;
  }
}

const getMediaAlbumByIdCachedData = unstable_cache(
  async (id: string): Promise<MediaAlbumRecord | null> => {
    const album = await getMediaAlbumById(id);
    return album ? toPublicAlbums([album])[0] : null;
  },
  ["media-album-by-id-v1"],
  {
    revalidate: 604800,
    tags: ["media"],
  }
);

export const getCachedMediaItemUrl = unstable_cache(
  async (id: string): Promise<string | null> => {
    if (!isDatabaseConfigured()) return null;
    try {
      const sql = getSql();
      const rows = await sql`
        SELECT url
        FROM media_items
        WHERE id = ${id}
        LIMIT 1
      `;
      const row = rows[0] as { url?: unknown } | undefined;
      return row?.url ? String(row.url) : null;
    } catch {
      return null;
    }
  },
  ["media-item-url-v1"],
  {
    revalidate: 604800,
    tags: ["media"],
  }
);

export const getCachedMediaAlbumCoverUrl = unstable_cache(
  async (id: string): Promise<string | null> => {
    const album = await getMediaAlbumById(id);
    return album?.coverImageUrl ?? null;
  },
  ["media-album-cover-v1"],
  {
    revalidate: 604800,
    tags: ["media"],
  }
);

export const getMediaAlbumCached = cache(
  async (id: string): Promise<MediaAlbumRecord | null> => {
    const allAlbums = await listMediaAlbums();
    const fromList = allAlbums.find((a) => a.id === id);
    if (fromList) return fromList;
    return getMediaAlbumByIdCachedData(id);
  }
);

export async function createMediaAlbum(input: {
  title: string;
  description: string;
  coverImageUrl: string | null;
  authorId: string;
  authorName: string;
  items: MediaItemInput[];
}): Promise<MediaAlbumRecord> {
  await ensureDbSchema();
  const sql = getSql();
  const albumId = `alb-${crypto.randomBytes(6).toString("hex")}`;

  await sql`
    INSERT INTO media_albums (id, title, description, cover_image_url, author_id, author_name)
    VALUES (
      ${albumId},
      ${input.title.trim()},
      ${input.description.trim()},
      ${input.coverImageUrl},
      ${input.authorId},
      ${input.authorName}
    )
  `;

  for (let idx = 0; idx < input.items.length; idx++) {
    const item = input.items[idx];
    const itemId = `med-${crypto.randomBytes(6).toString("hex")}`;
    await sql`
      INSERT INTO media_items (id, album_id, type, url, caption, sort_order)
      VALUES (
        ${itemId},
        ${albumId},
        ${item.type},
        ${item.url},
        ${(item.caption ?? "").trim()},
        ${idx}
      )
    `;
  }

  const created = await getMediaAlbumById(albumId);
  if (!created) {
    throw new Error("تعذر إنشاء الألبوم");
  }
  return created;
}

export async function updateMediaAlbum(
  id: string,
  updates: {
    title?: string;
    description?: string;
    coverImageUrl?: string | null;
    items?: MediaItemInput[];
  }
): Promise<MediaAlbumRecord | null> {
  await ensureDbSchema();
  const sql = getSql();
  const existing = await getMediaAlbumById(id);
  if (!existing) return null;

  await sql`
    UPDATE media_albums
    SET title = ${updates.title?.trim() ?? existing.title},
        description = ${updates.description !== undefined ? updates.description.trim() : existing.description},
        cover_image_url = ${updates.coverImageUrl !== undefined ? updates.coverImageUrl : existing.coverImageUrl},
        updated_at = NOW()
    WHERE id = ${id}
  `;

  if (updates.items) {
    await sql`DELETE FROM media_items WHERE album_id = ${id}`;
    for (let idx = 0; idx < updates.items.length; idx++) {
      const item = updates.items[idx];
      const itemId = `med-${crypto.randomBytes(6).toString("hex")}`;
      await sql`
        INSERT INTO media_items (id, album_id, type, url, caption, sort_order)
        VALUES (
          ${itemId},
          ${id},
          ${item.type},
          ${item.url},
          ${(item.caption ?? "").trim()},
          ${idx}
        )
      `;
    }
  }

  return getMediaAlbumById(id);
}

export async function deleteMediaAlbum(id: string): Promise<void> {
  await ensureDbSchema();
  const sql = getSql();
  await sql`DELETE FROM media_albums WHERE id = ${id}`;
}
