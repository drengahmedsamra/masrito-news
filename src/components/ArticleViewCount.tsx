"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

const BASE_VIEW_OFFSET = 1000;

const cachedCounts = new Map<string, number>();
const listeners = new Map<string, Set<(views: number) => void>>();
const pendingIds = new Set<string>();
let batchTimer: ReturnType<typeof setTimeout> | null = null;

function notifyListeners(articleId: string, views: number) {
  cachedCounts.set(articleId, views);
  const subs = listeners.get(articleId);
  if (subs) {
    subs.forEach((cb) => cb(views));
  }
}

async function flushBatch() {
  batchTimer = null;
  if (pendingIds.size === 0) return;

  const batch = Array.from(pendingIds);
  pendingIds.clear();

  for (let i = 0; i < batch.length; i += 150) {
    const chunk = batch.slice(i, i + 150);
    try {
      const res = await fetch("/api/views/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: chunk }),
        cache: "no-store",
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { counts?: Record<string, number> };
      const counts = data.counts ?? {};
      for (const id of chunk) {
        const nextViews = Math.max(0, Number(counts[id] ?? 0));
        notifyListeners(id, nextViews);
      }
    } catch {
      // Ignore transient network errors; cached/initial counts remain visible
    }
  }
}

function scheduleBatchLookup(articleId: string) {
  pendingIds.add(articleId);
  if (!batchTimer) {
    batchTimer = setTimeout(() => {
      void flushBatch();
    }, 35);
  }
}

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
    let active = true;

    let subs = listeners.get(articleId);
    if (!subs) {
      subs = new Set();
      listeners.set(articleId, subs);
    }
    const onUpdate = (next: number) => {
      if (active) setViews(next);
    };
    subs.add(onUpdate);

    const cached = cachedCounts.get(articleId);
    if (typeof cached === "number" && cached !== safeInitial) {
      queueMicrotask(() => {
        if (active) setViews(Math.max(cached, safeInitial));
      });
    }

    if (track) {
      if (trackedIdRef.current !== articleId) {
        trackedIdRef.current = articleId;
        void (async () => {
          try {
            const res = await fetch(
              `/api/views/${encodeURIComponent(articleId)}`,
              {
                method: "POST",
                cache: "no-store",
              }
            );
            if (!res.ok) return;
            const data = (await res.json()) as { views?: number };
            if (typeof data.views === "number") {
              notifyListeners(articleId, Math.max(0, data.views));
            }
          } catch {
            // Ignore transient network errors
          }
        })();
      }
    } else {
      scheduleBatchLookup(articleId);
    }

    return () => {
      active = false;
      subs?.delete(onUpdate);
      if (subs && subs.size === 0) {
        listeners.delete(articleId);
      }
    };
  }, [articleId, safeInitial, track]);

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
