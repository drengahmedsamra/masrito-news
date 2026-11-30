import { cacheLife } from "next/cache";

export interface EnrichedArticleDetails {
  imageUrl: string | null;
  paragraphs: string[];
}

function isSafeExternalUrl(rawUrl: string): boolean {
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

function cleanText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/المصدر\s*:\s*[^\n.،]+/gi, " ")
    .replace(/\s*(?:لـ|ل)?\s*اليوم السابع\s*[:\-–—]?\s*/g, " ")
    .replace(/\s*(?:لـ|ل)?\s*المصري اليوم\s*[:\-–—]?\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MasritoNewsBot/1.0; +https://masritonews.com)",
      },
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) return { imageUrl: null, paragraphs: [] };
    const html = await res.text();

    const ogImgMatch =
      html.match(
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
      );

    const imageUrl =
      ogImgMatch?.[1] && /^https?:\/\//i.test(ogImgMatch[1])
        ? ogImgMatch[1].replace(/^http:\/\//i, "https://")
        : null;

    const pMatches = Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
      .map((m) => cleanText(m[1]))
      .filter(
        (p) =>
          p.length > 50 &&
          !p.includes("جميع الحقوق محفوظة") &&
          !p.includes("ملفات تعريف الارتباط") &&
          !p.includes("اشترك")
      )
      .slice(0, 10);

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
