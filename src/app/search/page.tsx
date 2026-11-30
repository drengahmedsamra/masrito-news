import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { NewsCard } from "@/components/NewsCard";
import { CATEGORIES, getCategoryBySlug } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { searchNews } from "@/lib/news-aggregator";

export const metadata: Metadata = {
  title: `البحث في الأخبار | ${EDITORIAL_INFO.siteName}`,
  description: "ابحث في أحدث أخبار مصر المستوردة لحظياً عبر مصريتو نيوز.",
};

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const catSlug = sp.cat ?? "";
  const activeCategory = catSlug ? getCategoryBySlug(catSlug) : undefined;

  const { results, payload } = await searchNews(q);
  const filtered = activeCategory
    ? results.filter((r) => r.category === activeCategory.slug)
    : results;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="rounded-3xl bg-[#0B111A] p-6 sm:p-8 text-white border-b-4 border-[#D90404] space-y-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black">
            البحث في أرشيف الأخبار اللحظي
          </h1>
          <p className="text-sm text-white/70">
            ابحث في {payload.totalFetched} خبراً مستورداً من المصادر المصرية
            والعربية
          </p>
        </div>

        <form
          action="/search"
          method="get"
          className="flex flex-col sm:flex-row gap-3"
        >
          {activeCategory && (
            <input type="hidden" name="cat" value={activeCategory.slug} />
          )}
          <div className="relative flex-1">
            <Search
              className="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#D90404]"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="ابحث عن خبر، شخصية، قرار، نادي رياضي..."
              className="w-full rounded-xl bg-white pr-11 pl-4 py-3 text-sm font-bold text-[#111827] placeholder:text-[#525D6D] focus:outline-none focus:ring-2 focus:ring-[#D90404]"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#D90404] px-7 py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer"
          >
            بحث
          </button>
        </form>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Link
            href={q ? `/search?q=${encodeURIComponent(q)}` : "/search"}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              !activeCategory
                ? "bg-[#D90404] text-white"
                : "bg-white/10 text-white/80 hover:bg-white/20"
            }`}
          >
            كل الأقسام
          </Link>
          {CATEGORIES.map((c) => {
            const href = q
              ? `/search?q=${encodeURIComponent(q)}&cat=${c.slug}`
              : `/search?cat=${c.slug}`;
            const selected = activeCategory?.slug === c.slug;
            return (
              <Link
                key={c.slug}
                href={href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  selected
                    ? "bg-[#D90404] text-white"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
        <p className="text-sm font-extrabold text-[#0B111A]">
          {q ? (
            <>
              نتائج البحث عن &quot;<span className="text-[#D90404]">{q}</span>
              &quot;: {filtered.length} خبر
            </>
          ) : (
            <>أحدث الأخبار المستوردة ({filtered.length})</>
          )}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-10 text-center space-y-3">
          <p className="text-lg font-black text-[#0B111A]">
            لم يتم العثور على أخبار مطابقة لبحثك
          </p>
          <p className="text-sm text-[#525D6D]">
            جرب البحث بكلمات أخرى مثل: مصر، الذهب، الأهلي، التعليم، الحكومة.
          </p>
          <Link
            href="/search"
            className="inline-block rounded-xl bg-[#D90404] px-5 py-2.5 text-xs font-black text-white hover:bg-[#A60303]"
          >
            عرض كل الأخبار
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 36).map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              variant="standard"
              referenceNowIso={payload.fetchedAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-48 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-72 rounded-2xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
