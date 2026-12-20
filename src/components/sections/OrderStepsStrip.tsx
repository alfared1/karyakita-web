import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

const STEPS = ["Pilih Paket", "Diskusi & Akad", "DP 50% BSI", "Serah Terima & Garansi 1 Tahun"];

/** Strip ringkas 4 langkah pemesanan dengan tautan ke /cara-kerja. */
export function OrderStepsStrip() {
  return (
    <section aria-label="Ringkasan cara memesan" className="glass-card rounded-[24px] p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
        <div className="lg:w-56 shrink-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">Cara Memesan</p>
          <p className="font-display text-base font-bold text-[#1D1D1F] mt-1 leading-snug">4 langkah sampai bergaransi</p>
        </div>

        <ol className="grid grid-cols-2 lg:flex lg:flex-1 lg:items-center gap-2 lg:gap-1.5">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-1.5 lg:flex-1 min-w-0">
              <div className="flex-1 min-w-0 h-full flex items-center gap-2.5 rounded-2xl bg-white/85 border border-slate-200/80 px-3 py-2.5">
                <span className="w-6 h-6 rounded-full bg-[#0F4C3A] text-white text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="text-xs font-semibold text-[#1D1D1F] leading-snug">{step}</span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight aria-hidden className="hidden lg:block w-4 h-4 text-[#0F4C3A]/40 shrink-0" />
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200/80">
        <Link
          href="/cara-kerja"
          prefetch={true}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C3A] hover:underline"
        >
          Lihat panduan lengkap pemesanan &amp; pembayaran
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
