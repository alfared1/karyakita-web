import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { LayananClient } from "@/components/sections/LayananClient";

export const metadata: Metadata = {
  title: "Layanan Digital & AI | KaryaKita AI & Venture Studio",
  description:
    "Jelajahi 6 unit layanan KaryaKita: Design Studio, WebTech Engineering, Assist & Data, Media & Affiliate, AI Academy, dan Penawaran Kustom.",
};

export default function LayananPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-7">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <Sparkles className="w-3.5 h-3.5" />
            Eksekusi Profesional Berbasis Itqan
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Ekosistem Layanan Digital &amp; AI KaryaKita
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Geser kartu untuk meninjau layanan satuan maupun solusi terpadu yang
            paling sesuai dengan tahap pertumbuhan bisnis Anda.
          </p>
        </header>

        <LayananClient />
      </div>
    </main>
  );
}
