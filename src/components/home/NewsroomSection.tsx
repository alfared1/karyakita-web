import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { ArrowRight } from "lucide-react";
import { ArticleCover } from "@/components/articles/ArticleParts";
import { ARTICLE_CATEGORY_LABEL, formatArticleDate, type ArticleCategory, type ArticleSummary } from "@/lib/article-meta";
import { ARTICLES_TAG, getArticles } from "@/lib/articles";
import {
  HOME_BUTTON_OUTLINE,
  HOME_CONTAINER,
  HOME_HEADING,
  HOME_LINK_ARROW,
  HOME_SECTION_Y,
  HOME_TEXT_LINK,
} from "@/components/home/homeStyles";

/**
 * Tiga artikel tayang terbaru; kosong bila Hub belum punya artikel atau tidak terjangkau.
 * `expire` panjang: Beranda selalu tersaji dari cache dan data disegarkan di latar belakang
 * (atau seketika lewat tag "articles"), jadi pengunjung tidak pernah menunggu Hub.
 */
async function getLatestArticles(): Promise<ArticleSummary[]> {
  "use cache";
  cacheTag(ARTICLES_TAG);
  cacheLife({ stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 30 });

  const { articles, source } = await getArticles();
  if (source !== "hub") return [];
  return [...articles]
    .sort((a, b) => Date.parse(b.publishedAt ?? b.updatedAt) - Date.parse(a.publishedAt ?? a.updatedAt))
    .slice(0, 3);
}

const AMBER_CATEGORIES: ArticleCategory[] = ["PRESS_RELEASE", "LIPUTAN_MEDIA"];

function NewsBadge({ category }: { category: ArticleCategory }) {
  const tone = AMBER_CATEGORIES.includes(category) ? "bg-[#B45309]/[0.09] text-[#B45309]" : "bg-[#0F4C3A]/[0.08] text-[#0F4C3A]";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold ${tone}`}>{ARTICLE_CATEGORY_LABEL[category]}</span>
  );
}

function NewsCard({ article, wide }: { article: ArticleSummary; wide: boolean }) {
  return (
    <Link
      href={`/artikel/${article.slug}`}
      prefetch={true}
      data-home-article={article.slug}
      className={`group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/40 focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8FAF9] ${
        wide ? "grid items-center gap-6 md:grid-cols-12 md:gap-12" : "flex flex-col gap-5"
      }`}
    >
      {/* Judul di sampul cadangan disembunyikan karena sudah tertulis di bawahnya. */}
      <ArticleCover article={article} zoom className={`rounded-2xl [&>p]:hidden ${wide ? "md:col-span-7" : ""}`} />
      <div className={wide ? "md:col-span-5" : ""}>
        <NewsBadge category={article.category} />
        <h3
          className={`mt-3 font-display font-bold leading-snug text-[#1D1D1F] group-hover:text-[#0F4C3A] ${
            wide ? "line-clamp-4 text-[21px] lg:text-[28px]" : "line-clamp-2 text-[19px]"
          }`}
        >
          {article.title}
        </h3>
        {wide && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-[#4B5563]">{article.excerpt}</p>}
        <p className="mt-3 text-[13px] text-[#5F6662] tabular-nums">{formatArticleDate(article.publishedAt)}</p>
      </div>
    </Link>
  );
}

const GRID_BY_COUNT: Record<number, string> = {
  1: "",
  2: "grid gap-10 md:grid-cols-2 md:gap-8",
  3: "grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-8",
};

export async function NewsroomSection() {
  const articles = await getLatestArticles();

  return (
    <section aria-labelledby="home-news-title" className={`bg-[#F8FAF9] ${HOME_SECTION_Y}`}>
      <div className={HOME_CONTAINER}>
        {articles.length > 0 ? (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
              <h2 id="home-news-title" className={HOME_HEADING}>
                Terbaru dari Newsroom
              </h2>
              <Link href="/artikel" prefetch={true} className={`${HOME_TEXT_LINK} shrink-0 self-start md:self-auto`}>
                Lihat semua artikel
                <ArrowRight className={HOME_LINK_ARROW} aria-hidden="true" />
              </Link>
            </div>
            <div className={`mt-10 md:mt-14 ${GRID_BY_COUNT[articles.length]}`}>
              {articles.map((a) => (
                <NewsCard key={a.slug} article={a} wide={articles.length === 1} />
              ))}
            </div>
          </>
        ) : (
          <div
            data-home-news-empty=""
            className="flex flex-col gap-7 rounded-3xl border border-[#0F4C3A]/[0.08] bg-white p-7 sm:p-10 md:flex-row md:items-center md:justify-between md:gap-12"
          >
            <div>
              <h2 id="home-news-title" className="font-display text-[24px] font-bold leading-tight text-[#1D1D1F] md:text-[30px]">
                Kabar dan panduan dari KaryaKita
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#4B5563]">
                Rilis resmi, liputan media, dan panduan digital untuk bisnis dan lembaga ada di halaman artikel.
              </p>
            </div>
            <Link href="/artikel" prefetch={true} className={`${HOME_BUTTON_OUTLINE} shrink-0`}>
              Lihat semua artikel
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
