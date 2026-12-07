import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const dynamic = "force-dynamic";

export async function POST() {
  revalidateTag("news", { expire: 0 });
  revalidateTag("live-widgets", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/masrito");
  revalidatePath("/category/[slug]", "page");

  const payload = await getAggregatedNews();
  return NextResponse.json({
    ok: true,
    fetchedAt: payload.fetchedAt,
    totalFetched: payload.totalFetched,
    activeSources: payload.sources.filter((s) => s.status === "ok").length,
  });
}
