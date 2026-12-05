import { cacheLife } from "next/cache";

export interface EnrichedArticleDetails {
  imageUrl: string | null;
  paragraphs: string[];
}

export interface VerifiedArticlePayload {
  imageUrl: string;
  content: string;
}

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.endsWith(".local") ||
      host === "news.google.com"
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isValidImageCandidateUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (!/^https?:\/\//i.test(url)) return false;
  if (
    /favicon|1x1|pixel|spacer|blank\.|no-image|default-thumb|placeholder|logo-default/i.test(
      url
    )
  ) {
    return false;
  }
  return true;
}

function cleanText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) ? String.fromCodePoint(n) : "";
    })
    .replace(/المصدر\s*:\s*[^\n.،]+/gi, " ")
    .replace(/\s*(?:لـ|ل)?\s*اليوم السابع\s*[:\-–—]?\s*/g, " ")
    .replace(/\s*(?:لـ|ل)?\s*المصري اليوم\s*[:\-–—]?\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractParagraphsFromHtml(html: string): string[] {
  return Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
    .map((m) => cleanText(m[1]))
    .filter(
      (p) =>
        p.length > 45 &&
        !p.includes("جميع الحقوق محفوظة") &&
        !p.includes("ملفات تعريف الارتباط") &&
        !p.includes("سياسة الخصوصية") &&
        !p.includes("اشترك في")
    )
    .slice(0, 14);
}

function extractMetaImage(html: string): string | null {
  const ogImgMatch =
    html.match(
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
    ) ||
    html.match(
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
    ) ||
    html.match(
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
    );

  const raw = ogImgMatch?.[1]?.trim();
  if (!raw || !isValidImageCandidateUrl(raw)) return null;
  return raw.replace(/^http:\/\//i, "https://");
}

export async function verifyImageUrlLive(rawUrl: string): Promise<boolean> {
  if (!isValidImageCandidateUrl(rawUrl) || !isSafeExternalUrl(rawUrl)) {
    return false;
  }

  try {
    let res = await fetch(rawUrl, {
      method: "HEAD",
      headers: { "User-Agent": REQUEST_HEADERS["User-Agent"] },
      signal: AbortSignal.timeout(1800),
    });

    if (res.status === 405 || res.status === 403) {
      res = await fetch(rawUrl, {
        method: "GET",
        headers: {
          "User-Agent": REQUEST_HEADERS["User-Agent"],
          Range: "bytes=0-1023",
        },
        signal: AbortSignal.timeout(1800),
      });
    }

    if (!res.ok) return false;
    const ct = (res.headers.get("content-type") ?? "").toLowerCase();
    return ct.startsWith("image/");
  } catch {
    return false;
  }
}

function isLowResThumbnail(url: string): boolean {
  return /\/95\/53\/|\/ws\/240\/|\/thumb\//i.test(url);
}

export async function verifyRssArticle(
  articleUrl: string,
  rssImageUrl: string | null
): Promise<VerifiedArticlePayload | null> {
  if (!isSafeExternalUrl(articleUrl)) return null;

  try {
    const res = await fetch(articleUrl, {
      headers: REQUEST_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;

    const html = await res.text();
    const paragraphs = extractParagraphsFromHtml(html);
    const totalChars = paragraphs.reduce((sum, p) => sum + p.length, 0);

    // Require genuine readable body content
    const hasEnoughContent =
      (paragraphs.length >= 2 && totalChars >= 160) ||
      (paragraphs.length >= 1 && totalChars >= 220);
    if (!hasEnoughContent) return null;

    const ogImage = extractMetaImage(html);
    const candidates: string[] = [];
    if (ogImage && (!rssImageUrl || isLowResThumbnail(rssImageUrl))) {
      candidates.push(ogImage);
    }
    if (rssImageUrl && isValidImageCandidateUrl(rssImageUrl)) {
      candidates.push(rssImageUrl);
    }
    if (ogImage && !candidates.includes(ogImage)) {
      candidates.push(ogImage);
    }

    let verifiedImageUrl: string | null = null;
    for (const candidate of candidates) {
      if (await verifyImageUrlLive(candidate)) {
        verifiedImageUrl = candidate;
        break;
      }
    }

    if (!verifiedImageUrl) return null;

    return {
      imageUrl: verifiedImageUrl,
      content: paragraphs.join("\n\n"),
    };
  } catch {
    return null;
  }
}

export async function getEnrichedArticleDetails(
  url: string
): Promise<EnrichedArticleDetails> {
  "use cache";
  cacheLife("hours");

  if (!isSafeExternalUrl(url)) {
    return { imageUrl: null, paragraphs: [] };
  }

  try {
    const res = await fetch(url, {
      headers: REQUEST_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) return { imageUrl: null, paragraphs: [] };
    const html = await res.text();

    const imageUrl = extractMetaImage(html);
    const pMatches = extractParagraphsFromHtml(html);

    if (pMatches.length === 0) {
      const ogDescMatch =
        html.match(
          /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
        ) ||
        html.match(
          /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
        );
      if (ogDescMatch?.[1]) {
        const cleanedDesc = cleanText(ogDescMatch[1]);
        if (cleanedDesc.length > 40) pMatches.push(cleanedDesc);
      }
    }

    return { imageUrl, paragraphs: pMatches };
  } catch {
    return { imageUrl: null, paragraphs: [] };
  }
}
