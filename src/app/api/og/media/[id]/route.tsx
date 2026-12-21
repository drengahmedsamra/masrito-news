import { NextRequest } from "next/server";
import { getMediaAlbumById } from "@/lib/media-store";
import { renderBrandedOgJpeg, resolvePhotoBuffer } from "@/lib/og-helper";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const album = await getMediaAlbumById(id);
  return renderBrandedOgJpeg(await resolvePhotoBuffer(album?.coverImageUrl));
}
