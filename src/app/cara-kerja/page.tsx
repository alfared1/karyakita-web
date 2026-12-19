import type { Metadata } from "next";
import { Workflow } from "lucide-react";
import { CaraKerjaClient } from "@/components/sections/CaraKerjaClient";

export const metadata: Metadata = {
  title: "Cara Kerja & Akad | KaryaKita AI & Venture Studio",
  description:
    "Pelajari 4 tahapan kolaborasi amanah di KaryaKita AI & Venture Studio: dari konsultasi gratis, akad DP 50%, pengembangan, hingga serah terima.",
};

export default function CaraKerjaPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <Workflow className="w-3.5 h-3.5" />
            4 Tahap Kolaborasi Terstruktur
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Cara Kerja Amanah dari Ide ke Rilis
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Setiap proyek dikawal secara transparan dengan perjanjian ruang
            lingkup jelas, pratinjau berkala, dan serah terima penuh milik klien.
          </p>
        </header>

        <CaraKerjaClient />
      </div>
    </main>
  );
}
