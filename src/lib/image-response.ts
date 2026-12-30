import { NextResponse } from "next/server";

const DATA_IMAGE_RE = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/i;

export function buildImageResponse(rawUrl: string | null, cacheImmutable = true): NextResponse {
  if (!rawUrl) {
    return new NextResponse(null, { status: 404 });
  }

  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return NextResponse.redirect(trimmed, 307);
  }

  const match = trimmed.match(DATA_IMAGE_RE);
  if (!match) {
    return new NextResponse(null, { status: 404 });
  }

  const contentType = match[1].toLowerCase();
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, "base64");

  const cacheControl = cacheImmutable
    ? "public, max-age=31536000, immutable"
    : "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": cacheControl,
      "CDN-Cache-Control": cacheImmutable
        ? "public, max-age=31536000, immutable"
        : "public, s-maxage=86400, stale-while-revalidate=604800",
      "Netlify-CDN-Cache-Control": cacheImmutable
        ? "public, durable, max-age=31536000, immutable"
        : "public, durable, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
