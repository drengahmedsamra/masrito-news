"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, Play, X, ZoomIn } from "lucide-react";
import type { MediaItemRecord } from "@/lib/media-store";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

interface MediaAlbumViewerProps {
  albumTitle: string;
  photos: MediaItemRecord[];
  videos: MediaItemRecord[];
}

export function MediaAlbumViewer({
  albumTitle,
  photos,
  videos,
}: MediaAlbumViewerProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <div className="space-y-10">
      {/* YOUTUBE VIDEOS IN ALBUM */}
      {videos.length > 0 && (
        <section aria-label="فيديوهات الألبوم" className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E4E7EC] pb-3">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#D90404] text-white">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-[#0B111A]">
              فيديوهات الألبوم ({videos.length})
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 ${
              videos.length > 1 ? "lg:grid-cols-2" : "max-w-4xl"
            }`}
          >
            {videos.map((video, idx) => {
              const embedUrl = getYouTubeEmbedUrl(video.url);
              if (!embedUrl) return null;
              return (
                <div
                  key={video.id}
                  className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <iframe
                      src={embedUrl}
                      title={video.caption || `${albumTitle} - فيديو ${idx + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  {video.caption && (
                    <p className="px-4 py-3 text-sm font-bold text-[#111827] bg-white">
                      {video.caption}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PHOTOS IN ALBUM */}
      {photos.length > 0 && (
        <section aria-label="صور الألبوم" className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E4E7EC] pb-3">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B111A] text-white">
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-[#0B111A]">
              معرض الصور ({photos.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group text-right overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D90404]/50 hover:shadow-md cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111827]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.caption || `${albumTitle} - صورة ${idx + 1}`}
                    loading={idx < 3 ? "eager" : "lazy"}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تكبير</span>
                  </span>
                </div>
                {photo.caption && (
                  <p className="p-3.5 text-xs sm:text-sm font-bold text-[#111827] leading-relaxed">
                    {photo.caption}
                  </p>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* FULLSCREEN PHOTO LIGHTBOX */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="عارض صور الألبوم"
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center gap-4"
          >
            <div className="flex w-full items-center justify-between text-white">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold tabular-nums">
                {activeIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="إغلاق الصورة"
                className="rounded-full bg-white/10 p-2 text-white hover:bg-[#D90404] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex w-full items-center justify-center">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label="الصورة السابقة"
                  className="absolute right-2 z-10 rounded-full bg-black/70 p-2.5 text-white hover:bg-[#D90404] cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || albumTitle}
                className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                  aria-label="الصورة التالية"
                  className="absolute left-2 z-10 rounded-full bg-black/70 p-2.5 text-white hover:bg-[#D90404] cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
              )}
            </div>

            {activePhoto.caption && (
              <p className="rounded-xl bg-white/10 px-4 py-2 text-center text-sm font-bold text-white">
                {activePhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
