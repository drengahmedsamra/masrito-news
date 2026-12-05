import Image from "next/image";
import Link from "next/link";
import { CATEGORY_MAP } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getAggregatedNews } from "@/lib/news-aggregator";
import { BreakingTicker } from "./BreakingTicker";
import { NavBarClient } from "./NavBarClient";
import { SearchDialog } from "./SearchDialog";

export async function SiteHeader() {
  const payload = await getAggregatedNews();
  const previewItems = payload.articles.slice(0, 40).map((a) => ({
    id: a.id,
    title: a.title,
    categoryName: CATEGORY_MAP[a.category]?.name ?? "أخبار مصر",
  }));

  return (
    <header className="relative bg-white shadow-sm">
      {/* Row 1: Single-line Chairman & Editor-in-Chief bar (not sticky) */}
      <div className="bg-[#0B111A] text-white border-b-2 border-[#D90404]">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 h-9 flex items-center justify-center sm:justify-between gap-2 overflow-x-auto no-scrollbar text-[11px] sm:text-xs whitespace-nowrap">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-white/85">
              <span className="text-white/60">{EDITORIAL_INFO.chairmanTitle}:</span>{" "}
              <strong className="font-extrabold text-white">
                {EDITORIAL_INFO.chairmanName}
              </strong>
            </span>
            <span className="text-[#D90404] font-black" aria-hidden="true">
              |
            </span>
            <Link
              href="/editor-in-chief"
              className="inline-flex items-center gap-1 rounded bg-[#D90404] px-2 py-0.5 text-white hover:bg-[#A60303] transition-colors"
            >
              <span className="text-white/90">{EDITORIAL_INFO.editorInChiefTitle}:</span>
              <strong className="font-black">{EDITORIAL_INFO.editorInChiefName}</strong>
            </Link>
          </div>

          <div className="hidden sm:flex items-center gap-4">
            <Link
              href="/masrito"
              className="text-white hover:text-[#ff8a8a] transition-colors font-extrabold"
            >
              أخبار مصريتو
            </Link>
            <Link
              href="/media"
              className="text-white/85 hover:text-[#ff8a8a] transition-colors font-bold"
            >
              مكتبة الصور والفيديوهات
            </Link>
            <Link
              href="/about"
              className="text-white/75 hover:text-white transition-colors font-semibold"
            >
              هيئة التحرير
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Single-line Logo + Navigation + Search */}
      <div className="border-b border-[#E4E7EC] bg-white">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            className="shrink-0 flex items-center"
            aria-label="مصريتو نيوز - الصفحة الرئيسية"
          >
            <Image
              src="/images/masrito-logo.jpg"
              alt="شعار مصريتو نيوز"
              width={160}
              height={54}
              priority
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          <NavBarClient />

          <div className="shrink-0">
            <SearchDialog previewItems={previewItems} />
          </div>
        </div>
      </div>

      {/* Breaking News Ticker */}
      <BreakingTicker items={payload.breaking} />
    </header>
  );
}
