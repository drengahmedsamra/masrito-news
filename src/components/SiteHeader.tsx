import Image from "next/image";
import Link from "next/link";
import { Radio, Users } from "lucide-react";
import { CATEGORY_MAP } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getAggregatedNews } from "@/lib/news-aggregator";
import { BreakingTicker } from "./BreakingTicker";
import { CairoClock } from "./CairoClock";
import { NavBarClient } from "./NavBarClient";
import { RefreshButton } from "./RefreshButton";
import { SearchDialog } from "./SearchDialog";

export async function SiteHeader() {
  const payload = await getAggregatedNews();
  const previewItems = payload.articles.slice(0, 40).map((a) => ({
    id: a.id,
    title: a.title,
    sourceName: a.sourceName,
    categoryName: CATEGORY_MAP[a.category]?.name ?? "أخبار مصر",
  }));

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top Masthead Bar (Black & Red Accent) */}
      <div className="bg-[#0B111A] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <CairoClock />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-white/85">
              <span>
                <span className="text-white/55">
                  {EDITORIAL_INFO.chairmanTitle}:
                </span>{" "}
                <strong className="text-white font-extrabold">
                  {EDITORIAL_INFO.chairmanName}
                </strong>
              </span>
              <span className="text-[#D90404]" aria-hidden="true">
                |
              </span>
              <span>
                <span className="text-white/55">
                  {EDITORIAL_INFO.editorInChiefTitle}:
                </span>{" "}
                <strong className="text-white font-extrabold">
                  {EDITORIAL_INFO.editorInChiefName}
                </strong>
              </span>
            </div>

            <div className="hidden md:flex items-center gap-3 border-r border-white/15 pr-3">
              <Link
                href="/sources"
                className="inline-flex items-center gap-1 text-white/80 hover:text-white transition-colors"
              >
                <Radio className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
                <span>المصادر التلقائية</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1 text-white/80 hover:text-white transition-colors"
              >
                <Users className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
                <span>هيئة التحرير</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Brand Row */}
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 group"
          aria-label="مصريتو نيوز - الصفحة الرئيسية"
        >
          <Image
            src="/images/masrito-logo.jpg"
            alt="شعار مصريتو نيوز"
            width={190}
            height={64}
            priority
            className="h-11 sm:h-13 w-auto object-contain"
          />
          <div className="hidden xl:block border-r-2 border-[#D90404] pr-3">
            <p className="text-xs font-extrabold text-[#111827]">
              {EDITORIAL_INFO.tagline}
            </p>
            <p className="text-[11px] font-medium text-[#525D6D]">
              تغطية إخبارية مصرية شاملة على مدار الساعة
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <SearchDialog previewItems={previewItems} />
          <div className="hidden sm:block">
            <RefreshButton compact />
          </div>
        </div>
      </div>

      {/* Responsive Category Navbar */}
      <NavBarClient />

      {/* Breaking News Ticker */}
      <BreakingTicker items={payload.breaking} />
    </header>
  );
}
