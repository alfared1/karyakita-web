import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronRight, Clock } from "lucide-react";
import { getArticle, getArticles } from "@/lib/articles";
import { ARTICLE_CATEGORY_LABEL, articleUrl, formatArticleDate, type ArticleDetail } from "@/lib/article-meta";
import { OFFICIAL_WA } from "@/config/contacts";
import { ArticleCard, ArticleCover, CategoryBadge } from "@/components/articles/ArticleParts";
import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { ShareButtons } from "@/components/articles/ShareButtons";

type Props = { params: Promise<{ slug: string }> };

/** Pra-render artikel yang sudah tayang saat build; slug baru dirender saat pertama dikunjungi. */
export async function generateStaticParams() {
  const { articles } = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) return { title: "Artikel tidak ditemukan | KaryaKita", robots: { index: false } };
  const a = data.article;
  const images = a.coverImageUrl
    ? [{ url: a.coverImageUrl, alt: a.title }]
    : [{ url: "/images/og-karyakita.png", width: 1200, height: 630, alt: a.title }];
  return {
    title: `${a.title} | KaryaKita`,
    description: a.excerpt,
    alternates: { canonical: `/artikel/${a.slug}` },
    authors: [{ name: a.authorName }],
    openGraph: {
      type: "article",
      title: a.title,
      description: a.excerpt,
      url: `/artikel/${a.slug}`,
      siteName: "KaryaKita AI & Venture Studio",
      locale: "id_ID",
      publishedTime: a.publishedAt ?? undefined,
      modifiedTime: a.updatedAt,
      authors: [a.authorName],
      section: ARTICLE_CATEGORY_LABEL[a.category],
      images,
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.excerpt, images: images.map((i) => i.url) },
  };
}

function articleJsonLd(a: ArticleDetail) {
  const url = articleUrl(a.slug);
  return {
    "@context": "https://schema.org",
    "@type": a.category === "PRESS_RELEASE" || a.category === "LIPUTAN_MEDIA" ? "NewsArticle" : "Article",
    headline: a.title.slice(0, 110),
    description: a.excerpt,
    image: [a.coverImageUrl ?? "https://karyakita-ai.vercel.app/images/og-karyakita.png"],
    datePublished: a.publishedAt ?? a.updatedAt,
    dateModified: a.updatedAt,
    author: [{ "@type": "Person", name: a.authorName, jobTitle: a.authorRole }],
    publisher: {
      "@type": "Organization",
      name: "KaryaKita AI & Venture Studio",
      url: "https://karyakita-ai.vercel.app",
      logo: { "@type": "ImageObject", url: "https://karyakita-ai.vercel.app/images/og-karyakita.png" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: ARTICLE_CATEGORY_LABEL[a.category],
    inLanguage: "id-ID",
    ...(a.externalMediaUrl ? { isBasedOn: a.externalMediaUrl } : {}),
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) notFound();
  const { article: a, relatedArticles } = data;
  const url = articleUrl(a.slug);
  // JSON-LD: escape "<" agar teks artikel tidak bisa menutup tag <script>.
  const jsonLd = JSON.stringify(articleJsonLd(a)).replace(/</g, "\\u003c");

  return (
    <main className="px-4 pb-14 pt-5 sm:px-6 sm:pb-20 sm:pt-9 lg:px-8 animate-page-enter">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <article className="mx-auto max-w-[740px]">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[12.5px] text-[#5F6662]">
          <Link href="/" className="hover:text-[#0F4C3A]">Beranda</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/artikel" className="hover:text-[#0F4C3A]">Artikel</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[#18221F]" aria-current="page">{ARTICLE_CATEGORY_LABEL[a.category]}</span>
        </nav>

        <header className="mt-6">
          <CategoryBadge category={a.category} />
          <h1 className="mt-3 font-display text-[30px] font-bold leading-[1.15] tracking-tight text-[#18221F] sm:text-[42px]">
            {a.title}
          </h1>
          <p className="mt-4 text-[17px] leading-[1.65] text-[#4A5D57] sm:text-[19px]">{a.excerpt}</p>
          <div className="mt-6 flex flex-col gap-4 border-y border-[#E2EAE6] py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-[13px] leading-snug">
              <p className="font-semibold text-[#18221F]">{a.authorName}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[#5F6662] tabular-nums">
                <span>{a.authorRole}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={a.publishedAt ?? undefined}>{formatArticleDate(a.publishedAt)}</time>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                  {a.readTimeMinutes} menit baca
                </span>
              </p>
            </div>
            <ShareButtons url={url} title={a.title} />
          </div>
        </header>
      </article>

      <div className="mx-auto mt-7 max-w-[880px]">
        <ArticleCover article={a} priority className="rounded-2xl border border-[#E2EAE6]" />
      </div>

      <div className="mx-auto mt-8 max-w-[740px] sm:mt-10">
        <ArticleMarkdown markdown={a.contentMarkdown} />

        {a.externalMediaUrl && (
          <a
            href={a.externalMediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-article-external=""
            className="group mt-9 flex flex-col gap-2 rounded-2xl border border-[#E2EAE6] bg-white px-5 py-4 transition hover:border-[#0F4C3A]/30 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-[14px] text-[#4A5D57]">
              Dipublikasikan juga di <strong className="text-[#18221F]">{a.externalMediaName ?? "media lain"}</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#0F4C3A]">
              Baca Berita Asli
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </a>
        )}

        <section
          aria-labelledby="artikel-cta"
          className="mt-10 rounded-3xl border border-[#D8E6E0] bg-[#EEF5F2] p-6 sm:p-8"
          data-article-cta=""
        >
          <h2 id="artikel-cta" className="font-display text-[20px] font-bold leading-snug tracking-tight text-[#18221F] sm:text-[23px]">
            Ingin merapikan website atau sistem digital bisnis Anda?
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#4A5D57]">
            Lihat gambaran website Anda lebih dulu di Studio Konsep Web, atau ceritakan kebutuhan Anda langsung ke tim
            KaryaKita.
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/konsep-web"
              prefetch={true}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0F4C3A] px-6 text-[14px] font-semibold text-white transition hover:bg-[#0A382A] apple-press"
            >
              Coba Simulasi Konsep Web
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`https://wa.me/${OFFICIAL_WA.number}?text=${encodeURIComponent(`Halo Tim KaryaKita, saya baru membaca artikel "${a.title}" dan ingin berkonsultasi.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F4C3A]/20 bg-white px-6 text-[14px] font-semibold text-[#0F4C3A] transition hover:bg-white/80 apple-press"
            >
              Konsultasi via WhatsApp
            </a>
          </div>
        </section>
      </div>

      {relatedArticles.length > 0 && (
        <section aria-labelledby="artikel-terkait" className="mx-auto mt-14 max-w-7xl sm:mt-16" data-article-related="">
          <div className="flex items-end justify-between gap-3">
            <h2 id="artikel-terkait" className="font-display text-[22px] font-bold tracking-tight text-[#18221F]">
              Artikel Terkait
            </h2>
            <Link href="/artikel" className="text-[13.5px] font-semibold text-[#0F4C3A] hover:underline">
              Lihat semua
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {relatedArticles.map((r) => (
              <ArticleCard key={r.slug} article={r} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
