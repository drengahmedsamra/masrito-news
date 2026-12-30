import { NextResponse } from "next/server";
import { getCachedVapidPublicKey } from "@/lib/push-service";

export const revalidate = 86400;

const PUBLIC_KEY_CACHE_HEADERS = {
  "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  "CDN-Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
  "Netlify-CDN-Cache-Control":
    "public, durable, s-maxage=86400, stale-while-revalidate=604800",
};

export async function GET() {
  try {
    const publicKey = await getCachedVapidPublicKey();
    if (!publicKey) {
      return NextResponse.json(
        { enabled: false, publicKey: null },
        {
          headers: {
            "Cache-Control": "public, max-age=300, s-maxage=3600",
            "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600",
          },
        }
      );
    }
    return NextResponse.json(
      { enabled: true, publicKey },
      { headers: PUBLIC_KEY_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { enabled: false, publicKey: null },
      {
        headers: {
          "Cache-Control": "public, max-age=300, s-maxage=3600",
          "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600",
        },
      }
    );
  }
}
