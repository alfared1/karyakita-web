"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Newspaper, Search, X } from "lucide-react";
import { ARTICLE_FILTERS, type ArticleCategory, type ArticleSummary } from "@/lib/article-meta";
import { ArticleCard, ArticleCover, ArticleMeta, CategoryBadge } from "@/components/articles/ArticleParts";

export function ArticlesIndexClient({ articles }: { articles: ArticleSummary[] }) {
  const [filter, setFilter] = useState<"ALL" | ArticleCategory>("ALL");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const browsing = filter === "ALL" && !q;

  // Berita utama: artikel yang di-pin di Hub, atau artikel terbaru bila belum ada.
  const featured = useMemo(() => articles.find((a) => a.isFeatured) ?? articles[0] ?? null, [articles]);

  const results = useMemo(
    () =>
      articles.filter(
        (a) =>
          (filter === "ALL" || a.category === filter) &&
          (!q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q)))
      ),
    [articles, filter, q]
  );
  const grid = browsing && featured ? results.filter((a) => a.slug !== featured.slug) : results;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Filter kategori + pencarian */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori artikel"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          {ARTICLE_FILTERS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.value)}
                className={`shrink-0 min-h-[38px] rounded-full px-4 text-[13px] font-semibold transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/35 ${
                  active
                    ? "bg-[#0F4C3A] text-white shadow-sm"
                    : "border border-[#E2EAE6] bg-white text-[#18221F] hover:border-[#0F4C3A]/25"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Cari artikel</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6662]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau topik…"
            className="h-10 w-full rounded-full border border-[#E2EAE6] bg-white pl-10 pr-9 text-[13.5px] text-[#18221F] placeholder:text-[#5F6662]/80 outline-none transition focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#5F6662] hover:bg-[#F1F5F3]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      </div>

      {/* Berita utama */}
      {browsing && featured && (
        <Link
          href={`/artikel/${featured.slug}`}
          prefetch={true}
          data-article-featured={featured.slug}
          className="group grid overflow-hidden rounded-3xl border border-[#E2EAE6] bg-white shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/40 focus-visible:ring-offset-2 lg:grid-cols-2"
        >
          <ArticleCover article={featured} priority zoom className="lg:aspect-auto lg:h-full lg:min-h-[320px]" />
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F4C3A]">Berita Utama</span>
              <CategoryBadge category={featured.category} />
            </div>
            <h2 className="mt-3 font-display text-[24px] font-bold leading-[1.2] tracking-tight text-[#18221F] sm:text-[30px] group-hover:text-[#0F4C3A]">
              {featured.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5F6662] line-clamp-3">{featured.excerpt}</p>
            <ArticleMeta article={featured} className="mt-4" />
            <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0F4C3A]">
              Baca Selengkapnya
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      )}

      {/* Grid artikel */}
      {grid.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6" data-article-grid="">
          {grid.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      ) : (
        !(browsing && featured) && (
          <div className="rounded-3xl border border-dashed border-[#D8E6E0] bg-white/70 px-6 py-12 text-center" data-article-empty="">
            <Newspaper className="mx-auto h-8 w-8 text-[#0F4C3A]/60" strokeWidth={1.6} />
            <p className="mt-3 font-display text-[16px] font-bold text-[#18221F]">Belum ada artikel di kategori ini</p>
            <p className="mt-1 text-[13.5px] text-[#5F6662]">
              {q ? "Coba kata kunci lain atau pilih kategori Semua." : "Rilis berikutnya segera hadir. Pilih kategori Semua untuk melihat artikel lain."}
            </p>
          </div>
        )
      )}
    </div>
  );
}
