import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AntigravityFloatingBadges } from "@/components/home/AntigravityFloatingBadges";
import { AntigravityHeroCanvas } from "@/components/home/AntigravityHeroCanvas";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { HOME_BUTTON_OUTLINE, HOME_BUTTON_PRIMARY, HOME_CONTAINER } from "@/components/home/homeStyles";

export function HomeHero() {
  return (
    <section aria-labelledby="home-hero-title" className="kk-hero-surface relative overflow-hidden pb-20 pt-14 md:pb-28 md:pt-20">
      <AntigravityHeroCanvas />
      <div className={`${HOME_CONTAINER} relative z-10`}>
        <div className="relative">
          {/* Vignette putih tipis di belakang teks agar headline tetap kontras saat partikel melintas. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[130%] w-[min(100%,920px)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.82),rgba(255,255,255,0.5)_55%,rgba(255,255,255,0))]"
          />
          <AntigravityFloatingBadges />
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <p className="kk-badge-surface inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold text-[#0F4C3A] sm:text-sm">
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
              AI-Powered Syariah Venture Studio
            </p>
            <h1
              id="home-hero-title"
              className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] text-balance md:text-6xl md:leading-[1.05]"
            >
              Bangun aset digital yang rapi, cepat, dan <span className="kk-text-gradient">siap tumbuh.</span>
            </h1>
            <p className="mx-auto mt-6 text-base leading-relaxed text-[#475569] text-pretty md:text-lg">
              KaryaKita membantu bisnis dan institusi merancang website, sistem internal, identitas merek, hingga
              pelatihan AI dengan desain bersih dan akad transparan.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/konsep-web" prefetch={true} className={HOME_BUTTON_PRIMARY}>
                Susun Konsep Web Gratis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/harga" prefetch={true} className={HOME_BUTTON_OUTLINE}>
                Lihat Paket &amp; Harga
              </Link>
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-14 max-w-5xl md:mt-16">
          <HeroShowcase />
        </div>
      </div>
    </section>
  );
}
