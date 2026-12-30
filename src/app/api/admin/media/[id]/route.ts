import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import {
  deleteMediaAlbum,
  getMediaAlbumById,
  updateMediaAlbum,
} from "@/lib/media-store";
import {
  sanitizeAlbumItems,
  validateOptionalCoverUrl,
} from "@/lib/media-validation";

type RouteCtx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteCtx) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getMediaAlbumById(id);
  if (!existing) {
    return NextResponse.json({ error: "الألبوم غير موجود" }, { status: 404 });
  }

  if (user.role !== "admin" && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية تعديل ألبوم محرر آخر" },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      coverImageUrl?: string | null;
      items?: unknown;
    };

    if (body.title !== undefined && body.title.trim().length < 3) {
      return NextResponse.json(
        { error: "يرجى كتابة عنوان واضح للألبوم" },
        { status: 400 }
      );
    }

    const items =
      body.items !== undefined ? sanitizeAlbumItems(body.items) : undefined;
    const coverImageUrl = validateOptionalCoverUrl(body.coverImageUrl);

    const updated = await updateMediaAlbum(id, {
      title: body.title,
      description: body.description,
      coverImageUrl,
      items,
    });

    revalidateTag("media", "max");
    revalidatePath(`/media/${id}`);
    return NextResponse.json({ ok: true, album: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "تعذر تحديث الألبوم" },
      { status: 400 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteCtx) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getMediaAlbumById(id);
  if (!existing) {
    return NextResponse.json({ error: "الألبوم غير موجود" }, { status: 404 });
  }

  if (user.role !== "admin" && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية حذف ألبوم محرر آخر" },
      { status: 403 }
    );
  }

  await deleteMediaAlbum(id);
  revalidateTag("media", "max");
  revalidatePath(`/media/${id}`);
  return NextResponse.json({ ok: true });
}
