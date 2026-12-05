import type { CategorySlug } from "./categories";

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content?: string;
  link: string;
  sourceName: string;
  sourceDomain: string;
  category: CategorySlug;
  imageUrl: string | null;
  videoUrl?: string | null;
  publishedAt: string; // ISO string
  isBreaking?: boolean;
  isFeatured?: boolean;
  pinnedAt?: string | null;
  isEditorial?: boolean;
  authorName?: string;
  views?: number;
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
  editorial: NewsArticle[];
  byCategory: Record<CategorySlug, NewsArticle[]>;
  breaking: NewsArticle[];
  sources: SourceStatus[];
  fetchedAt: string;
  totalFetched: number;
  usedFallback: boolean;
}
