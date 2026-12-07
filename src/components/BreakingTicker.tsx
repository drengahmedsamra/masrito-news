"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { NewsArticle } from "@/lib/news-types";

export function BreakingTicker({
  initialItems = [],
}: {
  initialItems?: NewsArticle[];
}) {
  const [items, setItems] = useState<NewsArticle[]>(initialItems);

  useEffect(() => {
    if (initialItems.length > 0) return;
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/news?category=breaking&limit=10");
        if (!res.ok) return;
        const data = (await res.json()) as { articles?: NewsArticle[] };
        if (active && Array.isArray(data.articles)) {
          setItems(data.articles);
        }
      } catch {
        // Keep ticker bar stable if transient fetch error occurs
      }
    })();
    return () => {
      active = false;
    };
  }, [initialItems.length]);

  const displayItems = items.slice(0, 10);

  return (
    <div className="bg-[#0B111A] text-white border-b-2 border-[#D90404]">
      <div className="mx-auto max-w-7xl px-3 sm:px-4 flex items-center h-9 overflow-hidden">
        <Link
          href="/category/breaking"
          className="shrink-0 inline-flex items-center gap-2 bg-[#D90404] px-3.5 h-full text-xs font-black tracking-wide text-white hover:bg-[#A60303] transition-colors"
        >
          <span
            className="animate-pulse-dot inline-block h-2 w-2 rounded-full bg-white animate-pulse"
            aria-hidden="true"
          />
          <span>عاجل</span>
        </Link>

        <div className="ticker-wrapper relative flex-1 overflow-hidden mr-3">
          {displayItems.length > 0 && (
            <div className="ticker-track items-center gap-8 text-xs sm:text-sm font-semibold">
              {[...displayItems, ...displayItems].map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  href={`/article/${item.id}`}
                  prefetch={false}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap text-white/95 hover:text-[#ff7070] transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D90404]" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
