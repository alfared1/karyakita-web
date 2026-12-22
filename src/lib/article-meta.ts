/**
 * Tipe & label artikel — aman dipakai di server maupun klien (tanpa akses env).
 * Data berasal dari KaryaKita Hub (GET /api/public/articles).
 */

export type ArticleCategory = "PRESS_RELEASE" | "LIPUTAN_MEDIA" | "PANDUAN_BISNIS" | "STUDI_KASUS";

export interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  coverImageUrl: string | null;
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
  PANDUAN_BISNIS: "Panduan & Wawasan",
  STUDI_KASUS: "Studi Kasus",
};

export const ARTICLE_FILTERS: { value: "ALL" | ArticleCategory; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "PRESS_RELEASE", label: "Press Release" },
  { value: "LIPUTAN_MEDIA", label: "Liputan Media" },
  { value: "PANDUAN_BISNIS", label: "Panduan & Wawasan" },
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
