import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCategoryBySlug } from "@/lib/categories";
import {
  deleteEditorialArticle,
  getEditorialArticleById,
  updateEditorialArticle,
} from "@/lib/editorial-store";
import { normalizeYouTubeUrl } from "@/lib/youtube";

type RouteCtx = { params: Promise<{ id: string }> };

function validateImageUrl(raw: string | undefined | null): string | null | undefined {
  if (raw === undefined) return undefined;
  if (!raw || !raw.trim()) return null;
  const val = raw.trim();
  if (val.startsWith("https://") || val.startsWith("http://")) {
    return val;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(val)) {
    if (val.length > 2_000_000) {
      throw new Error("حجم الصورة كبير جداً");
    }
    return val;
  }
  throw new Error("رابط الصورة غير صالح");
}

export async function PATCH(req: NextRequest, context: RouteCtx) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getEditorialArticleById(id);
  if (!existing) {
    return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
  }

  if (user.role !== "admin" && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية تعديل أخبار محرر آخر" },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      summary?: string;
      content?: string;
      category?: string;
      imageUrl?: string | null;
      videoUrl?: string | null;
      isBreaking?: boolean;
      isFeatured?: boolean;
      status?: "published" | "draft";
    };

    const cat = body.category ? getCategoryBySlug(body.category) : undefined;
    if (body.category && !cat) {
      return NextResponse.json({ error: "القسم غير صحيح" }, { status: 400 });
    }

    const updated = await updateEditorialArticle(id, {
      title: body.title,
      summary: body.summary,
      content: body.content,
      category: cat?.slug,
      imageUrl: validateImageUrl(body.imageUrl),
      videoUrl:
        body.videoUrl === undefined
          ? undefined
          : normalizeYouTubeUrl(body.videoUrl),
      isBreaking: body.isBreaking,
      isFeatured: user.role === "admin" ? body.isFeatured : existing.isFeatured,
      status: body.status,
    });

    revalidateTag("news", "max");
    revalidateTag("editorial", "max");
    revalidatePath(`/article/${id}`);
    return NextResponse.json({ ok: true, article: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "فشل التعديل" },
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
  const existing = await getEditorialArticleById(id);
  if (!existing) {
    return NextResponse.json({ error: "الخبر غير موجود" }, { status: 404 });
  }

  if (user.role !== "admin" && existing.authorId !== user.id) {
    return NextResponse.json(
      { error: "لا تملك صلاحية حذف أخبار محرر آخر" },
      { status: 403 }
    );
  }

  await deleteEditorialArticle(id);
  revalidateTag("news", "max");
  revalidateTag("editorial", "max");
  revalidatePath(`/article/${id}`);
  return NextResponse.json({ ok: true });
}
