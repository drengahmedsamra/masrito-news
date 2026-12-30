import { NextRequest } from "next/server";
import { getCachedMediaAlbumCoverUrl } from "@/lib/media-store";
import { renderBrandedOgJpeg, resolvePhotoBuffer } from "@/lib/og-helper";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const coverImageUrl = await getCachedMediaAlbumCoverUrl(id);
  return renderBrandedOgJpeg(await resolvePhotoBuffer(coverImageUrl));
}
