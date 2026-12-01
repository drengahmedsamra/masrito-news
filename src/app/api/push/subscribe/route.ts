import { NextRequest, NextResponse } from "next/server";
import {
  removePushSubscription,
  savePushSubscription,
} from "@/lib/push-service";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      endpoint?: string;
      keys?: { p256dh?: string; auth?: string };
    };

    if (
      !body.endpoint ||
      !body.keys?.p256dh ||
      !body.keys?.auth ||
      !body.endpoint.startsWith("https://")
    ) {
      return NextResponse.json(
        { error: "بيانات الاشتراك غير صالحة" },
        { status: 400 }
      );
    }

    await savePushSubscription({
      endpoint: body.endpoint,
      keys: { p256dh: body.keys.p256dh, auth: body.keys.auth },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "تعذر تفعيل الإشعارات حالياً" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = (await req.json()) as { endpoint?: string };
    if (body.endpoint) {
      await removePushSubscription(body.endpoint);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
