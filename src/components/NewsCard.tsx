import Link from "next/link";
import { Play } from "lucide-react";
import { CATEGORY_MAP } from "@/lib/categories";
import type { NewsArticle } from "@/lib/news-types";
import { ArticleViewCount } from "./ArticleViewCount";
import { NewsImage } from "./NewsImage";
import { RelativeTime } from "./RelativeTime";

interface NewsCardProps {
  article: NewsArticle;
  variant?: "hero" | "standard" | "compact" | "dark";
  priority?: boolean;
  referenceNowIso?: string;
}

export function NewsCard({
  article,
  variant = "standard",
  priority = false,
  referenceNowIso,
}: NewsCardProps) {
  const category = CATEGORY_MAP[article.category];
  const href = `/article/${article.id}`;

  if (variant === "hero") {
    return (
      <article className="group relative overflow-hidden rounded-2xl bg-[#0B111A] shadow-md min-h-[320px] sm:min-h-[420px] flex flex-col justify-end">
        <Link href={href} prefetch={false} className="absolute inset-0">
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
            priority={priority}
            showWatermark
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B111A] via-[#0B111A]/65 to-transparent" />
        </Link>

        <div className="relative z-10 p-5 sm:p-7 space-y-3 pointer-events-none">
          <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
            <Link
              href={`/category/${article.category}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#D90404] px-3 py-1 text-xs font-black text-white hover:bg-[#A60303] transition-colors"
            >
              {article.isBreaking && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
              <span>{category?.name}</span>
            </Link>
            {article.videoUrl && (
              <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2.5 py-1 text-xs font-black text-white backdrop-blur-sm">
                <Play className="h-3 w-3 fill-[#D90404] text-[#D90404]" aria-hidden="true" />
                <span>فيديو</span>
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-3xl font-black leading-snug text-white group-hover:text-[#ffd6d6] transition-colors">
            <Link href={href} prefetch={false} className="pointer-events-auto">
              {article.title}
            </Link>
          </h2>

          <p className="hidden sm:line-clamp-2 text-sm text-white/80 leading-relaxed max-w-3xl">
            {article.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-white/75">
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
            />
            <span className="text-white/35" aria-hidden="true">
              •
            </span>
            <ArticleViewCount
              articleId={article.id}
              initialViews={article.views}
              showLabel
              iconClassName="h-3.5 w-3.5 text-[#ff7070]"
              className="inline-flex items-center gap-1 font-bold text-white/85"
            />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex items-start gap-3 py-3 border-b border-[#E4E7EC] last:border-b-0">
        <Link
          href={href}
          prefetch={false}
          className="relative shrink-0 w-24 h-20 rounded-xl overflow-hidden bg-[#111827]"
        >
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
            showWatermark
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <Link
              href={`/category/${article.category}`}
              className="text-[#D90404] hover:underline"
            >
              {category?.name}
            </Link>
          </div>
          <h3 className="text-sm font-extrabold leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
            <Link href={href} prefetch={false}>{article.title}</Link>
          </h3>
          <div className="flex items-center gap-2.5 text-[11px] text-[#525D6D]">
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
            />
            <span className="text-[#CBD5E1]" aria-hidden="true">
              •
            </span>
            <ArticleViewCount
              articleId={article.id}
              initialViews={article.views}
              iconClassName="h-3 w-3 text-[#D90404]"
              className="inline-flex items-center gap-1 font-semibold text-[#525D6D]"
            />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "dark") {
    return (
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141C28] transition-all hover:border-[#D90404]/70">
        <Link
          href={href}
          prefetch={false}
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B111A]"
        >
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
            showWatermark
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute top-3 right-3 rounded-md bg-[#D90404] px-2.5 py-0.5 text-[11px] font-black text-white shadow">
            {category?.name}
          </span>
          {article.videoUrl && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-black text-white shadow">
              <Play className="h-2.5 w-2.5 fill-[#D90404] text-[#D90404]" aria-hidden="true" />
              <span>فيديو</span>
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
          <div className="space-y-2">
            <h3 className="text-base font-extrabold leading-snug text-white group-hover:text-[#ff7070] transition-colors line-clamp-2">
              <Link href={href} prefetch={false}>{article.title}</Link>
            </h3>
            <p className="text-xs leading-relaxed text-white/70 line-clamp-2">
              {article.summary}
            </p>
          </div>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-white/65">
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
            />
            <ArticleViewCount
              articleId={article.id}
              initialViews={article.views}
              showLabel
              iconClassName="h-3.5 w-3.5 text-[#ff7070]"
              className="inline-flex items-center gap-1 font-semibold text-white/75"
            />
          </div>
        </div>
      </article>
    );
  }

  // Standard card
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D90404]/40 hover:shadow-md">
      <Link
        href={href}
        prefetch={false}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#111827]"
      >
        <NewsImage
          src={article.imageUrl}
          alt={article.title}
          category={article.category}
          priority={priority}
          showWatermark
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute top-3 right-3 rounded-md px-2.5 py-0.5 text-[11px] font-black text-white shadow ${
            article.category === "breaking" || article.category === "accidents"
              ? "bg-[#D90404]"
              : "bg-[#0B111A]/90"
          }`}
        >
          {category?.name}
        </span>
        {article.videoUrl && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-black text-white shadow">
            <Play className="h-2.5 w-2.5 fill-[#D90404] text-[#D90404]" aria-hidden="true" />
            <span>فيديو</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div className="space-y-2">
          <h3 className="text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
            <Link href={href} prefetch={false}>{article.title}</Link>
          </h3>
          <p className="text-xs leading-relaxed text-[#525D6D] line-clamp-2">
            {article.summary}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[#F0F2F5] flex items-center justify-between gap-2 text-[11px] text-[#525D6D]">
          {article.isEditorial && article.authorName ? (
            <span className="font-bold text-[#0B111A] truncate">
              كتب {article.authorName}
            </span>
          ) : (
            <ArticleViewCount
              articleId={article.id}
              initialViews={article.views}
              showLabel
              iconClassName="h-3.5 w-3.5 text-[#D90404]"
              className="inline-flex items-center gap-1 font-semibold text-[#525D6D]"
            />
          )}
          <div className="flex items-center gap-2 shrink-0">
            {article.isEditorial && article.authorName && (
              <>
                <ArticleViewCount
                  articleId={article.id}
                  initialViews={article.views}
                  iconClassName="h-3 w-3 text-[#D90404]"
                  className="inline-flex items-center gap-1 font-semibold text-[#525D6D]"
                />
                <span className="text-[#CBD5E1]" aria-hidden="true">
                  •
                </span>
              </>
            )}
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
