import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ColorPreviewCard } from "@/components/home/ColorPreviewCard";
import { HOME_BUTTON_PRIMARY, HOME_CONTAINER, HOME_SECTION_Y } from "@/components/home/homeStyles";

const POINTS = [
  "12 bidang usaha dan 7 gaya tampilan",
  "Atur warna brand dan fitur secara langsung",
  "Simpan gambaran konsep sebagai PDF sebelum konsultasi",
];

export function StudioHighlight() {
  return (
    <section aria-labelledby="home-studio-title" className={`kk-studio-surface relative overflow-hidden ${HOME_SECTION_Y}`}>
      <div className={`${HOME_CONTAINER} relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">Coba Gratis · 2 Menit</p>
          <h2 id="home-studio-title" className="mt-4 max-w-xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#0F172A] text-balance md:text-4xl">
            Belum yakin website seperti apa yang pas untuk usahamu?
          </h2>
          <ul className="mt-7 space-y-3.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#475569] md:text-base">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[#0F4C3A]" strokeWidth={1.75} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <Link href="/konsep-web" prefetch={true} className={`${HOME_BUTTON_PRIMARY} mt-9 w-full sm:w-auto`}>
            Buka Studio Konsep Gratis
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="lg:col-span-5">
          <ColorPreviewCard />
        </div>
      </div>
    </section>
  );
}
