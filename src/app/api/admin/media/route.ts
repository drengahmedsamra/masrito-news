import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { createMediaAlbum, listAdminMediaAlbums } from "@/lib/media-store";
import {
  sanitizeAlbumItems,
  validateOptionalCoverUrl,
} from "@/lib/media-validation";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const albums = await listAdminMediaAlbums(
    user.role === "admin" ? undefined : user.id
  );
  return NextResponse.json({ albums });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      coverImageUrl?: string | null;
      items?: unknown;
    };

    const title = (body.title ?? "").trim();
    if (title.length < 3) {
      return NextResponse.json(
        { error: "يرجى كتابة عنوان واضح للألبوم (3 أحرف على الأقل)" },
        { status: 400 }
      );
    }

    const items = sanitizeAlbumItems(body.items);
    const coverImageUrl = validateOptionalCoverUrl(body.coverImageUrl) ?? null;

    const created = await createMediaAlbum({
      title,
      description: (body.description ?? "").trim(),
      coverImageUrl,
      authorId: user.id,
      authorName: user.name,
      items,
    });

    revalidateTag("media", "max");
    return NextResponse.json({ ok: true, album: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "تعذر إنشاء الألبوم",
      },
      { status: 400 }
    );
  }
}
