import crypto from "node:crypto";
import { cache } from "react";
import Parser from "rss-parser";
import { unstable_cache } from "next/cache";
import { verifyRssArticle } from "./article-enricher";
import {
  getCachedNewsArticleById,
  listRecentCachedNews,
  upsertCachedNewsArticles,
} from "./cached-news-store";
import { CATEGORIES, type CategorySlug } from "./categories";
import { parseNewsDate } from "./dates";
import {
  getCachedEditorialArticleById,
  listPublishedEditorialArticles,
} from "./editorial-store";
import { FALLBACK_NEWS } from "./fallback-news";
import type {
  AggregatedNewsPayload,
  NewsArticle,
  SourceStatus,
} from "./news-types";
import { RSS_SOURCES, type RssSourceConfig } from "./rss-sources";
import { getArticleViewsMap } from "./views-store";
import { getYouTubeThumbnailUrl } from "./youtube";

type CustomFeedItem = {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  description?: string;
  enclosure?: { url?: string; type?: string };
  mediaContent?: { $?: { url?: string } } | Array<{ $?: { url?: string } }>;
  mediaThumbnail?: { $?: { url?: string } };
  source?: string | { _?: string; $?: { url?: string } };
};

const parser = new Parser<Record<string, unknown>, CustomFeedItem>({
  customFields: {
    item: [
      ["media:content", "mediaContent"],
      ["media:thumbnail", "mediaThumbnail"],
      ["description", "description"],
      ["source", "source"],
    ],
  },
});

const globalForCache = globalThis as typeof globalThis & {
  __masritoLastGoodPayload?: AggregatedNewsPayload;
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCodePoint(n) : "";
    });
}

function stripSourcePhrases(input: string): string {
  return input
    .replace(/المصدر\s*:\s*[^\n.،]+/gi, " ")
    .replace(/\s*(?:لـ|ل)?\s*اليوم السابع\s*[:\-–—]?\s*/g, " ")
    .replace(/\s*(?:لـ|ل)?\s*المصري اليوم\s*[:\-–—]?\s*/g, " ")
    .replace(/\s*(?:لـ|ل)?\s*سكاي نيوز عربية\s*[:\-–—]?\s*/g, " ")
    .replace(/\s*(?:لـ|ل)?\s*بي بي سي\s*[:\-–—]?\s*/g, " ")
    .replace(/\s+:\s+/g, ": ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtmlAndBoilerplate(rawHtml: string | undefined, title: string): string {
  if (!rawHtml) return "";
  let text = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  text = stripSourcePhrases(decodeHtmlEntities(text));

  if (title && text.startsWith(title)) {
    text = text.slice(title.length).trim();
  }
  // Remove leading punctuation leftovers
  text = text.replace(/^[-–—:،.\s]+/, "").trim();
  if (text.length < 15) return "";
  if (text.length > 260) {
    text = text.slice(0, 257).trimEnd() + "...";
  }
  return text;
}

function extractImageUrl(item: CustomFeedItem): string | null {
  if (item.enclosure?.url && isValidHttpImage(item.enclosure.url)) {
    return upgradeToHttps(item.enclosure.url);
  }
  if (Array.isArray(item.mediaContent)) {
    const first = item.mediaContent.find((m) => m?.$?.url && isValidHttpImage(m.$.url));
    if (first?.$?.url) return upgradeToHttps(first.$.url);
  } else if (item.mediaContent?.$?.url && isValidHttpImage(item.mediaContent.$.url)) {
    return upgradeToHttps(item.mediaContent.$.url);
  }
  if (item.mediaThumbnail?.$?.url && isValidHttpImage(item.mediaThumbnail.$.url)) {
    return upgradeToHttps(item.mediaThumbnail.$.url);
  }

  const html = item.content || item.description || "";
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch?.[1] && isValidHttpImage(imgMatch[1])) {
    return upgradeToHttps(imgMatch[1]);
  }
  return null;
}

function isValidHttpImage(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  if (
    /favicon|1x1|pixel|spacer|blank\.|no-image|default-thumb|placeholder/i.test(
      url
    )
  ) {
    return false;
  }
  return true;
}

