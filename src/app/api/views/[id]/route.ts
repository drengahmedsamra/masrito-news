import { NextRequest, NextResponse } from "next/server";
import {
  formatDisplayViews,
  getArticleViews,
  incrementArticleViews,
  sanitizeArticleId,
} from "@/lib/views-store";

const BOT_UA_RE =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|pingdom|uptime|lighthouse|headlesschrome/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const safeId = sanitizeArticleId(id);
  if (!safeId) {
    return NextResponse.json({ error: "معرف الخبر غير صالح" }, { status: 400 });
  }

  const views = await getArticleViews(safeId);
  return NextResponse.json(
    {
      id: safeId,
      views,
      displayViews: formatDisplayViews(views),
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const safeId = sanitizeArticleId(id);
  if (!safeId) {
    return NextResponse.json({ error: "معرف الخبر غير صالح" }, { status: 400 });
  }

  const ua = req.headers.get("user-agent") ?? "";
  const isBot = BOT_UA_RE.test(ua);

  const views = isBot
    ? await getArticleViews(safeId)
    : await incrementArticleViews(safeId);

  return NextResponse.json(
    {
      ok: true,
      id: safeId,
      views,
      displayViews: formatDisplayViews(views),
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
