"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { formatCairoHeaderDate } from "@/lib/dates";

export function CairoClock() {
  const [formatted, setFormatted] = useState<{
    gregorian: string;
    hijri: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    const update = () => setFormatted(formatCairoHeaderDate(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!formatted) {
    return (
      <div className="flex items-center gap-3 text-xs text-white/75 min-h-[18px]">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
          <span>القاهرة - مصر</span>
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
        <span>{formatted.gregorian}</span>
      </span>
      {formatted.hijri && (
        <span className="hidden sm:inline text-white/60">
          • {formatted.hijri} هـ
        </span>
      )}
      <span className="inline-flex items-center gap-1 text-white/75">
        <Clock className="h-3 w-3 text-[#D90404]" aria-hidden="true" />
        <span>{formatted.time} بتوقيت القاهرة</span>
      </span>
    </div>
  );
}
