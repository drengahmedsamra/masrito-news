import { NextRequest } from "next/server";
import { getCachedEditorialArticleById } from "@/lib/editorial-store";
import { getArticleById } from "@/lib/news-aggregator";
import { renderBrandedOgJpeg, resolvePhotoBuffer } from "@/lib/og-helper";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { article } = await getArticleById(id);
  if (!article) {
    return renderBrandedOgJpeg(null);
  }

  let rawImageUrl = article.imageUrl;
  if (article.imageUrl?.startsWith("/api/images/article/")) {
    const dbRow = await getCachedEditorialArticleById(article.id);
    if (dbRow?.imageUrl) {
      rawImageUrl = dbRow.imageUrl;
    }
  }

  return renderBrandedOgJpeg(await resolvePhotoBuffer(rawImageUrl));
}
