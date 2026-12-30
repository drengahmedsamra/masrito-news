import { NextRequest } from "next/server";
import { getCachedEditorialArticleById } from "@/lib/editorial-store";
import { buildImageResponse } from "@/lib/image-response";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const article = await getCachedEditorialArticleById(id);
  const hasVersion = req.nextUrl.searchParams.has("v");
  return buildImageResponse(article?.imageUrl ?? null, hasVersion);
}
