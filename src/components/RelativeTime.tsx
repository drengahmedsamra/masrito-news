"use client";

import { useEffect, useState } from "react";
import { formatArabicRelativeTime, formatCairoDateTime } from "@/lib/dates";

export function RelativeTime({
  isoDate,
  fallbackNowIso,
}: {
  isoDate: string;
  fallbackNowIso?: string;
}) {
  const [label, setLabel] = useState<string>(() => {
    const refMs = fallbackNowIso ? new Date(fallbackNowIso).getTime() : NaN;
    if (!Number.isNaN(refMs)) {
      return formatArabicRelativeTime(isoDate, refMs);
    }
    return formatCairoDateTime(isoDate);
  });

  useEffect(() => {
    const refresh = () => {
      setLabel(formatArabicRelativeTime(isoDate, Date.now()));
    };
    const raf = requestAnimationFrame(refresh);
    const interval = setInterval(refresh, 60_000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
  }, [isoDate]);

  return (
    <time dateTime={isoDate} title={formatCairoDateTime(isoDate)}>
      {label}
    </time>
  );
}
