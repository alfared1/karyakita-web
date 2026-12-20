import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { FaqClient } from "@/components/sections/FaqClient";

export const metadata: Metadata = {
  title: "FAQ Pertanyaan Umum | KaryaKita AI & Venture Studio",
  description:
    "Jawaban lengkap mengenai mekanisme DP 50%, akad Ijarah syariah, estimasi pengerjaan, lisensi software resmi, dan Garansi Teknis 1 Tahun.",
};

export default function FaqPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <HelpCircle className="w-3.5 h-3.5" />
            Informasi &amp; Ketentuan Jelas
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Pertanyaan yang Sering Diajukan
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Temukan jawaban ringkas seputar layanan, harga, alur pembayaran
            syariah, serta jaminan teknis setelah proyek Anda diluncurkan.
          </p>
        </header>

        <FaqClient />
      </div>
    </main>
  );
}
