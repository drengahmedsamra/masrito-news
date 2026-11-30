import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExternalLink, Clock, Newspaper, ArrowRight } from "lucide-react";
import { NewsCard } from "@/components/NewsCard";
import { NewsImage } from "@/components/NewsImage";
import { SectionHeader } from "@/components/SectionHeader";
import { ShareButtons } from "@/components/ShareButtons";
import { getEnrichedArticleDetails } from "@/lib/article-enricher";
import { CATEGORY_MAP } from "@/lib/categories";
import { formatCairoDateTime } from "@/lib/dates";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getArticleById } from "@/lib/news-aggregator";

type ArticlePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { id } = await params;
  const { article } = await getArticleById(id);
  if (!article) {
    return { title: "الخبر غير موجود" };
  }
  return {
    title: `${article.title} | ${EDITORIAL_INFO.siteName}`,
    description: article.summary,
  };
}

async function ArticleView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { article, related, payload } = await getArticleById(id);
  if (!article) {
    notFound();
  }

  const enriched = await getEnrichedArticleDetails(article.link);
  const finalImage = article.imageUrl || enriched.imageUrl;
  const category = CATEGORY_MAP[article.category];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="مسار التصفح"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-[#525D6D]"
      >
        <Link href="/" className="hover:text-[#D90404]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link
          href={`/category/${article.category}`}
          className="text-[#D90404] hover:underline"
        >
          {category?.name}
        </Link>
        <span>/</span>
        <span className="truncate max-w-md text-[#111827]">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Article Body */}
        <article className="lg:col-span-8 rounded-3xl border border-[#E4E7EC] bg-white p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/category/${article.category}`}
              className="rounded-md bg-[#D90404] px-3 py-1 text-xs font-black text-white"
            >
              {category?.name}
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0B111A] px-3 py-1 text-xs font-bold text-white">
              <Newspaper className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
              <span>المصدر: {article.sourceName}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black leading-snug text-[#0B111A]">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E4E7EC] py-3.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#525D6D]">
              <Clock className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
              <time dateTime={article.publishedAt}>
                {formatCairoDateTime(article.publishedAt)} بتوقيت القاهرة
              </time>
            </div>
            <ShareButtons title={article.title} />
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#0B111A]">
            <NewsImage
              src={finalImage}
              alt={article.title}
              category={article.category}
              priority
              className="h-full w-full"
            />
          </div>

          <div className="space-y-4 text-base sm:text-lg leading-loose text-[#1F2937]">
            <p className="font-bold text-[#0B111A] bg-[#F6F7F9] border-r-4 border-[#D90404] p-4 rounded-xl">
              {article.summary}
            </p>

            {enriched.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {/* Source attribution & direct link */}
          <div className="rounded-2xl bg-[#0B111A] p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#ff7070]">
                استيراد تلقائي — مصريتو نيوز
              </p>
              <p className="text-sm font-bold text-white">
                للاطلاع على النص الكامل والتفاصيل الإضافية من المصدر الأصلي (
                {article.sourceName}):
              </p>
            </div>
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D90404] px-5 py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors"
            >
              <span>قراءة الخبر من المصدر</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="pt-2">
            <Link
              href={`/category/${article.category}`}
              className="inline-flex items-center gap-2 text-sm font-extrabold text-[#D90404] hover:text-[#0B111A] transition-colors"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>العودة إلى قسم {category?.name}</span>
            </Link>
          </div>
        </article>

        {/* Related News Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-xs">
            <SectionHeader
              title={`المزيد في ${category?.name}`}
              href={`/category/${article.category}`}
            />
            <div>
              {related.map((item) => (
                <NewsCard
                  key={item.id}
                  article={item}
                  variant="compact"
                  referenceNowIso={payload.fetchedAt}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B111A] p-5 text-white space-y-3 border-t-4 border-[#D90404]">
            <p className="text-xs font-bold text-white/60">هيئة تحرير مصريتو نيوز</p>
            <p className="text-sm">
              <span className="text-white/65">{EDITORIAL_INFO.chairmanTitle}:</span>{" "}
              <strong className="font-black">{EDITORIAL_INFO.chairmanName}</strong>
            </p>
            <p className="text-sm">
              <span className="text-white/65">
                {EDITORIAL_INFO.editorInChiefTitle}:
              </span>{" "}
              <Link
                href="/editor-in-chief"
                className="font-black text-[#ff7070] hover:underline"
              >
                {EDITORIAL_INFO.editorInChiefName}
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="h-[520px] rounded-3xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <ArticleView params={params} />
    </Suspense>
  );
}