function upgradeToHttps(url: string): string {
  return url.replace(/^http:\/\//i, "https://");
}

function extractSourceAndTitle(
  rawTitle: string,
  item: CustomFeedItem,
  sourceConfig: RssSourceConfig
): { title: string; sourceName: string; sourceDomain: string } {
  let title = decodeHtmlEntities(rawTitle).replace(/\s+/g, " ").trim();
  let sourceName = sourceConfig.name.split(" - ")[0].trim();
  let sourceDomain = safeHostname(sourceConfig.url);

  // Extract explicit <source> tag from Google News
  if (typeof item.source === "string" && item.source.trim()) {
    sourceName = item.source.trim();
  } else if (item.source && typeof item.source === "object") {
    if (item.source._) sourceName = item.source._.trim();
    if (item.source.$?.url) sourceDomain = safeHostname(item.source.$.url);
  }

  // Strip trailing " - SourceName" if present
  const dashIdx = title.lastIndexOf(" - ");
  if (dashIdx > 18) {
    const suffix = title.slice(dashIdx + 3).trim();
    if (suffix.length >= 2 && suffix.length <= 45) {
      if (!sourceName) {
        sourceName = suffix;
      }
      title = title.slice(0, dashIdx).trim();
    }
  }

  if (item.link) {
    sourceDomain = safeHostname(item.link);
  }

  title = stripSourcePhrases(title).replace(/^[:\-–—\s]+/, "").trim();

  return { title, sourceName, sourceDomain };
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "masritonews.com";
  }
}

function classifyArticle(
  title: string,
  summary: string,
  defaultCategory: CategorySlug | "auto"
): CategorySlug {
  if (defaultCategory !== "auto") return defaultCategory;

  const haystack = `${title} ${summary}`;
  let bestSlug: CategorySlug = "politics";
  let bestScore = 0;

  for (const cat of CATEGORIES) {
    if (cat.slug === "breaking" || cat.slug === "opinion") continue;
    let score = 0;
    for (const kw of cat.keywords) {
      if (haystack.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestSlug = cat.slug;
    }
  }
  return bestSlug;
}

function createStableId(link: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(link.trim())
    .digest("base64url")
    .slice(0, 14);
  return hash;
}

async function fetchFeedTextWithRetry(url: string): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  }
  throw lastError;
}

async function fetchSingleFeed(source: RssSourceConfig): Promise<{
  items: NewsArticle[];
  status: SourceStatus;
}> {
  const started = Date.now();
  try {
    const xml = await fetchFeedTextWithRetry(source.url);
    const feed = await parser.parseString(xml);
    const articles: NewsArticle[] = [];

    for (const rawItem of (feed.items ?? []).slice(0, 30)) {
      const rawTitle = rawItem.title?.trim();
      const rawLink = rawItem.link?.trim();
      if (!rawTitle || !rawLink) continue;

      // Skip Google News opaque redirect URLs that cannot open directly
      if (rawLink.includes("news.google.com")) continue;

      const { title, sourceName, sourceDomain } = extractSourceAndTitle(
        rawTitle,
        rawItem,
        source
      );
      if (title.length < 12) continue;

      const imageUrl = extractImageUrl(rawItem);
      // Strict requirement: skip any RSS article without a real image
      if (!imageUrl) continue;

      const summary = stripHtmlAndBoilerplate(
        rawItem.description || rawItem.content || rawItem.contentSnippet,
        title
      );
      // Strict requirement: skip empty or outlet-name-only items
      if (!summary || summary.length < 30) continue;

      const category = classifyArticle(title, summary, source.defaultCategory);
      const publishedDate = parseNewsDate(rawItem.isoDate || rawItem.pubDate);

      articles.push({
        id: createStableId(rawLink),
        title,
        summary,
        link: rawLink,
        sourceName,
        sourceDomain,
        category,
        imageUrl,
        publishedAt: publishedDate.toISOString(),
        isBreaking: category === "breaking" || title.includes("عاجل"),
      });
    }

    return {
      items: articles,
      status: {
        id: source.id,
        name: source.name,
        url: source.url,
        defaultCategory: source.defaultCategory,
        status: articles.length > 0 ? "ok" : "error",
        itemCount: articles.length,
        latencyMs: Date.now() - started,
        errorMessage: articles.length === 0 ? "لم يتم العثور على عناصر" : undefined,
      },
    };
  } catch (error) {
    return {
      items: [],
      status: {
        id: source.id,
        name: source.name,
        url: source.url,
        defaultCategory: source.defaultCategory,
        status: "error",
        itemCount: 0,
        latencyMs: Date.now() - started,
        errorMessage: error instanceof Error ? error.message : "فشل الاتصال بالمصدر",
      },
    };
  }
}

