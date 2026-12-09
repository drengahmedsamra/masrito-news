import { NextRequest } from "next/server";
import { getMediaAlbumById } from "@/lib/media-store";
import { renderBrandedOgResponse, resolvePhotoDataUri } from "@/lib/og-helper";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const album = await getMediaAlbumById(id);
  const photoDataUri = await resolvePhotoDataUri(album?.coverImageUrl);

  return renderBrandedOgResponse({
    photoDataUri,
    showCornerLogo: Boolean(photoDataUri && !album?.coverImageUrl?.startsWith("data:image/")),
  });
}
