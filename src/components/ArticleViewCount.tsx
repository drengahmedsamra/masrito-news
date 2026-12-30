"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

const BASE_VIEW_OFFSET = 1000;

interface ArticleViewCountProps {
  articleId: string;
  initialViews?: number;
  track?: boolean;
  showLabel?: boolean;
  className?: string;
  iconClassName?: string;
}

export function ArticleViewCount({
  articleId,
  initialViews = 0,
  track = false,
  showLabel = false,
  className = "inline-flex items-center gap-1",
  iconClassName = "h-3.5 w-3.5",
}: ArticleViewCountProps) {
  const safeInitial = Math.max(0, Math.floor(initialViews));
  const [views, setViews] = useState<number>(safeInitial);
  const trackedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!track) return;
    if (trackedIdRef.current === articleId) return;
    trackedIdRef.current = articleId;

    const sessionKey = `masrito_viewed_${articleId}`;
    try {
      if (sessionStorage.getItem(sessionKey) === "1") {
        return;
      }
      sessionStorage.setItem(sessionKey, "1");
    } catch {
      // sessionStorage may be unavailable in private browsing
    }

    let active = true;
    queueMicrotask(() => {
      if (active) setViews((prev) => prev + 1);
    });

    void fetch(`/api/views/${encodeURIComponent(articleId)}`, {
      method: "POST",
      cache: "no-store",
      keepalive: true,
    }).catch(() => {
      // Ignore transient network errors
    });

    return () => {
      active = false;
    };
  }, [articleId, track]);

  const displayViews = BASE_VIEW_OFFSET + views;

  return (
    <span
      className={`${className} tabular-nums`}
      title={`${displayViews}+ زيارة`}
    >
      <Eye className={iconClassName} aria-hidden="true" />
      <span dir="ltr">{displayViews}+</span>
      {showLabel && <span>زيارة</span>}
    </span>
  );
}
