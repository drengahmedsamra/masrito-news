import { NextRequest } from "next/server";
import { buildImageResponse } from "@/lib/image-response";
import { getCachedMediaItemUrl } from "@/lib/media-store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const url = await getCachedMediaItemUrl(id);
  const hasVersion = req.nextUrl.searchParams.has("v");
  return buildImageResponse(url, hasVersion);
}
