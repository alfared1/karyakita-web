import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { HargaClient } from "@/components/sections/HargaClient";

export const metadata: Metadata = {
  title: "Daftar Harga & Paket | KaryaKita AI & Venture Studio",
  description:
    "17 paket satuan, 26 kombinasi bundling hemat hingga 25%, dan Garansi Teknis 1 Tahun untuk WebTech serta Assist & Data. Akad Ijarah bi al-'Amal bebas riba.",
};

function HargaLoadingFallback() {
  return (
    <div className="space-y-5">
      <div className="h-11 rounded-full bg-white/50 animate-pulse w-full max-w-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="glass-card rounded-[24px] h-[360px] animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default function HargaPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-1 rounded-full glass-card text-xs sm:text-sm font-semibold text-[#0F4C3A]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            Harga Transparan Syariah
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Investasi Terukur Sesuai Skala Bisnis
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Seluruh harga, estimasi waktu kerja (SLA), serta ruang lingkup
            disepakati tertulis sejak awal tanpa biaya tersembunyi. Gabungkan
            2–5 layanan untuk potongan otomatis 10% hingga 25%.
          </p>
        </header>

        <Suspense fallback={<HargaLoadingFallback />}>
          <HargaClient />
        </Suspense>
      </div>
    </main>
  );
}
