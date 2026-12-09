"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleFacebookShare = () => {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleWhatsappShare = () => {
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} - ${window.location.href}`)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        // fallback to copy
      }
    }
    handleCopy();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleFacebookShare}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#1877F2] px-3.5 py-2 text-xs font-black text-white hover:bg-[#145dbf] transition-colors cursor-pointer"
      >
        <span>فيسبوك</span>
      </button>

      <button
        type="button"
        onClick={handleWhatsappShare}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#0B111A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#D90404] transition-colors cursor-pointer"
      >
        <span>واتساب</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2 text-xs font-bold text-[#111827] hover:border-[#D90404] hover:text-[#D90404] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>تم نسخ الرابط</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
            <span>نسخ الرابط</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2 text-xs font-bold text-[#111827] hover:border-[#0B111A] transition-colors cursor-pointer"
      >
        <Share2 className="h-3.5 w-3.5 text-[#0B111A]" aria-hidden="true" />
        <span>مشاركة</span>
      </button>
    </div>
  );
}
