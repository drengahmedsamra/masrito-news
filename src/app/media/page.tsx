import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Camera, Images, Play } from "lucide-react";
import { formatCairoDateTime } from "@/lib/dates";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { listMediaAlbums } from "@/lib/media-store";

export const revalidate = 604800;

export const metadata: Metadata = {
  title: `مكتبة الصور والفيديوهات | ${EDITORIAL_INFO.siteName}`,
  description:
    "ألبومات الصور وتقارير الفيديو المصورة من قلب الأحداث في مصر والعالم عبر مصريتو نيوز.",
  alternates: {
    canonical: "https://news.masrito.com/media",
  },
};

async function MediaLibraryView() {
  const albums = await listMediaAlbums();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[#0B111A] text-white p-6 sm:p-8 border-b-4 border-[#D90404] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <nav
            aria-label="مسار التصفح"
            className="text-xs text-white/60 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-[#ff7070] font-bold">
              مكتبة الصور والفيديوهات
            </span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3">
            <Images className="h-8 w-8 text-[#D90404]" aria-hidden="true" />
            <span>مكتبة الصور والفيديوهات</span>
          </h1>
          <p className="text-sm text-white/75 max-w-2xl">
            ألبومات مصورة وتغطيات فيديو من الفعاليات والأحداث والتقارير الحصرية
            بمصريتو نيوز.
          </p>
        </div>

        <span className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold shrink-0 self-start md:self-center">
          {albums.length} ألبوم
        </span>
      </div>

      {/* Albums Grid */}
      {albums.length === 0 ? (
        <div className="rounded-3xl border border-[#E4E7EC] bg-white p-12 text-center space-y-3 shadow-sm">
          <Images
            className="mx-auto h-10 w-10 text-[#D90404]/70"
            aria-hidden="true"
          />
          <p className="text-lg font-black text-[#0B111A]">
            لا توجد ألبومات منشورة في المكتبة حالياً
          </p>
          <p className="text-sm text-[#525D6D]">
            تظهر هنا ألبومات الصور والفيديوهات فور إضافتها من لوحة التحرير.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => (
            <Link
              key={album.id}
              href={`/media/${album.id}`}
              prefetch={false}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D90404]/50 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B111A]">
                {album.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={album.coverImageUrl}
                    alt={album.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/40">
                    <Images className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}

                <div className="absolute bottom-3 right-3 flex flex-wrap items-center gap-1.5">
                  {album.imageCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/80 px-2.5 py-1 text-[11px] font-black text-white backdrop-blur-sm">
                      <Camera className="h-3 w-3 text-[#ff7070]" aria-hidden="true" />
                      <span>{album.imageCount} صورة</span>
                    </span>
                  )}
                  {album.videoCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#D90404] px-2.5 py-1 text-[11px] font-black text-white shadow">
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>{album.videoCount} فيديو</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div className="space-y-1.5">
                  <h2 className="text-base font-black leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
                    {album.title}
                  </h2>
                  {album.description && (
                    <p className="text-xs leading-relaxed text-[#525D6D] line-clamp-2">
                      {album.description}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#F0F2F5] flex items-center justify-between gap-2 text-[11px] text-[#525D6D]">
                  <span className="font-bold text-[#0B111A]">
                    {album.authorName}
                  </span>
                  <time dateTime={album.createdAt}>
                    {formatCairoDateTime(album.createdAt)}
                  </time>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MediaLibraryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-40 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
          </div>
        </div>
      }
    >
      <MediaLibraryView />
    </Suspense>
  );
}
