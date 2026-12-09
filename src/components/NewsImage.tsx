"use client";

import { useState } from "react";
import { CATEGORY_MAP, type CategorySlug } from "@/lib/categories";

interface NewsImageProps {
  src: string | null;
  alt: string;
  category: CategorySlug;
  priority?: boolean;
  className?: string;
  showWatermark?: boolean;
}

export function NewsImage({
  src,
  alt,
  category,
  priority = false,
  className = "",
  showWatermark = false,
}: NewsImageProps) {
  const [failed, setFailed] = useState(false);
  const categoryName = CATEGORY_MAP[category]?.name ?? "أخبار مصر";

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#0B111A] via-[#172030] to-[#26070B] flex flex-col items-center justify-center select-none ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#D90404_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="absolute top-0 inset-x-0 h-1 bg-[#D90404]" />
        <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D90404]" />
            <span className="text-sm font-black tracking-wide text-white">
              مصريتو <span className="text-[#D90404]">نيوز</span>
            </span>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-bold text-white/90">
            {categoryName}
          </span>
        </div>
      </div>
    );
  }

  const shouldOverlayLogo =
    showWatermark &&
    !src.startsWith("/api/images/") &&
    !src.startsWith("data:image/");

  if (!shouldOverlayLogo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        onError={() => setFailed(true)}
        className={`object-cover bg-[#111827] ${className}`}
      />
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#111827] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center rounded-lg border border-[#D90404]/40 bg-white/95 px-2 py-1 shadow-md"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/masrito-logo.jpg"
          alt=""
          className="h-4 sm:h-5 w-auto object-contain"
        />
      </span>
    </div>
  );
}
