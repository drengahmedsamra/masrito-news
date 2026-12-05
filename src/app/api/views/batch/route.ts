import { NextRequest, NextResponse } from "next/server";
import { BASE_VIEW_OFFSET, getArticleViewsMap } from "@/lib/views-store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { ids?: unknown };
    const ids = Array.isArray(body?.ids)
      ? body.ids.filter((x): x is string => typeof x === "string")
      : [];

    const counts = await getArticleViewsMap(ids);
    return NextResponse.json(
      { counts, offset: BASE_VIEW_OFFSET },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { counts: {}, offset: BASE_VIEW_OFFSET },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