function resolvePublicEditorialImage(
  id: string,
  updatedAt: string,
  imageUrl: string | null,
  videoUrl: string | null
): string | null {
  if (imageUrl && imageUrl.startsWith("data:image/")) {
    const version = new Date(updatedAt).getTime();
    return `/api/images/article/${id}?v=${version}`;
  }
  return imageUrl ?? getYouTubeThumbnailUrl(videoUrl);
}

function normalizeTitleKey(title: string): string {
  return title
    .replace(/[^\u0600-\u06FFa-zA-Z0-9]/g, "")
    .slice(0, 48);
}

async function runLiveAggregation(): Promise<AggregatedNewsPayload> {
  const directSources = RSS_SOURCES.filter((s) => s.throttleGroup !== "youm7");
  const youm7Sources = RSS_SOURCES.filter((s) => s.throttleGroup === "youm7");

  const fetchYoum7Batched = async () => {
    const results: Awaited<ReturnType<typeof fetchSingleFeed>>[] = [];
    for (let i = 0; i < youm7Sources.length; i += 6) {
      const batch = youm7Sources.slice(i, i + 6);
      const batchResults = await Promise.all(batch.map(fetchSingleFeed));
      results.push(...batchResults);
      if (i + 6 < youm7Sources.length) {
        await new Promise((r) => setTimeout(r, 80));
      }
    }
    return results;
  };

  // Run regional/international feeds and Youm7 batches in parallel for ~1s total refresh
  const [directResults, youm7Results] = await Promise.all([
    Promise.all(directSources.map(fetchSingleFeed)),
    fetchYoum7Batched(),
  ]);

  const allResults = [...youm7Results, ...directResults];
  const statuses = allResults.map((r) => r.status);
  const rawArticles = allResults.flatMap((r) => r.items);

  // Deduplicate by normalized title or ID, preferring items with real images
  const dedupedMap = new Map<string, NewsArticle>();
  for (const article of rawArticles) {
    const key = normalizeTitleKey(article.title);
    const existing = dedupedMap.get(key);
    if (!existing) {
      dedupedMap.set(key, article);
    } else if (!existing.imageUrl && article.imageUrl) {
      dedupedMap.set(key, {
        ...article,
        category: existing.category,
      });
    }
  }

  const candidates = Array.from(dedupedMap.values()).sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  // Load previously verified RSS articles from Postgres so permanent URLs never 404
  const dbCached = await listRecentCachedNews(350);
  const dbById = new Map(dbCached.map((a) => [a.id, a]));
  const dbByLink = new Map(dbCached.map((a) => [a.link, a]));

  const alreadyVerified: NewsArticle[] = [];
  const unverified: NewsArticle[] = [];

  for (const item of candidates) {
    const cached = dbById.get(item.id) ?? dbByLink.get(item.link);
    if (cached && cached.imageUrl) {
      alreadyVerified.push({
        ...item,
        id: cached.id,
        imageUrl: cached.imageUrl,
        content: undefined,
      });
    } else {
      unverified.push(item);
    }
  }

  // Pick balanced newest unverified candidates across categories
  const selectedToVerify: NewsArticle[] = [];
  const selectedIds = new Set<string>();
  const perCategoryCap = dbCached.length >= 40 ? 3 : 6;
  const maxVerifyPerRun = dbCached.length >= 40 ? 20 : 45;

  for (const cat of CATEGORIES) {
    if (cat.slug === "opinion") continue;
    let count = 0;
    for (const c of unverified) {
      if (c.category !== cat.slug || selectedIds.has(c.id)) continue;
      selectedToVerify.push(c);
      selectedIds.add(c.id);
      count++;
      if (count >= perCategoryCap || selectedToVerify.length >= maxVerifyPerRun) {
        break;
      }
    }
    if (selectedToVerify.length >= maxVerifyPerRun) break;
  }

  for (const c of unverified) {
    if (selectedToVerify.length >= maxVerifyPerRun) break;
    if (selectedIds.has(c.id)) continue;
    selectedToVerify.push(c);
    selectedIds.add(c.id);
  }

  // Verify live image + readable body content in parallel batches of 12
  const newlyVerified: NewsArticle[] = [];
  for (let i = 0; i < selectedToVerify.length; i += 12) {
    const batch = selectedToVerify.slice(i, i + 12);
    const verifiedBatch = await Promise.all(
      batch.map(async (item) => {
        const verified = await verifyRssArticle(item.link, item.imageUrl);
        if (!verified) return null;
        return {
          ...item,
          imageUrl: verified.imageUrl,
          content: verified.content,
        } satisfies NewsArticle;
      })
    );
    for (const v of verifiedBatch) {
      if (v) newlyVerified.push(v);
    }
  }

  if (newlyVerified.length > 0) {
    await upsertCachedNewsArticles(newlyVerified);
  }

  // Merge newly verified + cached verified articles, deduplicated cleanly (strip full content from list payload)
  const verifiedRssMap = new Map<string, NewsArticle>();
  for (const item of [...newlyVerified, ...alreadyVerified, ...dbCached]) {
    if (!item.imageUrl) continue;
    const titleKey = normalizeTitleKey(item.title);
    if (!verifiedRssMap.has(titleKey)) {
      verifiedRssMap.set(titleKey, {
        ...item,
        content: undefined,
      });
    }
  }

  let articles = Array.from(verifiedRssMap.values()).slice(0, 350);
  let usedFallback = false;

  if (articles.length === 0) {
    if (globalForCache.__masritoLastGoodPayload) {
      return globalForCache.__masritoLastGoodPayload;
    }
    articles = FALLBACK_NEWS;
    usedFallback = true;
  }

  // Merge manually published editorial articles from Neon Postgres first
  const editorialRows = await listPublishedEditorialArticles();
  const editorialArticles: NewsArticle[] = editorialRows.map((row) => ({
    id: row.id,
    title: row.title,
    summary: row.summary,
    link: `/article/${row.id}`,
    sourceName: "مصريتو نيوز",
    sourceDomain: "news.masrito.com",
    category: row.category,
    imageUrl: resolvePublicEditorialImage(
      row.id,
      row.updatedAt,
      row.imageUrl,
      row.videoUrl
    ),
    videoUrl: row.videoUrl,
    publishedAt: row.publishedAt,
    isBreaking: row.isBreaking || row.category === "breaking",
    isFeatured: row.isFeatured,
    pinnedAt: row.pinnedAt ?? row.updatedAt,
    isEditorial: true,
    authorName: row.authorName,
  }));

  // Merge editorial and imported articles, sorted strictly newest-first,
  // while keeping the most recently pinned featured article permanently at #1.
  const combinedArticles = [...editorialArticles, ...articles];
  const dedupedCombined = Array.from(
    new Map(combinedArticles.map((a) => [a.id, a])).values()
  );

  let activeFeatured: NewsArticle | null = null;
  for (const item of dedupedCombined) {
    if (!item.isFeatured) continue;
    if (!activeFeatured) {
      activeFeatured = item;
      continue;
    }
    const itemPinMs = new Date(item.pinnedAt ?? item.publishedAt).getTime();
    const activePinMs = new Date(
      activeFeatured.pinnedAt ?? activeFeatured.publishedAt
    ).getTime();
    if (itemPinMs > activePinMs) {
      activeFeatured = item;
    }
  }
  const activeFeaturedId = activeFeatured?.id ?? null;

  const sortWithFeaturedFirst = (a: NewsArticle, b: NewsArticle) => {
    if (a.id === activeFeaturedId) return -1;
    if (b.id === activeFeaturedId) return 1;
    return (
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  };

  dedupedCombined.sort(sortWithFeaturedFirst);
  const editorial = dedupedCombined.filter((a) => a.isEditorial);

  const viewsMap = await getArticleViewsMap(dedupedCombined.map((a) => a.id));
  for (const item of dedupedCombined) {
    item.views = viewsMap[item.id] ?? 0;
  }

  const byCategory = Object.fromEntries(
    CATEGORIES.map((c) => [c.slug, [] as NewsArticle[]])
  ) as Record<CategorySlug, NewsArticle[]>;

  for (const item of dedupedCombined) {
    if (byCategory[item.category]) {
      byCategory[item.category].push(item);
    }
  }

  // Ensure breaking section includes breaking-flagged items & editorial breaking news
  const flaggedBreaking = dedupedCombined.filter(
    (a) => a.isBreaking && a.category !== "breaking"
  );
  if (flaggedBreaking.length > 0) {
    byCategory.breaking = [...flaggedBreaking, ...byCategory.breaking];
  }
  if (byCategory.breaking.length < 6) {
    const extras = dedupedCombined
      .filter((a) => a.category !== "breaking" && !a.isBreaking)
      .slice(0, 10 - byCategory.breaking.length);
    byCategory.breaking = [...byCategory.breaking, ...extras];
  }

  // Ensure every news category (except authored-only opinion) has visual image-backed articles
  for (const cat of CATEGORIES) {
    if (cat.slug === "opinion") continue;
    if (byCategory[cat.slug].length < 4) {
      const existingIds = new Set(byCategory[cat.slug].map((i) => i.id));
      const extras = dedupedCombined
        .filter((a) => !existingIds.has(a.id) && Boolean(a.imageUrl))
        .slice(0, 4 - byCategory[cat.slug].length);
      if (byCategory[cat.slug].length === 0 && extras.length === 0) {
        byCategory[cat.slug] = FALLBACK_NEWS.filter((f) => f.category === cat.slug);
      } else if (extras.length > 0 && byCategory[cat.slug].length === 0) {
        byCategory[cat.slug] = extras;
      }
    }
  }

  const breaking = byCategory.breaking.slice(0, 15);

  const payload: AggregatedNewsPayload = {
    articles: dedupedCombined,
    editorial,
    byCategory,
    breaking,
    sources: statuses,
    fetchedAt: new Date().toISOString(),
    totalFetched: dedupedCombined.length,
    usedFallback,
  };

  if (!usedFallback) {
    globalForCache.__masritoLastGoodPayload = payload;
  }

  return payload;
}

export const getAggregatedNews = unstable_cache(
  runLiveAggregation,
  ["aggregated-news-v1"],
  {
    revalidate: 14400,
    tags: ["news"],
  }
);

const getCachedRssArticleById = unstable_cache(
  async (id: string): Promise<NewsArticle | null> =>
    getCachedNewsArticleById(id),
  ["cached-news-article-by-id-v1"],
  {
    revalidate: 86400,
    tags: ["articles"],
  }
);

export const getArticleById = cache(async function getArticleById(id: string): Promise<{
  article: NewsArticle | null;
  related: NewsArticle[];
  referenceNowIso: string;
}> {
  const payload = await getAggregatedNews();
  const referenceNowIso = payload.fetchedAt;
  const cachedViews =
    payload.articles.find((a) => a.id === id)?.views ?? 0;
  let article: NewsArticle | null = null;

  if (id.startsWith("ed-")) {
    const dbRow = await getCachedEditorialArticleById(id);
    if (dbRow && dbRow.status === "published") {
      article = {
        id: dbRow.id,
        title: dbRow.title,
        summary: dbRow.summary,
        content: dbRow.content,
        link: `/article/${dbRow.id}`,
        sourceName: "مصريتو نيوز",
        sourceDomain: "news.masrito.com",
        category: dbRow.category,
        imageUrl: resolvePublicEditorialImage(
          dbRow.id,
          dbRow.updatedAt,
          dbRow.imageUrl,
          dbRow.videoUrl
        ),
        videoUrl: dbRow.videoUrl,
        publishedAt: dbRow.publishedAt,
        isBreaking: dbRow.isBreaking,
        isFeatured: dbRow.isFeatured,
        pinnedAt: dbRow.pinnedAt ?? dbRow.updatedAt,
        isEditorial: true,
        authorName: dbRow.authorName,
        views: cachedViews,
      };
    }
  } else {
    const cachedRss = await getCachedRssArticleById(id);
    if (cachedRss) {
      article = {
        ...cachedRss,
        views: cachedViews,
      };
    }
  }

  if (!article) {
    article = payload.articles.find((a) => a.id === id) ?? null;
  }

  if (!article) {
    return { article: null, related: [], referenceNowIso };
  }

  const related = (payload.byCategory[article.category] ?? [])
    .filter((a) => a.id !== article!.id)
    .slice(0, 6);

  return { article, related, referenceNowIso };
});

export async function searchNews(query: string): Promise<{
  results: NewsArticle[];
  payload: AggregatedNewsPayload;
}> {
  const payload = await getAggregatedNews();
  const q = query.trim().toLowerCase();
  if (!q) {
    return { results: payload.articles.slice(0, 24), payload };
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  const results = payload.articles.filter((article) => {
    const text = `${article.title} ${article.summary} ${article.sourceName}`.toLowerCase();
    return tokens.every((t) => text.includes(t));
  });
  return { results, payload };
}
