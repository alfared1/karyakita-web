import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { AcademyAdminPanel } from "@/components/academy/AcademyAdminPanel";
import { isHubMode } from "@/server/academyHub";

export const metadata: Metadata = {
  title: "Panel Admin AI Academy | KaryaKita",
  robots: { index: false, follow: false },
};

const HUB_CMS_URL = `${(process.env.ACADEMY_HUB_URL?.trim() || "https://karyakita-hub.vercel.app").replace(/\/+$/, "")}/ai-academy-cms`;

export default function AcademyAdminPage() {
  if (isHubMode()) {
    return (
      <main className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 pb-28 md:pb-16 animate-page-enter">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#0F4C3A]/10 bg-white p-7 text-center shadow-[0_1px_2px_rgba(15,76,58,0.04)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B45309]">Panel Admin AI Academy</p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1D1D1F]">Kini dikelola di KaryaKita Hub</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-[#5F6662]">
            Verifikasi pembayaran, kode akses peserta, Prompt Pack, dan video rekaman sekarang diatur tim lewat menu
            AI Academy CMS di KaryaKita Hub. Perubahan di sana langsung tampil di halaman AI Academy.
          </p>
          <a
            href={HUB_CMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0F4C3A] px-5 text-[14px] font-semibold text-white hover:bg-[#0B3D2E] apple-press"
          >
            Buka AI Academy CMS <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </main>
    );
  }
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 pb-28 md:pb-12 animate-page-enter">
      <AcademyAdminPanel />
    </main>
  );
}
