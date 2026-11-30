import type { CategorySlug } from "./categories";

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  link: string;
  sourceName: string;
  sourceDomain: string;
  category: CategorySlug;
  imageUrl: string | null;
  publishedAt: string; // ISO string
  isBreaking?: boolean;
}

export interface SourceStatus {
  id: string;
  name: string;
  url: string;
  defaultCategory: CategorySlug | "auto";
  status: "ok" | "error";
  itemCount: number;
  latencyMs: number;
  errorMessage?: string;
}

export interface AggregatedNewsPayload {
  articles: NewsArticle[];
  byCategory: Record<CategorySlug, NewsArticle[]>;
  breaking: NewsArticle[];
  sources: SourceStatus[];
  fetchedAt: string;
  totalFetched: number;
  usedFallback: boolean;
}
