import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Camera, Clock, Play } from "lucide-react";
import { MediaAlbumViewer } from "@/components/MediaAlbumViewer";
import { ShareButtons } from "@/components/ShareButtons";
import { formatCairoDateTime } from "@/lib/dates";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getMediaAlbumCached } from "@/lib/media-store";

export const revalidate = 604800;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type AlbumPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: AlbumPageProps): Promise<Metadata> {
  const { id } = await params;
  const album = await getMediaAlbumCached(id);
  if (!album) {
    return { title: "الألبوم غير موجود" };
  }

  const url = `https://news.masrito.com/media/${album.id}`;
  const ogImageUrl = `https://news.masrito.com/api/og/media/${album.id}`;
  const description =
    album.description ||
    `ألبوم صور وفيديوهات: ${album.title} على ${EDITORIAL_INFO.siteName}`;

  return {
    title: `${album.title} | مكتبة الصور والفيديوهات`,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: album.title,
      description,
      url,
      type: "article",
      siteName: EDITORIAL_INFO.siteName,
      locale: "ar_EG",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: album.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: album.title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function AlbumDetailView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const album = await getMediaAlbumCached(id);
  if (!album) {
    notFound();
  }

  const photos = album.items.filter((i) => i.type === "image");
  const videos = album.items.filter((i) => i.type === "video");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <nav
        aria-label="مسار التصفح"
        className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#525D6D]"
      >
        <Link href="/" className="hover:text-[#D90404]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/media" className="text-[#D90404] hover:underline">
          مكتبة الصور والفيديوهات
        </Link>
        <span>/</span>
        <span className="truncate max-w-md text-[#111827]">{album.title}</span>
      </nav>

      <div className="rounded-3xl border border-[#E4E7EC] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-black">
          {photos.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0B111A] px-3 py-1 text-white">
              <Camera className="h-3.5 w-3.5 text-[#ff7070]" aria-hidden="true" />
              <span>{photos.length} صورة</span>
            </span>
          )}
          {videos.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#D90404] px-3 py-1 text-white">
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{videos.length} فيديو</span>
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-4xl font-black leading-snug text-[#0B111A]">
          {album.title}
        </h1>

        {album.description && (
          <p className="text-base leading-relaxed text-[#525D6D] max-w-3xl">
            {album.description}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E7EC] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-[#525D6D]">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
              <time dateTime={album.createdAt}>
                {formatCairoDateTime(album.createdAt)} بتوقيت القاهرة
              </time>
            </div>
            <span className="text-[#CBD5E1]" aria-hidden="true">
              •
            </span>
            <span className="font-bold text-[#0B111A]">{album.authorName}</span>
          </div>

          <ShareButtons title={album.title} />
        </div>
      </div>

      <MediaAlbumViewer
        albumTitle={album.title}
        photos={photos}
        videos={videos}
      />

      <div className="pt-2">
        <Link
          href="/media"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-[#D90404] hover:text-[#0B111A] transition-colors"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى مكتبة الصور والفيديوهات</span>
        </Link>
      </div>
    </div>
  );
}

export default function MediaAlbumPage({ params }: AlbumPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-44 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-96 rounded-3xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <AlbumDetailView params={params} />
    </Suspense>
  );
}
