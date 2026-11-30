import Link from "next/link";
import { CATEGORY_MAP } from "@/lib/categories";
import type { NewsArticle } from "@/lib/news-types";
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
      <article className="group relative overflow-hidden rounded-2xl bg-[#0B111A] shadow-md min-h-[340px] sm:min-h-[440px] flex flex-col justify-end">
        <Link href={href} className="absolute inset-0">
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
            priority={priority}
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
            <span className="rounded-md bg-white/15 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-white/95">
              {article.sourceName}
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black leading-snug text-white group-hover:text-[#ffd6d6] transition-colors">
            <Link href={href} className="pointer-events-auto">
              {article.title}
            </Link>
          </h1>

          <p className="hidden sm:line-clamp-2 text-sm text-white/80 leading-relaxed max-w-3xl">
            {article.summary}
          </p>

          <div className="text-xs font-medium text-white/70">
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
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
          className="relative shrink-0 w-24 h-20 rounded-xl overflow-hidden bg-[#111827]"
        >
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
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
            <span className="text-[#98A2B3]">•</span>
            <span className="text-[#525D6D] truncate">{article.sourceName}</span>
          </div>
          <h3 className="text-sm font-extrabold leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
            <Link href={href}>{article.title}</Link>
          </h3>
          <div className="text-[11px] text-[#525D6D]">
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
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
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B111A]"
        >
          <NewsImage
            src={article.imageUrl}
            alt={article.title}
            category={article.category}
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute top-3 right-3 rounded-md bg-[#D90404] px-2.5 py-0.5 text-[11px] font-black text-white shadow">
            {category?.name}
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
          <div className="space-y-2">
            <h3 className="text-base font-extrabold leading-snug text-white group-hover:text-[#ff7070] transition-colors line-clamp-2">
              <Link href={href}>{article.title}</Link>
            </h3>
            <p className="text-xs leading-relaxed text-white/70 line-clamp-2">
              {article.summary}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px] text-white/60">
            <span className="font-bold text-white/80 truncate">
              {article.sourceName}
            </span>
            <RelativeTime
              isoDate={article.publishedAt}
              fallbackNowIso={referenceNowIso}
            />
          </div>
        </div>
      </article>
    );
  }

  // Standard card
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_2px_rgba(11,17,26,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#D90404]/40 hover:shadow-md">
      <Link
        href={href}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#111827]"
      >
        <NewsImage
          src={article.imageUrl}
          alt={article.title}
          category={article.category}
          priority={priority}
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
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div className="space-y-2">
          <h3 className="text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-2">
            <Link href={href}>{article.title}</Link>
          </h3>
          <p className="text-xs leading-relaxed text-[#525D6D] line-clamp-2">
            {article.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F0F2F5] text-[11px] text-[#525D6D]">
          <span className="font-bold text-[#0B111A] truncate">
            {article.sourceName}
          </span>
          <RelativeTime
            isoDate={article.publishedAt}
            fallbackNowIso={referenceNowIso}
          />
        </div>
      </div>
    </article>
  );
}
