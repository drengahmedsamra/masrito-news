import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NewsCard } from "@/components/NewsCard";
import { SectionHeader } from "@/components/SectionHeader";
import { CATEGORIES, getCategoryBySlug } from "@/lib/categories";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const revalidate = 14400;
export const dynamicParams = false;

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "القسم غير موجود" };
  }
  return {
    title: category.name,
    description: category.description,
    alternates: {
      canonical: `https://news.masrito.com/category/${category.slug}`,
    },
  };
}

async function CategoryView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const payload = await getAggregatedNews();
  const items = payload.byCategory[category.slug];
  const lead = items.find((i) => Boolean(i.imageUrl)) ?? items[0];
  const rest = items.filter((i) => i.id !== lead?.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Category Header Banner */}
      <div className="rounded-3xl bg-[#0B111A] text-white p-6 sm:p-8 border-b-4 border-[#D90404] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <nav aria-label="مسار التصفح" className="text-xs text-white/60 flex items-center gap-2">
            <Link href="/" className="hover:text-white">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-[#ff7070] font-bold">{category.name}</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-black">{category.name}</h1>
          <p className="text-sm text-white/75 max-w-2xl">
            {category.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            {items.length} خبر
          </span>
        </div>
      </div>

      {/* Content Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E7EC] bg-white p-10 text-center space-y-3 shadow-sm">
              <p className="text-lg font-black text-[#0B111A]">
                لا توجد مقالات منشورة في قسم {category.name} حالياً
              </p>
              <p className="text-sm text-[#525D6D]">
                تظهر هنا المقالات فور نشرها من لوحة تحرير مصريتو نيوز.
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
              {CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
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

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-40 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-96 rounded-2xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <CategoryView params={params} />
    </Suspense>
  );
}
