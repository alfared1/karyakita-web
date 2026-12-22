/**
 * Artikel & Press Release — pengambil data server-to-server dari KaryaKita Hub.
 *
 * Sumber: `${KARYAKITA_HUB_API_URL}/api/public/articles` (publik, hanya status PUBLISHED).
 * Cache: "use cache" + cacheTag("articles") — segar tiap ±1 menit, atau seketika lewat
 * POST /api/revalidate-articles yang dipanggil Hub saat artikel tayang berubah.
 * Bila Hub tidak terjangkau / belum punya artikel tayang, halaman memakai arsip resmi
 * (liputan DetikZone) agar /artikel tidak pernah kosong atau error.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { ArticleCategory, ArticleCoverPosition, ArticleDetail, ArticleSoftCta, ArticleSummary } from "@/lib/article-meta";

export const ARTICLES_TAG = "articles";
const DEFAULT_HUB_URL = "https://karyakita-hub.vercel.app";
const TIMEOUT_MS = 6000;
const CATEGORIES: ArticleCategory[] = ["PRESS_RELEASE", "LIPUTAN_MEDIA", "PANDUAN_BISNIS", "STUDI_KASUS", "INSIGHT_AI", "KARYAKITA_UPDATE"];
const SOFT_CTAS: ArticleSoftCta[] = ["STUDIO", "WHATSAPP", "ACADEMY"];
const COVER_POSITIONS: ArticleCoverPosition[] = ["top", "center", "bottom"];

function hubUrl(path: string): string {
  const base = (process.env.KARYAKITA_HUB_API_URL?.trim() || DEFAULT_HUB_URL).replace(/\/+$/, "");
  return `${base}${path}`;
}

/* ───────────── Arsip resmi (fallback) ───────────── */

const DETIKZONE_URL =
  "https://detikzone.id/2026/12/08/mahasiswa-stmik-tazkia-bangun-karyakita-ai-venture-studio-untuk-transformasi-digital-umkm/";

export const FALLBACK_ARTICLES: ArticleDetail[] = [
  {
    id: "arsip-detikzone-2026-12",
    title: "Mahasiswa STMIK Tazkia Bangun KaryaKita AI & Venture Studio untuk Transformasi Digital UMKM",
    slug: "liputan-detikzone-karyakita-ai-venture-studio",
    category: "LIPUTAN_MEDIA",
    excerpt:
      "Sorotan media atas inisiatif tujuh mahasiswa Sistem Informasi STMIK Tazkia dalam memadukan kecerdasan buatan dan teknologi web bagi pemberdayaan pelaku usaha lokal.",
    coverImageUrl: null,
    coverAlt: null,
    coverPosition: "center",
    tags: [],
    softCta: null,
    authorName: "Tim KaryaKita",
    authorRole: "Redaksi KaryaKita",
    externalMediaName: "DetikZone",
    externalMediaUrl: DETIKZONE_URL,
    readTimeMinutes: 1,
    isFeatured: true,
    publishedAt: "2026-12-08T00:00:00.000+07:00",
    updatedAt: "2026-12-08T00:00:00.000+07:00",
    contentMarkdown: [
      "DetikZone mengangkat kisah KaryaKita AI & Venture Studio, studio digital yang didirikan tujuh mahasiswa Program Studi Sistem Informasi STMIK Tazkia Bogor.",
      "",
      "Liputan tersebut menyoroti upaya tim memadukan kecerdasan buatan dan teknologi web untuk membantu pelaku usaha lokal naik kelas secara digital, mulai dari identitas merek, website, hingga pelatihan AI.",
      "",
      "Baca liputan lengkapnya langsung di situs DetikZone melalui tautan di bawah artikel ini.",
    ].join("\n"),
  },
];

const fallbackSummaries = (): ArticleSummary[] =>
  FALLBACK_ARTICLES.map((a) => {
    const summary: ArticleSummary & { contentMarkdown?: string } = { ...a };
    delete summary.contentMarkdown;
    return summary;
  });

