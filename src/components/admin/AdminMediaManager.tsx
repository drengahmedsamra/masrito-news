"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Edit3,
  ExternalLink,
  ImagePlus,
  Images,
  Link2,
  Play,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import type { MediaAlbumRecord, MediaItemType } from "@/lib/media-store";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
  normalizeYouTubeUrl,
} from "@/lib/youtube";

interface DraftMediaItem {
  localId: string;
  type: MediaItemType;
  url: string;
  caption: string;
}

interface AdminMediaManagerProps {
  initialAlbums: MediaAlbumRecord[];
  onFeedback: (msg: { type: "ok" | "err"; text: string } | null) => void;
  onAlbumsChange?: (albums: MediaAlbumRecord[]) => void;
}

async function compressAlbumImage(file: File): Promise<string> {
  const readerUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = readerUrl;
  });

  const maxWidth = 1100;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return readerUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

export function AdminMediaManager({
  initialAlbums,
  onFeedback,
  onAlbumsChange,
}: AdminMediaManagerProps) {
  const router = useRouter();
  const [albums, setAlbums] = useState<MediaAlbumRecord[]>(initialAlbums);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<DraftMediaItem[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoCaptionInput, setVideoCaptionInput] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [saving, setSaving] = useState(false);

  const syncAlbums = (next: MediaAlbumRecord[]) => {
    setAlbums(next);
    onAlbumsChange?.(next);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setItems([]);
    setImageUrlInput("");
    setVideoUrlInput("");
    setVideoCaptionInput("");
  };

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingFiles(true);
    onFeedback(null);
    try {
      const added: DraftMediaItem[] = [];
      for (const file of files) {
        const compressed = await compressAlbumImage(file);
        added.push({
          localId: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: "image",
          url: compressed,
          caption: "",
        });
      }
      setItems((prev) => [...prev, ...added]);
      onFeedback({
        type: "ok",
        text: `تمت إضافة ${added.length} صورة إلى الألبوم`,
      });
    } catch {
      onFeedback({ type: "err", text: "تعذر تجهيز إحدى الصور" });
    } finally {
      setUploadingFiles(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const raw = imageUrlInput.trim();
    if (!raw.startsWith("https://") && !raw.startsWith("http://")) {
      onFeedback({
        type: "err",
        text: "يرجى إدخال رابط صورة يبدأ بـ https:// أو http://",
      });
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        localId: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: "image",
        url: raw,
        caption: "",
      },
    ]);
    setImageUrlInput("");
    onFeedback(null);
  };

  const handleAddVideo = () => {
    try {
      const normalized = normalizeYouTubeUrl(videoUrlInput);
      if (!normalized) {
        onFeedback({ type: "err", text: "يرجى إدخال رابط فيديو يوتيوب" });
        return;
      }
      setItems((prev) => [
        ...prev,
        {
          localId: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: "video",
          url: normalized,
          caption: videoCaptionInput.trim(),
        },
      ]);
      setVideoUrlInput("");
      setVideoCaptionInput("");
      onFeedback(null);
    } catch (err) {
      onFeedback({
        type: "err",
        text:
          err instanceof Error ? err.message : "رابط فيديو يوتيوب غير صالح",
      });
    }
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      onFeedback({
        type: "err",
        text: "يرجى إضافة صورة واحدة أو فيديو يوتيوب واحد على الأقل للألبوم",
      });
      return;
    }

    setSaving(true);
    onFeedback(null);
    try {
      const endpoint = editingId
        ? `/api/admin/media/${editingId}`
        : "/api/admin/media";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          items: items.map(({ type, url, caption }) => ({
            type,
            url,
            caption,
          })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        album?: MediaAlbumRecord;
      };
      if (!res.ok || !data.album) {
        onFeedback({ type: "err", text: data.error || "تعذر حفظ الألبوم" });
        return;
      }

      if (editingId) {
        syncAlbums(albums.map((a) => (a.id === editingId ? data.album! : a)));
        onFeedback({ type: "ok", text: "تم تحديث الألبوم بنجاح" });
      } else {
        syncAlbums([data.album, ...albums]);
        onFeedback({
          type: "ok",
          text: "تم نشر الألبوم في مكتبة الصور والفيديوهات بنجاح",
        });
      }
      resetForm();
      router.refresh();
    } catch {
      onFeedback({ type: "err", text: "حدث خطأ أثناء الاتصال بالخادم" });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (album: MediaAlbumRecord) => {
    setEditingId(album.id);
    setTitle(album.title);
    setDescription(album.description);
    setItems(
      album.items.map((it) => ({
        localId: it.id,
        type: it.type,
        url: it.url,
        caption: it.caption,
      }))
    );
    onFeedback(null);
  };

  const handleDeleteAlbum = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الألبوم بجميع صوره وفيديوهاته نهائياً؟")) {
      return;
    }
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      syncAlbums(albums.filter((a) => a.id !== id));
      onFeedback({ type: "ok", text: "تم حذف الألبوم بنجاح" });
      router.refresh();
    } else {
      onFeedback({ type: "err", text: "تعذر حذف الألبوم" });
    }
  };

  return (
    <div className="space-y-8">
      {/* CREATE / EDIT ALBUM FORM */}
      <form
        onSubmit={handleSaveAlbum}
        className="rounded-3xl border border-[#E4E7EC] bg-white p-5 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-[#D90404]" aria-hidden="true" />
            <h2 className="text-lg font-black text-[#0B111A]">
              {editingId ? "تعديل الألبوم المحدد" : "إنشاء ألبوم صور وفيديوهات جديد"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-[#D90404] hover:underline cursor-pointer"
            >
              إلغاء التعديل وبدء ألبوم جديد
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-6 space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              عنوان الألبوم *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: جولة رئيس التحرير في معرض الكتاب..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              وصف مختصر للألبوم (اختياري)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="نبذة قصيرة عن محتوى الصور والفيديوهات..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm font-medium focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* ADD PHOTOS & VIDEOS CONTROLS */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Add Photos Box */}
          <div className="rounded-2xl border border-[#E4E7EC] bg-[#F6F7F9] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B111A]">
                <ImagePlus className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
                <span>إضافة صور للألبوم</span>
              </span>
              <span className="text-[11px] font-bold text-[#525D6D]">
                يمكنك اختيار أكثر من صورة معاً
              </span>
            </div>

            <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#D90404]/50 bg-white px-4 py-3.5 text-xs font-black text-[#D90404] hover:bg-[#D90404]/5 cursor-pointer">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>
                {uploadingFiles
                  ? "جاري تجهيز الصور..."
                  : "اختر صور من جهازك (صورة أو مجموعة صور)"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadingFiles}
                onChange={handleUploadImages}
                className="hidden"
              />
            </label>

            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="أو الصق رابط صورة: https://..."
                className="flex-1 rounded-xl border border-[#E4E7EC] bg-white px-3 py-2 text-xs font-bold text-left focus:border-[#D90404] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0B111A] px-3 py-2 text-xs font-bold text-white hover:bg-[#D90404] cursor-pointer shrink-0"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إضافة</span>
              </button>
            </div>
          </div>

          {/* Add YouTube Videos Box */}
          <div className="rounded-2xl border border-[#E4E7EC] bg-[#F6F7F9] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B111A]">
                <Video className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
                <span>إضافة فيديو يوتيوب للألبوم</span>
              </span>
              <span className="text-[11px] font-bold text-[#525D6D]">
                YouTube / youtu.be / Shorts
              </span>
            </div>

            <input
              type="url"
              dir="ltr"
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... أو https://youtu.be/..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-white px-3 py-2.5 text-xs font-bold text-left focus:border-[#D90404] focus:outline-none"
            />

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={videoCaptionInput}
                onChange={(e) => setVideoCaptionInput(e.target.value)}
                placeholder="عنوان أو وصف الفيديو (اختياري)..."
                className="flex-1 rounded-xl border border-[#E4E7EC] bg-white px-3 py-2 text-xs font-medium focus:border-[#D90404] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddVideo}
                className="inline-flex items-center gap-1 rounded-xl bg-[#D90404] px-3.5 py-2 text-xs font-black text-white hover:bg-[#A60303] cursor-pointer shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إضافة الفيديو</span>
              </button>
            </div>

            {videoUrlInput.trim() && !extractYouTubeVideoId(videoUrlInput) && (
              <p className="text-[11px] font-bold text-[#D90404]">
                تأكد من لصق رابط يوتيوب صحيح
              </p>
            )}
          </div>
        </div>

        {/* DRAFT ALBUM ITEMS GRID */}
        {items.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#0B111A]">
                محتويات الألبوم ({items.filter((i) => i.type === "image").length}{" "}
                صورة • {items.filter((i) => i.type === "video").length} فيديو)
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => {
                const thumb =
                  item.type === "video"
                    ? getYouTubeThumbnailUrl(item.url)
                    : item.url;
                return (
                  <div
                    key={item.localId}
                    className="rounded-2xl border border-[#E4E7EC] bg-[#F6F7F9] overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-[#0B111A]">
                      {thumb && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={item.caption || `عنصر ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span
                        className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-black text-white ${
                          item.type === "video" ? "bg-[#D90404]" : "bg-[#0B111A]/85"
                        }`}
                      >
                        {item.type === "video" ? (
                          <>
                            <Play className="h-2.5 w-2.5 fill-current" />
                            <span>فيديو يوتيوب</span>
                          </>
                        ) : (
                          <span>صورة #{idx + 1}</span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.filter((x) => x.localId !== item.localId)
                          )
                        }
                        aria-label="إزالة من الألبوم"
                        className="absolute top-2 left-2 rounded-lg bg-black/75 p-1.5 text-white hover:bg-[#D90404] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="p-2.5">
                      <input
                        type="text"
                        value={item.caption}
                        onChange={(e) => {
                          const val = e.target.value;
                          setItems((prev) =>
                            prev.map((x) =>
                              x.localId === item.localId
                                ? { ...x, caption: val }
                                : x
                            )
                          );
                        }}
                        placeholder="تعليق توضيحي (اختياري)..."
                        className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs font-medium focus:border-[#D90404] focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingFiles}
            className="rounded-xl bg-[#D90404] px-8 py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving
              ? "جاري الحفظ..."
              : editingId
                ? "حفظ تعديلات الألبوم"
                : "نشر الألبوم في المكتبة"}
          </button>
        </div>
      </form>

      {/* EXISTING ALBUMS LIST */}
      <div className="rounded-3xl border border-[#E4E7EC] bg-white overflow-hidden shadow-sm">
        <div className="border-b border-[#E4E7EC] bg-[#F6F7F9] px-5 py-4">
          <h2 className="text-base font-black text-[#0B111A]">
            الألبومات المنشورة ({albums.length})
          </h2>
        </div>

        {albums.length === 0 ? (
          <div className="p-10 text-center text-sm font-bold text-[#525D6D]">
            لا توجد ألبومات في مكتبة الصور والفيديوهات بعد.
          </div>
        ) : (
          <div className="divide-y divide-[#E4E7EC]">
            {albums.map((alb) => (
              <div
                key={alb.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F6F7F9]/70"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-[#0B111A]">
                    {alb.coverImageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={alb.coverImageUrl}
                        alt={alb.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded bg-[#0B111A] px-2 py-0.5 text-white">
                        {alb.imageCount} صورة
                      </span>
                      <span className="rounded bg-[#D90404] px-2 py-0.5 text-white">
                        {alb.videoCount} فيديو
                      </span>
                      <span className="text-[#525D6D]">{alb.authorName}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-[#0B111A] truncate">
                      {alb.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/media/${alb.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-xs font-bold text-[#111827] hover:border-[#0B111A]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>معاينة</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => startEdit(alb)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-xs font-bold text-[#111827] hover:border-[#D90404] hover:text-[#D90404] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlbum(alb.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D90404]/30 px-3 py-1.5 text-xs font-bold text-[#D90404] hover:bg-[#D90404] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>حذف الألبوم</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
