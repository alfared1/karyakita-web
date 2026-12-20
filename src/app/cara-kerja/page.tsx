import type { Metadata } from "next";
import { ReceiptText } from "lucide-react";
import { CaraKerjaClient } from "@/components/sections/CaraKerjaClient";

export const metadata: Metadata = {
  title: "Panduan Pesan & Bayar | KaryaKita AI & Venture Studio",
  description:
    "Panduan lengkap memesan layanan KaryaKita: 6 tahap dari pilih layanan, kesepakatan tertulis, DP 50% ke rekening resmi BSI, serah terima, hingga Garansi Teknis 1 Tahun.",
};

export default function CaraKerjaPage() {
  return (
    <main className="pt-8 pb-12 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-1 rounded-full glass-card text-[11px] sm:text-xs font-bold tracking-[0.06em] text-[#0F4C3A]">
            <ReceiptText className="w-3.5 h-3.5 shrink-0" />
            PANDUAN PESAN &amp; BAYAR
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Langkah Mudah Memulai Proyek Bersama KaryaKita
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Alur kerja yang transparan sejak hari pertama—harga, waktu pengerjaan, dan hasil kerja disepakati
            tertulis di awal tanpa biaya tersembunyi.
          </p>
        </header>

        <CaraKerjaClient />
      </div>
    </main>
  );
}
