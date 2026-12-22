import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarkArticleBlocks } from "@/lib/article-remark";

/**
 * Isi artikel dari Hub dirender lewat react-markdown: HTML mentah di dalam Markdown dibuang
 * (skipHtml, tanpa rehype-raw), jadi aman dari XSS. Tautan luar dibuka di tab baru dengan rel aman,
 * dan tautan berskema berbahaya (javascript:, data:) dibuang oleh urlTransform bawaan.
 */
const components: Components = {
  a: ({ href, children }) => {
    // Tautan berskema berbahaya sudah dikosongkan urlTransform: tampilkan sebagai teks biasa.
    if (!href) return <span>{children}</span>;
    const external = typeof href === "string" && /^https?:\/\//i.test(href) && !href.startsWith("https://karyakita-ai.vercel.app");
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="kk-article-table" tabIndex={0} role="region" aria-label="Tabel">
      <table>{children}</table>
    </div>
  ),
  img: ({ src, alt }) =>
    typeof src === "string" && src.startsWith("https://") ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />
    ) : null,
  div: ({ node, children, ...props }) => {
    const video = node?.properties?.["data-video"];
    if (typeof video !== "string") return <div {...props}>{children}</div>;
    return (
      <div data-video={video}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video}`}
          title="Video YouTube"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  },
  // Judul utama sudah ada di header artikel; # di isi diturunkan menjadi subjudul.
  h1: ({ children }) => <h2>{children}</h2>,
};

export function ArticleMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="kk-article-prose" data-article-body="">
      <Markdown remarkPlugins={[remarkGfm, remarkArticleBlocks]} components={components} skipHtml>
        {markdown}
      </Markdown>
    </div>
  );
}
