import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser, type UserRole } from "@/lib/auth";
import {
  createEditorialUser,
  listEditorialUsers,
} from "@/lib/editorial-store";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "هذه الصلاحية مخصصة للمدير العام فقط" },
      { status: 403 }
    );
  }

  const users = await listEditorialUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "هذه الصلاحية مخصصة للمدير العام فقط" },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const role: UserRole = body.role === "admin" ? "admin" : "editor";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "يرجى إدخال اسم المحرر" },
        { status: 400 }
      );
    }
    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "يرجى إدخال بريد إلكتروني صحيح" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const created = await createEditorialUser({ name, email, password, role });
    return NextResponse.json({ ok: true, user: created }, { status: 201 });
  } catch (error) {
    const msg =
      error instanceof Error && error.message.toLowerCase().includes("unique")
        ? "هذا البريد الإلكتروني مسجل بالفعل"
        : "تعذر إضافة المحرر";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
