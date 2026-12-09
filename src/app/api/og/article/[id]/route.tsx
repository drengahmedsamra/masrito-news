import { NextRequest } from "next/server";
import { getEditorialArticleById } from "@/lib/editorial-store";
import { getArticleById } from "@/lib/news-aggregator";
import { renderBrandedOgResponse, resolvePhotoDataUri } from "@/lib/og-helper";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { article } = await getArticleById(id);
  if (!article) {
    return renderBrandedOgResponse({
      photoDataUri: null,
      showCornerLogo: false,
    });
  }

  let rawImageUrl = article.imageUrl;
  let alreadyHasWatermark = false;

  if (article.imageUrl?.startsWith("/api/images/article/")) {
    const dbRow = await getEditorialArticleById(article.id);
    if (dbRow?.imageUrl) {
      rawImageUrl = dbRow.imageUrl;
      alreadyHasWatermark = true;
    }
  }

  const photoDataUri = await resolvePhotoDataUri(rawImageUrl);
  return renderBrandedOgResponse({
    photoDataUri,
    showCornerLogo: !alreadyHasWatermark,
  });
}
