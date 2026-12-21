import React from "react";
import type { Metadata } from "next";
import { LayoutTemplate } from "lucide-react";
import { KonsepWebStudio } from "@/components/konsep-web/KonsepWebStudio";
import { StudioHelpPill } from "@/components/konsep-web/StudioOnboarding";

export const metadata: Metadata = {
  title: "Studio Konsep & Prototype Web | KaryaKita AI & Venture Studio",
  description:
    "Rancang konsep website usaha, organisasi, atau instansi Anda dan lihat prototipenya secara langsung. Dapatkan rekomendasi paket WebTech dan estimasi harga resmi bergaransi 1 tahun.",
};

export default function KonsepWebPage() {
  return (
    <main className="pt-6 pb-10 sm:pt-8 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        <header className="relative space-y-2 lg:pr-36">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-1 rounded-full glass-card text-[11px] sm:text-xs font-bold tracking-[0.06em] text-[#0F4C3A]">
              <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
              STUDIO KONSEP WEB INTERAKTIF
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
              Rancang & Lihat Gambaran Website Anda Secara Langsung
            </h1>
            <p className="text-sm text-[#5F6662] leading-relaxed">
              Pilih bidang, atur tampilan, dan lihat prototipenya berubah seketika, lengkap dengan estimasi paket resmi.
            </p>
          </div>
          {/* Lapis 3 panduan — di HP tombolnya ada di dalam editor */}
          <StudioHelpPill className="hidden lg:inline-flex absolute right-0 top-0" />
        </header>

        <KonsepWebStudio />
      </div>
    </main>
  );
}
