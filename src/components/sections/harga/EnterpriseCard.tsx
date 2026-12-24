import React from "react";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { ENTERPRISE_PRICE_RANGE, ENTERPRISE_PRICE_SHORT } from "@/data/pricing";
import { kontakHref, whatsappHref } from "./shared";

const SCOPE: { title: string; detail: string }[] = [
  {
    title: "Web Katalog Besar (50–500+ SKU) atau Sistem Dashboard Multi-Role",
    detail: "lengkap dengan Custom Admin CMS & SEO Artikel.",
  },
  {
    title: "Kurasi & Input Data Produk Awal + Copywriting Komersial",
    detail: "siap pakai tanpa merepotkan staf internal.",
  },
  {
    title: "Integrasi Multi-Admin WhatsApp, Email Korporasi & Tautan Marketplace",
    detail:
      "plus pelatihan langsung tim admin (Online / On-Site Bogor-Jabodetabek).",
  },
  {
    title: "Garansi Teknis 1 Tahun Prioritas",
    detail: "SLA respons cepat + opsi Maintenance Retainer tahunan.",
  },
];

const PROPOSAL_HREF = kontakHref(
  "Enterprise",
  `Enterprise Custom Proposal (Mulai ${ENTERPRISE_PRICE_SHORT}+)`
);

const WHATSAPP_HREF = whatsappHref(
  "Halo tim KaryaKita, kami ingin menjadwalkan diskusi & meminta proposal Enterprise untuk kebutuhan perusahaan/institusi kami."
);

/** Kartu Bento lebar penuh untuk jalur Enterprise & Korporasi. */
export function EnterpriseCard() {
  return (
    <section
      id="enterprise"
      aria-labelledby="enterprise-title"
      className="scroll-mt-[90px] rounded-3xl border border-white/15 bg-gradient-to-br from-[#0F4C3A] to-[#0A3629] p-6 sm:p-8 md:p-10 text-white shadow-md overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-8 lg:gap-10 items-center">
        {/* Kolom kiri: positioning & cakupan */}
        <div className="min-w-0">
          <span className="inline-flex max-w-full items-center px-3 py-1 rounded-full bg-[#B45309] text-white text-[10px] sm:text-[11px] font-bold tracking-[0.06em]">
            SOLUSI KORPORASI · PT, DISTRIBUTOR & INSTITUSI
          </span>
          <h2
            id="enterprise-title"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-4"
          >
            Enterprise & Custom Corporate Proposal
          </h2>
          <p className="text-sm text-[#CFE0D8] leading-relaxed mt-3 max-w-2xl">
            Dirancang khusus untuk perusahaan berbadan hukum (PT/CV besar),
            distributor, pabrik, sekolah, dan yayasan yang membutuhkan sistem
            digital menyeluruh, kurasi katalog skala besar, dan pendampingan tim
            internal.
          </p>

          <ul className="mt-6 space-y-3.5">
            {SCOPE.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#F59E0B]" />
                </span>
                <p className="text-sm leading-relaxed text-white/85">
                  <span className="font-semibold text-white">{item.title}</span>{" "}
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Kolom kanan: harga & CTA (frosted glass) */}
        <div className="min-w-0 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md p-6 sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#CFE0D8]">
            Estimasi Investasi Kontrak B2B
          </p>
          <p className="mt-3 text-sm font-medium text-[#CFE0D8]">Mulai</p>
          <p className="font-display text-[26px] sm:text-[32px] leading-tight font-bold tabular-nums">
            {ENTERPRISE_PRICE_RANGE}
          </p>
          <p className="text-xs text-[#CFE0D8] leading-relaxed mt-3">
            Proposal Kustom · Akad Ijarah bi al-&apos;Amal · Termin Fleksibel (DP 50%)
          </p>

          <div className="mt-6 grid gap-2.5">
            <Link
              href={PROPOSAL_HREF}
              prefetch={true}
              className="w-full min-h-[46px] rounded-full bg-white hover:bg-[#EEF5F2] text-[#0F4C3A] px-5 text-sm font-semibold flex items-center justify-center gap-1.5 apple-press shadow-sm"
            >
              Minta Proposal Korporasi
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] rounded-full border border-white/25 hover:bg-white/10 text-white px-5 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press text-center"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Jadwalkan Diskusi via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
