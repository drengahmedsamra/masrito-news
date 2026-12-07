import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Camera, Flame, Images, Play, Sparkles } from "lucide-react";
import { ArticleViewCount } from "@/components/ArticleViewCount";
import { DailyInsightsStrip } from "@/components/DailyInsightsStrip";
import { NewsCard } from "@/components/NewsCard";
import { RelativeTime } from "@/components/RelativeTime";
import { SectionHeader } from "@/components/SectionHeader";
import { CATEGORY_MAP } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { listMediaAlbums } from "@/lib/media-store";
import { getAggregatedNews } from "@/lib/news-aggregator";
import type { NewsArticle } from "@/lib/news-types";

export const revalidate = 14400;

function pickHeroArticle(articles: NewsArticle[]): NewsArticle | undefined {
  return (
    articles.find((a) => a.isFeatured) ??
    articles.find((a) => Boolean(a.imageUrl)) ??
    articles[0]
  );
}

async function HomeContent() {
  const [payload, albums] = await Promise.all([
    getAggregatedNews(),
    listMediaAlbums(),
  ]);
  const { byCategory, breaking, articles, editorial, fetchedAt } = payload;

  const hero = pickHeroArticle(articles);
  const secondaryHero = articles
    .filter((a) => a.id !== hero?.id)
    .slice(0, 2);

  const urgentSidebar = breaking
    .filter((a) => a.id !== hero?.id)
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-12">
      <h1 className="sr-only">
        مصريتو نيوز — بوابة إخبارية مصرية شاملة لأخبار مصر والعالم لحظة بلحظة
      </h1>
      {/* HERO + BREAKING PANEL */}
      <section aria-label="الخبر الرئيسي والأخبار العاجلة">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Primary Hero + 2 Featured */}
          <div className="lg:col-span-8 space-y-5">
            {hero && (
              <NewsCard
                article={hero}
                variant="hero"
                priority
                referenceNowIso={fetchedAt}
              />
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {secondaryHero.map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  variant="standard"
                  referenceNowIso={fetchedAt}
                />
              ))}
            </div>
          </div>

          {/* Breaking News Live Feed Column */}
          <aside className="lg:col-span-4 flex flex-col rounded-2xl bg-[#0B111A] text-white border border-white/10 shadow-md overflow-hidden">
            <div className="flex items-center justify-between bg-[#D90404] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 fill-current" aria-hidden="true" />
                <h2 className="text-base font-black">أخبار عاجلة ومباشرة</h2>
              </div>
              <Link
                href="/category/breaking"
                className="text-xs font-extrabold text-white/95 hover:underline"
              >
                الكل
              </Link>
            </div>

            <div className="divide-y divide-white/10 px-5 py-2 flex-1">
              {urgentSidebar.map((item, idx) => (
                <article key={item.id} className="py-3.5 group">
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-[#ff7070]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#D90404]/25 text-[10px] text-white">
                        {idx + 1}
                      </span>
                      <span>{CATEGORY_MAP[item.category]?.name}</span>
                    </span>
                    <span className="flex items-center gap-2 text-white/55">
                      <ArticleViewCount
                        articleId={item.id}
                        initialViews={item.views}
                        iconClassName="h-3 w-3 text-[#ff7070]"
                        className="inline-flex items-center gap-1 text-white/70"
                      />
                      <span className="text-white/30" aria-hidden="true">
                        •
                      </span>
                      <RelativeTime
                        isoDate={item.publishedAt}
                        fallbackNowIso={fetchedAt}
                      />
                    </span>
                  </div>
                  <h3 className="text-sm font-bold leading-snug text-white/95 group-hover:text-[#ff7070] transition-colors line-clamp-2">
                    <Link href={`/article/${item.id}`} prefetch={false}>{item.title}</Link>
                  </h3>
                </article>
              ))}
            </div>

            <div className="border-t border-white/10 bg-black/30 p-4">
              <Link
                href="/category/breaking"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-extrabold text-white hover:bg-[#D90404] transition-colors"
              >
                <span>متابعة كل الأخبار العاجلة</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* DAILY LIVE WIDGETS: GOOGLE TRENDS + GOLD PRICES + WEATHER */}
      <DailyInsightsStrip />

      {/* DEDICATED MASRITO NEWS (NON-IMPORTED EDITORIAL ARTICLES) */}
      <section
        aria-label="أخبار مصريتو"
        className="rounded-3xl border border-[#D90404]/25 bg-white p-5 sm:p-7 shadow-sm"
      >
        <SectionHeader
          title="أخبار مصريتو"
          href="/masrito"
          accent="red"
          subtitle="الأخبار والتقارير الخاصة الصادرة مباشرة من تحرير مصريتو نيوز"
        />
        {editorial.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E4E7EC] bg-[#F6F7F9] p-8 text-center text-sm font-bold text-[#525D6D]">
            تظهر هنا باستمرار جميع الأخبار والتقارير الخاصة المنشورة عبر لوحة
            تحرير مصريتو نيوز.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {editorial.slice(0, 8).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        )}
      </section>

      {/* POLITICS & ECONOMY */}
      <section aria-label="السياسة والاقتصاد" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeader
            title="سياسة وشؤون مصر"
            href="/category/politics"
            accent="red"
            subtitle="متابعة القرارات الرسمية والحكومة والبرلمان والدبلوماسية المصرية"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {byCategory.politics.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-4">
          <SectionHeader
            title="اقتصاد وأسواق"
            href="/category/economy"
            accent="black"
            subtitle="الذهب والدولار والبورصة والمشروعات"
          />
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            {byCategory.economy.slice(0, 6).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="compact"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>
      </section>

      {/* OPINION ARTICLES (AUTHORED) & INTERNATIONAL */}
      {byCategory.opinion.length > 0 && (
        <section aria-label="مقالات رأي">
          <SectionHeader
            title="مقالات رأي"
            href="/category/opinion"
            accent="red"
            subtitle="تحليلات ومقالات كتّاب ومحرري مصريتو نيوز"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {byCategory.opinion.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </section>
      )}

      <section aria-label="أخبار دولية">
        <SectionHeader
          title="دولي وعالمي"
          href="/category/international"
          accent="black"
          subtitle="متابعة الأحداث العالمية والقضايا الإقليمية والدبلوماسية الدولية"
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {byCategory.international.slice(0, 4).map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              variant="standard"
              referenceNowIso={fetchedAt}
            />
          ))}
        </div>
      </section>

      {/* DARK EDITORIAL SPOTLIGHT: SPORTS & ACCIDENTS */}
      <section
        aria-label="الرياضة والحوادث"
        className="rounded-3xl bg-[#0B111A] px-5 py-8 sm:px-8 text-white shadow-lg border-t-4 border-[#D90404]"
      >
        <div className="space-y-10">
          <div>
            <SectionHeader
              title="رياضة مصرية وعالمية"
              href="/category/sports"
              accent="red"
              subtitle="الأهلي والزمالك ومنتخب مصر والدوريات العالمية"
              darkSurface
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {byCategory.sports.slice(0, 4).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  variant="dark"
                  referenceNowIso={fetchedAt}
                />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              title="حوادث وقضايا"
              href="/category/accidents"
              accent="red"
              subtitle="تحقيقات النيابة العامة والجهود الأمنية وأحكام القضاء"
              darkSurface
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {byCategory.accidents.slice(0, 4).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  variant="dark"
                  referenceNowIso={fetchedAt}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TECH & EDUCATION */}
      <section aria-label="التكنولوجيا والتعليم" className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <SectionHeader
            title="تكنولوجيا واتصالات"
            href="/category/tech"
            accent="black"
            subtitle="التحول الرقمي والذكاء الاصطناعي والهواتف"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {byCategory.tech.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>

        <div>
          <SectionHeader
            title="تعليم وجامعات"
            href="/category/education"
            accent="red"
            subtitle="التربية والتعليم والثانوية العامة والجامعات المصرية"
          />
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            {byCategory.education.slice(0, 5).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="compact"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ARTS & VARIETY */}
      <section aria-label="الفن والمنوعات" className="space-y-10">
        <div>
          <SectionHeader
            title="فن وثقافة"
            href="/category/arts"
            accent="red"
            subtitle="السينما والدراما المصرية والمهرجانات والحفلات"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {byCategory.arts.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>

        <div>
          <SectionHeader
            title="منوعات ومجتمع"
            href="/category/variety"
            accent="black"
            subtitle="الصحة والطقس والسياحة واللايف ستايل"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {byCategory.variety.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="standard"
                referenceNowIso={fetchedAt}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PHOTO & VIDEO LIBRARY */}
      {albums.length > 0 && (
        <section aria-label="مكتبة الصور والفيديوهات">
          <SectionHeader
            title="مكتبة الصور والفيديوهات"
            href="/media"
            accent="red"
            subtitle="ألبومات الصور وتقارير الفيديو الحصرية عبر مصريتو نيوز"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {albums.slice(0, 4).map((album) => (
              <Link
                key={album.id}
                href={`/media/${album.id}`}
                prefetch={false}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D90404]/40 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B111A]">
                  {album.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={album.coverImageUrl}
                      alt={album.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/40">
                      <Images className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                    {album.imageCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-black/80 px-2 py-0.5 text-[10px] font-black text-white">
                        <Camera className="h-3 w-3 text-[#ff7070]" aria-hidden="true" />
                        <span>{album.imageCount}</span>
                      </span>
                    )}
                    {album.videoCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#D90404] px-2 py-0.5 text-[10px] font-black text-white">
                        <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        <span>{album.videoCount}</span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
                    {album.title}
                  </h3>
                  {album.description && (
                    <p className="text-xs text-[#525D6D] line-clamp-1">
                      {album.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Editorial Banner */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2 text-center md:text-right">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D90404]/10 px-3 py-1 text-xs font-black text-[#D90404]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>بوابة {EDITORIAL_INFO.siteName} الإخبارية</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0B111A]">
            {EDITORIAL_INFO.tagline}
          </h2>
          <p className="text-sm text-[#525D6D] max-w-2xl">
            تغطية صحفية متواصلة لأهم الأحداث في مصر والعالم على مدار الساعة
            تحت إشراف رئيس التحرير {EDITORIAL_INFO.editorInChiefName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/editor-in-chief"
            className="rounded-xl bg-[#D90404] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#A60303] transition-colors"
          >
            صفحة رئيس التحرير
          </Link>
          <Link
            href="/about"
            className="rounded-xl border border-[#0B111A] px-5 py-3 text-sm font-extrabold text-[#0B111A] hover:bg-[#0B111A] hover:text-white transition-colors"
          >
            هيئة التحرير
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-96 rounded-2xl bg-[#E4E7EC] animate-pulse" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
            <div className="h-64 rounded-2xl bg-[#E4E7EC] animate-pulse" />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
