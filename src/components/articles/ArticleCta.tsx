import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OFFICIAL_WA } from "@/config/contacts";
import type { ArticleSoftCta } from "@/lib/article-meta";

const COPY: Record<ArticleSoftCta | "DEFAULT", { title: string; body: string }> = {
  DEFAULT: {
    title: "Ingin merapikan website atau sistem digital bisnis Anda?",
    body: "Lihat gambaran website Anda lebih dulu di Studio Konsep Web, atau ceritakan kebutuhan Anda langsung ke tim KaryaKita.",
  },
  STUDIO: {
    title: "Ingin melihat gambaran website bisnis Anda?",
    body: "Susun konsepnya sendiri di Studio Konsep Web, lalu lanjutkan bersama tim KaryaKita bila sudah cocok.",
  },
  WHATSAPP: {
    title: "Ada kebutuhan digital yang ingin dibahas?",
    body: "Ceritakan kebutuhan Anda langsung ke tim KaryaKita lewat WhatsApp Bisnis.",
  },
  ACADEMY: {
    title: "Ingin belajar memakai AI untuk kerja dan usaha?",
    body: "Lihat materi dan cara bergabung di KaryaKita AI Academy.",
  },
};

const BUTTON = "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 text-[14px] font-semibold transition apple-press";
const PRIMARY = `${BUTTON} bg-[#0F4C3A] text-white hover:bg-[#0A382A]`;
const SECONDARY = `${BUTTON} border border-[#0F4C3A]/20 bg-white text-[#0F4C3A] hover:bg-white/80`;

/** Ajakan di bawah artikel. Tanpa pilihan dari Hub, tampil dua tombol bawaan. */
export function ArticleCta({ choice, articleTitle }: { choice: ArticleSoftCta | null; articleTitle: string }) {
  const { title, body } = COPY[choice ?? "DEFAULT"];
  const message = `Halo Tim KaryaKita, saya baru membaca artikel "${articleTitle}" dan ingin berkonsultasi.`;
  return (
    <section
      aria-labelledby="artikel-cta"
      className="mt-10 rounded-3xl border border-[#D8E6E0] bg-[#EEF5F2] p-6 sm:p-8"
      data-article-cta={choice ?? "DEFAULT"}
    >
      <h2 id="artikel-cta" className="font-display text-[20px] font-bold leading-snug tracking-tight text-[#18221F] sm:text-[23px]">
        {title}
      </h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-[#4A5D57]">{body}</p>
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        {(choice === null || choice === "STUDIO") && (
          <Link href="/konsep-web" prefetch={true} className={PRIMARY}>
            Coba Simulasi Konsep Web
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        {choice === "ACADEMY" && (
          <Link href="/ai-academy" prefetch={true} className={PRIMARY}>
            Lihat KaryaKita AI Academy
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        {(choice === null || choice === "WHATSAPP") && (
          <a
            href={`https://wa.me/${OFFICIAL_WA.number}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={choice ? PRIMARY : SECONDARY}
          >
            Konsultasi via WhatsApp
          </a>
        )}
      </div>
    </section>
  );
}
