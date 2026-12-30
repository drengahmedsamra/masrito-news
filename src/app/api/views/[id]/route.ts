import { NextRequest, NextResponse } from "next/server";
import {
  formatDisplayViews,
  getCachedArticleViews,
  recordArticleViewBuffered,
  sanitizeArticleId,
} from "@/lib/views-store";

const BOT_UA_RE =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|meta-webindexer|meta-externalagent|whatsapp|telegrambot|twitterbot|linkedinbot|pingdom|uptime|lighthouse|headlesschrome|gptbot|claudebot|anthropic|ccbot|bytespider|petalbot|semrush|ahrefs|curl|wget|python|axios|go-http|node-fetch/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const safeId = sanitizeArticleId(id);
  if (!safeId) {
    return NextResponse.json({ error: "معرف الخبر غير صالح" }, { status: 400 });
  }

  const views = await getCachedArticleViews(safeId);
  return NextResponse.json(
    {
      id: safeId,
      views,
      displayViews: formatDisplayViews(views),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
        "CDN-Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "Netlify-CDN-Cache-Control":
          "public, durable, s-maxage=3600, stale-while-revalidate=86400",
      },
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

  const ua = (req.headers.get("user-agent") ?? "").trim();
  const isBot = !ua || BOT_UA_RE.test(ua);

  // Never wake Neon for bots or crawlers
  if (isBot) {
    return NextResponse.json(
      {
        ok: true,
        id: safeId,
        buffered: true,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const { flushed } = await recordArticleViewBuffered(safeId);
  return NextResponse.json(
    {
      ok: true,
      id: safeId,
      buffered: !flushed,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
