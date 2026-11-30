import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAggregatedNews } from "@/lib/news-aggregator";

export async function POST() {
  revalidateTag("news", "max");
  revalidateTag("live-widgets", "max");
  const payload = await getAggregatedNews();
  return NextResponse.json({
    ok: true,
    fetchedAt: payload.fetchedAt,
    totalFetched: payload.totalFetched,
    activeSources: payload.sources.filter((s) => s.status === "ok").length,
  });
}
