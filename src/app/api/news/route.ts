import { NextRequest, NextResponse } from "next/server";
import { getCategoryBySlug } from "@/lib/categories";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get("category");
  const queryParam = request.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  const limit = Math.min(
    60,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "24"))
  );

  const payload = await getAggregatedNews();
  let items = payload.articles;

  if (categoryParam) {
    const cat = getCategoryBySlug(categoryParam);
    if (!cat) {
      return NextResponse.json(
        { error: "القسم المطلوب غير موجود" },
        { status: 404 }
      );
    }
    items = payload.byCategory[cat.slug];
  }

  if (queryParam) {
    items = items.filter((item) =>
      `${item.title} ${item.summary} ${item.sourceName}`
        .toLowerCase()
        .includes(queryParam)
    );
  }

  return NextResponse.json(
    {
      fetchedAt: payload.fetchedAt,
      total: items.length,
      articles: items.slice(0, limit),
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=120, s-maxage=3600, stale-while-revalidate=14400",
        "CDN-Cache-Control":
          "public, s-maxage=3600, stale-while-revalidate=14400",
        "Netlify-CDN-Cache-Control":
          "public, durable, s-maxage=3600, stale-while-revalidate=14400",
        "Netlify-Vary": "query=category|q|limit",
      },
    }
  );
}
