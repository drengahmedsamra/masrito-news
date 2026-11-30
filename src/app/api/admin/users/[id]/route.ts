import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser, type UserRole } from "@/lib/auth";
import {
  deleteEditorialUser,
  updateEditorialUser,
} from "@/lib/editorial-store";

type RouteCtx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteCtx) {
  const current = await getCurrentSessionUser();
  if (!current || current.role !== "admin") {
    return NextResponse.json(
      { error: "هذه الصلاحية مخصصة للمدير العام فقط" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    name?: string;
    role?: UserRole;
    isActive?: boolean;
    password?: string;
  };

  if (id === current.id && (body.isActive === false || body.role === "editor")) {
    return NextResponse.json(
      { error: "لا يمكنك تعطيل أو تخفيض صلاحية حسابك الشخصي" },
      { status: 400 }
    );
  }

  const updated = await updateEditorialUser(id, {
    name: body.name,
    role: body.role === "admin" ? "admin" : body.role === "editor" ? "editor" : undefined,
    isActive: body.isActive,
    password: body.password,
  });

  if (!updated) {
    return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, user: updated });
}

export async function DELETE(_req: NextRequest, context: RouteCtx) {
  const current = await getCurrentSessionUser();
  if (!current || current.role !== "admin") {
    return NextResponse.json(
      { error: "هذه الصلاحية مخصصة للمدير العام فقط" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (id === current.id) {
    return NextResponse.json(
      { error: "لا يمكنك حذف حسابك الشخصي" },
      { status: 400 }
    );
  }

  await deleteEditorialUser(id);
  return NextResponse.json({ ok: true });
}
