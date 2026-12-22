import type { Metadata } from "next";
import { getArticles } from "@/lib/articles";
import { ArticlesIndexClient } from "@/components/articles/ArticlesIndexClient";

const TITLE = "Artikel, Panduan & Press Release | KaryaKita AI & Venture Studio";
const DESCRIPTION =
  "Rilis resmi, liputan media, studi kasus nyata, dan panduan praktis transformasi digital untuk bisnis dan lembaga dari KaryaKita AI & Venture Studio.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/artikel" },
    openGraph: {
      title: "Artikel, Panduan & Press Release — KaryaKita",
      description: DESCRIPTION,
      url: "/artikel",
      siteName: "KaryaKita AI & Venture Studio",
      locale: "id_ID",
      type: "website",
      images: [{ url: "/images/og-karyakita.png", width: 1200, height: 630, alt: "Ruang Redaksi KaryaKita" }],
    },
    twitter: { card: "summary_large_image", title: "Artikel & Press Release — KaryaKita", description: DESCRIPTION },
  };
}

export default async function ArtikelPage() {
  const { articles } = await getArticles();

  return (
    <main className="px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 animate-page-enter">
      <div className="mx-auto max-w-7xl space-y-7 sm:space-y-10">
        <header className="max-w-3xl">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#B45309]">
            Ruang Redaksi · KaryaKita AI
          </p>
          <h1 className="mt-3 font-display text-[32px] font-bold leading-[1.1] tracking-tight text-[#18221F] sm:text-[46px]">
            Artikel, Panduan &amp; Press Release
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#5F6662] sm:text-[17px]">
            Rilis resmi, liputan media, studi kasus nyata, dan panduan praktis transformasi digital untuk bisnis dan
            lembaga.
          </p>
        </header>

        <ArticlesIndexClient articles={articles} />
      </div>
    </main>
  );
}
