import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import {
  ARTICLE_CATEGORY_LABEL,
  formatArticleDate,
  type ArticleCategory,
  type ArticleSummary,
} from "@/lib/article-meta";

/** Badge kategori Warm Amber. */
export function CategoryBadge({ category, className = "" }: { category: ArticleCategory; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#B45309]/[0.09] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[#B45309] ${className}`}
    >
      {ARTICLE_CATEGORY_LABEL[category]}
    </span>
  );
}

/**
 * Sampul 16:9: gambar dari Hub, atau grafis tipografi Deep Emerald bila belum ada sampul.
 * Gambar sampul bisa berasal dari domain mana pun, jadi memakai <img> biasa (bukan next/image).
 */
export function ArticleCover({
  article,
  alt = "",
  priority = false,
  className = "",
  zoom = false,
}: {
  article: Pick<ArticleSummary, "title" | "category" | "coverImageUrl" | "coverPosition">;
  /** Kosong untuk kartu, karena judul artikel sudah tertulis di sebelah gambar. */
  alt?: string;
  priority?: boolean;
  className?: string;
  zoom?: boolean;
}) {
  if (article.coverImageUrl) {
    return (
      <div className={`relative aspect-[16/9] overflow-hidden bg-[#EEF5F2] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.coverImageUrl}
          alt={alt}
          style={{ objectPosition: `center ${article.coverPosition}` }}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={`h-full w-full object-cover ${zoom ? "transition-transform duration-500 ease-out group-hover:scale-[1.03]" : ""}`}
        />
      </div>
    );
  }
  return (
    <div
      data-article-cover-fallback=""
      className={`relative flex aspect-[16/9] flex-col justify-between overflow-hidden bg-[#0F4C3A] p-5 sm:p-6 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/[0.06]"
      />
      <span aria-hidden="true" className="absolute -bottom-16 right-16 h-40 w-40 rounded-full bg-[#B45309]/20" />
      <span className="relative text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/70">
        {ARTICLE_CATEGORY_LABEL[article.category]} · KaryaKita
      </span>
      <p className="relative font-display text-[17px] font-bold leading-snug tracking-tight text-white line-clamp-3 sm:text-[19px]">
        {article.title}
      </p>
    </div>
  );
}

export function ArticleMeta({ article, className = "" }: { article: ArticleSummary; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-[#5F6662] tabular-nums ${className}`}>
      <span>{formatArticleDate(article.publishedAt)}</span>
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" strokeWidth={2} />
        {article.readTimeMinutes} menit baca
      </span>
    </p>
  );
}

/** Kartu artikel untuk grid indeks & artikel terkait. */
export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link
      href={`/artikel/${article.slug}`}
      prefetch={true}
      data-article-card={article.slug}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E2EAE6] bg-white shadow-[0_1px_2px_rgba(15,76,58,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,76,58,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/40 focus-visible:ring-offset-2"
    >
      <ArticleCover article={article} zoom />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={article.category} />
          {article.externalMediaUrl && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0F4C3A]">
              Liputan Media <ArrowUpRight className="h-3 w-3" />
            </span>
          )}
        </div>
        <h3 className="mt-3 font-display text-[17px] font-bold leading-snug tracking-tight text-[#18221F] line-clamp-3 group-hover:text-[#0F4C3A]">
          {article.title}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#5F6662] line-clamp-2">{article.excerpt}</p>
        <ArticleMeta article={article} className="mt-auto pt-4" />
      </div>
    </Link>
  );
}
