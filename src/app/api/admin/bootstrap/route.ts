import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { bootstrapFirstAdmin, getUserCount } from "@/lib/editorial-store";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "قاعدة البيانات (DATABASE_URL) غير مربوطة بعد" },
      { status: 503 }
    );
  }

  try {
    const count = await getUserCount();
    if (count > 0) {
      return NextResponse.json(
        { error: "تم إعداد حساب المدير العام مسبقاً، يرجى تسجيل الدخول" },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "يرجى إدخال الاسم الكامل" },
        { status: 400 }
      );
    }
    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "يرجى إدخال بريد إلكتروني صحيح" },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const admin = await bootstrapFirstAdmin({ name, email, password });
    revalidateTag("admin-users", "max");
    await setSessionCookie(admin.id);

    return NextResponse.json({ ok: true, user: admin }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "تعذر إنشاء حساب المدير العام",
      },
      { status: 500 }
    );
  }
}
