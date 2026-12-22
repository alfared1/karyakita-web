/**
 * Tipe & label artikel — aman dipakai di server maupun klien (tanpa akses env).
 * Data berasal dari KaryaKita Hub (GET /api/public/articles).
 */

export type ArticleCategory = "PRESS_RELEASE" | "LIPUTAN_MEDIA" | "PANDUAN_BISNIS" | "STUDI_KASUS" | "INSIGHT_AI" | "KARYAKITA_UPDATE";

/** Ajakan di bawah artikel yang dipilih penulis di Hub; null = ajakan bawaan. */
export type ArticleSoftCta = "STUDIO" | "WHATSAPP" | "ACADEMY";
export type ArticleCoverPosition = "top" | "center" | "bottom";

export interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  coverImageUrl: string | null;
  coverAlt: string | null;
  coverPosition: ArticleCoverPosition;
  tags: string[];
  softCta: ArticleSoftCta | null;
  authorName: string;
  authorRole: string;
  externalMediaName: string | null;
  externalMediaUrl: string | null;
  readTimeMinutes: number;
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface ArticleDetail extends ArticleSummary {
  contentMarkdown: string;
}

export const ARTICLE_CATEGORY_LABEL: Record<ArticleCategory, string> = {
  PRESS_RELEASE: "Press Release",
  LIPUTAN_MEDIA: "Liputan Media",
  PANDUAN_BISNIS: "Bisnis & Digital",
  STUDI_KASUS: "Studi Kasus",
  INSIGHT_AI: "Insight AI",
  KARYAKITA_UPDATE: "KaryaKita Update",
};

export const ARTICLE_FILTERS: { value: "ALL" | ArticleCategory; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "PRESS_RELEASE", label: "Press Release" },
  { value: "INSIGHT_AI", label: "Insight AI" },
  { value: "PANDUAN_BISNIS", label: "Bisnis & Digital" },
  { value: "KARYAKITA_UPDATE", label: "KaryaKita Update" },
  { value: "LIPUTAN_MEDIA", label: "Liputan Media" },
  { value: "STUDI_KASUS", label: "Studi Kasus" },
];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** "2026-12-22T…" → "22 Desember 2026". */
export function formatArticleDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFormatter.format(d);
}

export const ARTICLE_SITE_URL = "https://karyakita-ai.vercel.app";
export const articleUrl = (slug: string) => `${ARTICLE_SITE_URL}/artikel/${slug}`;
