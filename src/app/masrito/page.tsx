import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { NewsCard } from "@/components/NewsCard";
import { SectionHeader } from "@/components/SectionHeader";
import { CATEGORIES } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const revalidate = 14400;

export const metadata: Metadata = {
  title: `أخبار مصريتو | ${EDITORIAL_INFO.siteName}`,
  description:
    "جميع الأخبار والتقارير الحصرية والمقالات المنشورة مباشرة عبر فريق تحرير مصريتو نيوز.",
  alternates: {
    canonical: "https://news.masrito.com/masrito",
  },
};

async function MasritoNewsView() {
  const payload = await getAggregatedNews();
  const items = payload.editorial;
  const lead = items[0];
  const rest = items.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="rounded-3xl bg-[#0B111A] text-white p-6 sm:p-8 border-b-4 border-[#D90404] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <nav
            aria-label="مسار التصفح"
            className="text-xs text-white/60 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-[#ff7070] font-bold">أخبار مصريتو</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3">
            <Newspaper className="h-8 w-8 text-[#D90404]" aria-hidden="true" />
            <span>أخبار مصريتو</span>
          </h1>
          <p className="text-sm text-white/75 max-w-2xl">
            الأخبار والتقارير والمقالات الخاصة الصادرة مباشرة عن هيئة تحرير
            مصريتو نيوز.
          </p>
        </div>

        <span className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold shrink-0 self-start md:self-center">
          {items.length} خبر خاص
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E7EC] bg-white p-10 text-center space-y-3 shadow-sm">
              <p className="text-lg font-black text-[#0B111A]">
                لا توجد أخبار منشورة في قسم أخبار مصريتو حالياً
              </p>
              <p className="text-sm text-[#525D6D]">
                تظهر هنا جميع الأخبار التي يتم نشرها مباشرة من لوحة تحرير
                مصريتو نيوز.
              </p>
            </div>
          ) : (
            <>
              {lead && (
                <NewsCard
                  article={lead}
                  variant="hero"
                  priority
                  referenceNowIso={payload.fetchedAt}
                />
              )}

              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {rest.map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      variant="standard"
                      referenceNowIso={payload.fetchedAt}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
            <SectionHeader title="عاجل الآن" href="/category/breaking" />
            <div>
              {payload.breaking.slice(0, 5).map((item) => (
                <NewsCard
                  key={item.id}
                  article={item}
                  variant="compact"
                  referenceNowIso={payload.fetchedAt}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B111A] p-5 text-white">
            <h2 className="text-base font-black mb-4 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-[#D90404]" />
              <span>أقسام أخرى في مصريتو نيوز</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/90 hover:border-[#D90404] hover:bg-[#D90404] transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function MasritoNewsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-40 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-96 rounded-2xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <MasritoNewsView />
    </Suspense>
  );
}
