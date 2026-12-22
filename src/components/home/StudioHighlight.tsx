import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ColorPreviewCard } from "@/components/home/ColorPreviewCard";
import { HOME_BUTTON_ON_DARK, HOME_CONTAINER, HOME_SECTION_Y } from "@/components/home/homeStyles";

const POINTS = [
  "12 bidang usaha dan 7 gaya tampilan",
  "Atur warna brand dan fitur secara langsung",
  "Simpan gambaran konsep sebagai PDF sebelum konsultasi",
];

export function StudioHighlight() {
  return (
    <section aria-labelledby="home-studio-title" className={`relative overflow-hidden bg-[#0F4C3A] text-white ${HOME_SECTION_Y}`}>
      {/* Bidang datar di belakang kartu agar efek kaca terbaca, tanpa glow. */}
      <span aria-hidden="true" className="absolute -bottom-40 -right-24 h-[420px] w-[420px] rounded-full bg-white/[0.06]" />
      <div className={`${HOME_CONTAINER} relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">Coba Gratis · 2 Menit</p>
          <h2 id="home-studio-title" className="mt-4 max-w-xl font-display text-3xl font-bold leading-[1.15] text-white text-balance md:text-4xl">
            Belum yakin website seperti apa yang pas untuk usahamu?
          </h2>
          <ul className="mt-7 space-y-3.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[15px] leading-relaxed text-white/90 md:text-base">
                <Check className="mt-1 h-4 w-4 shrink-0 text-white" strokeWidth={1.75} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <Link href="/konsep-web" prefetch={true} className={`${HOME_BUTTON_ON_DARK} mt-9 w-full sm:w-auto`}>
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
