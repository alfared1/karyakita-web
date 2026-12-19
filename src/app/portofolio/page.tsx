import type { Metadata } from "next";
import { Layers } from "lucide-react";
import { PortofolioClient } from "@/components/sections/PortofolioClient";

export const metadata: Metadata = {
  title: "Portofolio Karya | KaryaKita AI & Venture Studio",
  description:
    "Karya digital dan sistem web yang dibangun tim KaryaKita Studio: Larisin PWA, KaryaKita Hub v2.0, dan SI.26 Class Information Hub.",
};

export default function PortofolioPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <Layers className="w-3.5 h-3.5" />
            Produk &amp; Sistem Aktif
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Portofolio Karya Terpublikasi
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Platform web, aplikasi berbasis AI, dan sistem informasi operasional
            yang aktif digunakan oleh komunitas, mahasiswa, serta pelaku UMKM.
          </p>
        </header>

        <PortofolioClient />
      </div>
    </main>
  );
}
