import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Clock, ArrowRight, Play } from "lucide-react";
import { ArticleViewCount } from "@/components/ArticleViewCount";
import { NewsCard } from "@/components/NewsCard";
import { NewsImage } from "@/components/NewsImage";
import { SectionHeader } from "@/components/SectionHeader";
import { ShareButtons } from "@/components/ShareButtons";
import { getEnrichedArticleDetails } from "@/lib/article-enricher";
import { CATEGORY_MAP } from "@/lib/categories";
import { formatCairoDateTime } from "@/lib/dates";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getArticleById } from "@/lib/news-aggregator";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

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
  const url = `https://news.masrito.com/article/${article.id}`;
  const ogImageUrl = `https://news.masrito.com/api/og/article/${article.id}`;
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.summary,
      url,
      type: "article",
      publishedTime: article.publishedAt,
      siteName: EDITORIAL_INFO.siteName,
      locale: "ar_EG",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: [ogImageUrl],
    },
  };
}

async function ArticleView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { article, related, referenceNowIso } = await getArticleById(id);
  if (!article) {
    notFound();
  }
  const initialViews = article.views ?? 0;

  const editorialParagraphs = article.content
    ? article.content
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const enriched =
    article.isEditorial || editorialParagraphs.length > 0
      ? { imageUrl: null, paragraphs: [] as string[] }
      : await getEnrichedArticleDetails(article.link);
  const finalImage = article.imageUrl || enriched.imageUrl;
  const videoEmbedUrl = getYouTubeEmbedUrl(article.videoUrl);
  const hasDistinctCover = Boolean(
    finalImage && !finalImage.includes("img.youtube.com")
  );
  const bodyParagraphs =
    editorialParagraphs.length > 0 ? editorialParagraphs : enriched.paragraphs;
  const category = CATEGORY_MAP[article.category];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: "ar-EG",
    mainEntityOfPage: `https://news.masrito.com/article/${article.id}`,
    image: finalImage
      ? [finalImage]
      : ["https://news.masrito.com/images/masrito-logo.jpg"],
    author: {
      "@type": "Person",
      name: article.authorName || EDITORIAL_INFO.editorInChiefName,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: EDITORIAL_INFO.siteName,
      logo: {
        "@type": "ImageObject",
        url: "https://news.masrito.com/images/masrito-logo.jpg",
      },
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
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
        <article className="lg:col-span-8 rounded-3xl border border-[#E4E7EC] bg-white p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/category/${article.category}`}
              className="rounded-md bg-[#D90404] px-3 py-1 text-xs font-black text-white"
            >
              {category?.name}
            </Link>
            {article.isEditorial && article.authorName && (
              <span className="rounded-md bg-[#0B111A] px-3 py-1 text-xs font-bold text-white">
                كتب {article.authorName}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black leading-snug text-[#0B111A]">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E4E7EC] py-3.5">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-medium text-[#525D6D]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
                <time dateTime={article.publishedAt}>
                  {formatCairoDateTime(article.publishedAt)} بتوقيت القاهرة
                </time>
              </div>
              <ArticleViewCount
                articleId={article.id}
                initialViews={initialViews}
                track
                showLabel
                iconClassName="h-4 w-4 text-[#D90404]"
                className="inline-flex items-center gap-1.5 font-bold text-[#0B111A]"
              />
            </div>
            <ShareButtons title={article.title} />
          </div>

          {videoEmbedUrl && !hasDistinctCover ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-sm">
              <iframe
                src={videoEmbedUrl}
                title={article.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#0B111A]">
              <NewsImage
                src={finalImage}
                alt={article.title}
                category={article.category}
                priority
                showWatermark
                className="h-full w-full"
              />
            </div>
          )}

          <div className="space-y-4 text-base sm:text-lg leading-loose text-[#1F2937]">
            <p className="font-bold text-[#0B111A] bg-[#F6F7F9] border-r-4 border-[#D90404] p-4 rounded-xl">
              {article.summary}
            </p>

            {videoEmbedUrl && hasDistinctCover && (
              <div className="space-y-2 py-1">
                <div className="inline-flex items-center gap-2 text-sm font-black text-[#0B111A]">
                  <Play
                    className="h-4 w-4 fill-[#D90404] text-[#D90404]"
                    aria-hidden="true"
                  />
                  <span>فيديو الخبر</span>
                </div>
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#E4E7EC] bg-black shadow-sm">
                  <iframe
                    src={videoEmbedUrl}
                    title={article.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            )}

            {bodyParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E4E7EC]">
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
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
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
                  referenceNowIso={referenceNowIso}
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
