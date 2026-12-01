import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import {
  getPushSubscriberCount,
  sendPushToAllSubscribers,
} from "@/lib/push-service";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const count = await getPushSubscriberCount();
  return NextResponse.json({ count });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      body?: string;
      url?: string;
    };
    const title = (body.title ?? "عاجل | مصريتو نيوز").trim();
    const msg = (body.body ?? "").trim();
    if (msg.length < 5) {
      return NextResponse.json(
        { error: "يرجى كتابة نص الإشعار" },
        { status: 400 }
      );
    }

    const result = await sendPushToAllSubscribers({
      title,
      body: msg,
      url: body.url?.trim() || "/",
    });

    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { error: "تعذر إرسال الإشعارات" },
      { status: 500 }
    );
  }
}
