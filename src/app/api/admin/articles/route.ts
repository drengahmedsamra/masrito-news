import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCategoryBySlug } from "@/lib/categories";
import {
  createEditorialArticle,
  listAdminArticles,
} from "@/lib/editorial-store";
import { sendPushToAllSubscribers } from "@/lib/push-service";
import { normalizeYouTubeUrl } from "@/lib/youtube";

function validateImageUrl(raw: string | undefined | null): string | null {
  if (!raw || !raw.trim()) return null;
  const val = raw.trim();
  if (val.startsWith("https://") || val.startsWith("http://")) {
    return val;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(val)) {
    if (val.length > 2_000_000) {
      throw new Error("حجم الصورة كبير جداً (الحد الأقصى 1.5 ميجابايت)");
    }
    return val;
  }
  throw new Error("رابط الصورة غير صالح");
}

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const articles = await listAdminArticles(
    user.role === "admin" ? undefined : user.id
  );
  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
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
      sendPush?: boolean;
      status?: "published" | "draft";
    };

    const title = (body.title ?? "").trim();
    const content = (body.content ?? "").trim();
    const summary =
      (body.summary ?? "").trim() ||
      (content.length > 220 ? content.slice(0, 217) + "..." : content);

    if (title.length < 5) {
      return NextResponse.json(
        { error: "يرجى كتابة عنوان واضح للخبر (5 أحرف على الأقل)" },
        { status: 400 }
      );
    }
    if (content.length < 15) {
      return NextResponse.json(
        { error: "يرجى كتابة نص الخبر كاملاً" },
        { status: 400 }
      );
    }

    const cat = getCategoryBySlug(body.category ?? "");
    if (!cat) {
      return NextResponse.json(
        { error: "يرجى اختيار قسم صحيح" },
        { status: 400 }
      );
    }

    const imageUrl = validateImageUrl(body.imageUrl);
    const videoUrl = normalizeYouTubeUrl(body.videoUrl);
    const status = body.status === "draft" ? "draft" : "published";

    const created = await createEditorialArticle({
      title,
      summary,
      content,
      category: cat.slug,
      imageUrl,
      videoUrl,
      isBreaking: Boolean(body.isBreaking),
      isFeatured: user.role === "admin" ? Boolean(body.isFeatured) : false,
      status,
      authorId: user.id,
      authorName: user.name,
    });

    revalidateTag("news", "max");
    revalidateTag("editorial", "max");

    let pushResult: { sent: number; failed: number } | undefined;
    if (body.sendPush && status === "published") {
      try {
        const res = await sendPushToAllSubscribers({
          title: body.isBreaking ? "عاجل | مصريتو نيوز" : "مصريتو نيوز",
          body: created.title,
          url: `/article/${created.id}`,
        });
        pushResult = { sent: res.sent, failed: res.failed };
      } catch {
        // Don't fail article publishing if push fails
      }
    }

    return NextResponse.json(
      { ok: true, article: created, pushResult },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "تعذر حفظ الخبر، حاول مجدداً",
      },
      { status: 400 }
    );
  }
}
