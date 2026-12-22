import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { HOME_BUTTON_OUTLINE, HOME_BUTTON_PRIMARY, HOME_CONTAINER } from "@/components/home/homeStyles";

export function HomeHero() {
  return (
    <section aria-labelledby="home-hero-title" className="bg-[#F8FAF9] pb-20 pt-14 md:pb-28 md:pt-20">
      <div className={HOME_CONTAINER}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B45309] sm:text-xs sm:tracking-[0.2em]">
            AI-Powered Syariah Venture Studio
          </p>
          <h1
            id="home-hero-title"
            className="mt-5 font-display text-4xl font-extrabold leading-[1.08] text-[#1D1D1F] text-balance md:text-6xl md:leading-[1.05]"
          >
            Bangun aset digital yang rapi, cepat, dan siap tumbuh.
          </h1>
          <p className="mx-auto mt-6 text-base leading-relaxed text-[#4B5563] text-pretty md:text-lg">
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

        <div className="mx-auto mt-14 max-w-5xl md:mt-16">
          <HeroShowcase />
        </div>
      </div>
    </section>
  );
}
