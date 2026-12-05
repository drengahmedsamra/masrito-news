import type { MediaItemInput } from "./media-store";
import { normalizeYouTubeUrl } from "./youtube";

export function validateMediaImageUrl(raw: string): string {
  const val = raw.trim();
  if (!val) {
    throw new Error("رابط الصورة فارغ");
  }
  if (val.startsWith("https://") || val.startsWith("http://")) {
    return val;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(val)) {
    if (val.length > 2_000_000) {
      throw new Error("حجم إحدى الصور كبير جداً (الحد الأقصى 1.5 ميجابايت)");
    }
    return val;
  }
  throw new Error("أحد روابط الصور غير صالح");
}

export function validateOptionalCoverUrl(
  raw: string | null | undefined
): string | null | undefined {
  if (raw === undefined) return undefined;
  if (!raw || !raw.trim()) return null;
  return validateMediaImageUrl(raw);
}

export function sanitizeAlbumItems(rawItems: unknown): MediaItemInput[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("يرجى إضافة صورة واحدة أو فيديو يوتيوب واحد على الأقل للألبوم");
  }
  if (rawItems.length > 40) {
    throw new Error("الحد الأقصى للعناصر في الألبوم الواحد هو 40 عنصراً");
  }

  return rawItems.map((entry) => {
    const item = entry as {
      type?: unknown;
      url?: unknown;
      caption?: unknown;
    };
    const type = item.type === "video" ? "video" : "image";
    const rawUrl = typeof item.url === "string" ? item.url : "";
    const caption = typeof item.caption === "string" ? item.caption.trim() : "";

    if (type === "video") {
      const normalized = normalizeYouTubeUrl(rawUrl);
      if (!normalized) {
        throw new Error("يرجى إدخال رابط فيديو يوتيوب صالح");
      }
      return { type: "video", url: normalized, caption };
    }

    return {
      type: "image",
      url: validateMediaImageUrl(rawUrl),
      caption,
    };
  });
}
