import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { findUserForLogin } from "@/lib/editorial-store";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "قاعدة البيانات (DATABASE_URL) غير مربوطة بعد" },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" },
        { status: 400 }
      );
    }

    const found = await findUserForLogin(email);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return NextResponse.json(
        { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    if (!found.user.isActive) {
      return NextResponse.json(
        { error: "تم إيقاف هذا الحساب من قبل المدير العام" },
        { status: 403 }
      );
    }

    await setSessionCookie(found.user.id);
    return NextResponse.json({ ok: true, user: found.user });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ أثناء تسجيل الدخول" },
      { status: 500 }
    );
  }
}