/* ───────────── Validasi ringan respons Hub ───────────── */

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function toSummary(raw: unknown): ArticleSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  // categoryKey = kategori asli di Hub; category = padanan lama bila kategorinya belum dikenal di sini.
  const category = [r.categoryKey, r.category].find((c): c is ArticleCategory => CATEGORIES.includes(c as ArticleCategory));
  const title = str(r.title);
  const slug = str(r.slug);
  if (!title || !slug || !/^[a-z0-9-]+$/.test(slug) || !category) return null;
  const extUrl = str(r.externalMediaUrl);
  const cover = str(r.coverImageUrl);
  return {
    id: str(r.id) ?? slug,
    title,
    slug,
    category,
    excerpt: str(r.excerpt) ?? "",
    coverImageUrl: cover && cover.startsWith("https://") ? cover : null,
    coverAlt: str(r.coverAlt),
    coverPosition: COVER_POSITIONS.find((p) => p === r.coverPosition) ?? "center",
    tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => str(t) !== null).slice(0, 10) : [],
    softCta: SOFT_CTAS.find((c) => c === r.softCta) ?? null,
    authorName: str(r.authorName) ?? "Tim KaryaKita",
    authorRole: str(r.authorRole) ?? "KaryaKita",
    externalMediaName: str(r.externalMediaName),
    externalMediaUrl: extUrl && extUrl.startsWith("https://") ? extUrl : null,
    readTimeMinutes: typeof r.readTimeMinutes === "number" && r.readTimeMinutes > 0 ? Math.round(r.readTimeMinutes) : 1,
    isFeatured: r.isFeatured === true,
    publishedAt: str(r.publishedAt),
    updatedAt: str(r.updatedAt) ?? str(r.publishedAt) ?? new Date(0).toISOString(),
  };
}

function toDetail(raw: unknown): ArticleDetail | null {
  const summary = toSummary(raw);
  const content = raw && typeof raw === "object" ? str((raw as Record<string, unknown>).contentMarkdown) : null;
  return summary && content ? { ...summary, contentMarkdown: content } : null;
}

async function hubGet(path: string): Promise<{ status: number; json: unknown } | null> {
  // Lewati cache CDN Hub (s-maxage + stale-while-revalidate): tanpa ini, revalidasi instan bisa
  // menerima data basi dari CDN. Website sudah punya cache sendiri ("use cache"), jadi Hub tetap ringan.
  const url = `${hubUrl(path)}${path.includes("?") ? "&" : "?"}_=${Date.now()}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const json = await res.json().catch(() => null);
    return { status: res.status, json };
  } catch (err) {
    console.warn("[artikel] Hub tidak dapat dihubungi:", (err as Error).message);
    return null;
  }
}

/* ───────────── API untuk halaman ───────────── */

export interface ArticleListResult {
  articles: ArticleSummary[];
  /** "hub" = data langsung dari KaryaKita Hub; "fallback" = arsip resmi. */
  source: "hub" | "fallback";
}

export async function getArticles(): Promise<ArticleListResult> {
  "use cache";
  cacheTag(ARTICLES_TAG);
  cacheLife("minutes");

  const res = await hubGet("/api/public/articles?limit=50");
  const list = res?.status === 200 && res.json && typeof res.json === "object"
    ? (res.json as { articles?: unknown }).articles
    : null;
  const articles = Array.isArray(list) ? list.map(toSummary).filter((a): a is ArticleSummary => a !== null) : [];
  if (articles.length === 0) return { articles: fallbackSummaries(), source: "fallback" };
  return { articles, source: "hub" };
}

export interface ArticleDetailResult {
  article: ArticleDetail;
  relatedArticles: ArticleSummary[];
}

export async function getArticle(slug: string): Promise<ArticleDetailResult | null> {
  "use cache";
  cacheTag(ARTICLES_TAG);
  cacheLife("minutes");

  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null;

  const res = await hubGet(`/api/public/articles/${slug}`);
  if (res?.status === 200 && res.json && typeof res.json === "object") {
    const body = res.json as { article?: unknown; relatedArticles?: unknown };
    const article = toDetail(body.article);
    if (article) {
      const related = Array.isArray(body.relatedArticles)
        ? body.relatedArticles.map(toSummary).filter((a): a is ArticleSummary => a !== null).slice(0, 3)
        : [];
      return { article, relatedArticles: related };
    }
  }

  // Arsip resmi tetap dapat dibuka walau Hub sedang tidak terjangkau.
  const archived = FALLBACK_ARTICLES.find((a) => a.slug === slug);
  if (archived) return { article: archived, relatedArticles: [] };
  return null;
}
