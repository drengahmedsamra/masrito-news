import { NextRequest } from "next/server";
import { ensureDbSchema, getSql, isDatabaseConfigured } from "@/lib/db";
import { buildImageResponse } from "@/lib/image-response";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isDatabaseConfigured()) {
    return buildImageResponse(null, false);
  }

  await ensureDbSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT url
    FROM media_items
    WHERE id = ${id}
    LIMIT 1
  `;
  const row = rows[0] as { url?: unknown } | undefined;
  const hasVersion = req.nextUrl.searchParams.has("v");
  return buildImageResponse(row?.url ? String(row.url) : null, hasVersion);
}
