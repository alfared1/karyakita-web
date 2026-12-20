import React from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, LayoutTemplate, MessageCircle, Tag } from "lucide-react";
import { workflowSteps } from "@/data/workflow";
import { WarrantyBlock } from "@/components/sections/harga/WarrantyBlock";
import { PaymentMethods } from "@/components/sections/cara-kerja/PaymentMethods";
import { contacts, OFFICIAL_WA } from "@/config/contacts";

const ACTION_ICONS: Record<string, typeof Tag> = {
  "/harga": Tag,
  "/konsep-web": LayoutTemplate,
  "/kontak": MessageCircle,
};

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">{eyebrow}</p>
      <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#1D1D1F] mt-1.5">{title}</h2>
      {description && <p className="text-sm text-[#5F6662] leading-relaxed mt-2">{description}</p>}
    </div>
  );
}

export function CaraKerjaClient() {
  return (
    <div className="space-y-12 sm:space-y-14">
      {/* B. 6 tahap alur pemesanan & pengerjaan */}
      <section aria-labelledby="alur-title" className="space-y-6">
        <div id="alur-title">
          <SectionHeading
            eyebrow="Alur Pemesanan"
            title="6 Tahap dari Pilih Layanan hingga Bergaransi"
            description="Setiap tahap punya hasil yang jelas, jadi Anda selalu tahu posisi proyek dan langkah berikutnya."
          />
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workflowSteps.map((step, index) => {
            const isFinal = index === workflowSteps.length - 1;
            return (
              <li
                key={step.stepNumber}
                className={`relative rounded-3xl p-5 sm:p-6 flex flex-col ${
                  isFinal
                    ? "bg-gradient-to-br from-[#0F4C3A] to-[#0A3629] text-white border border-white/15 shadow-[0_18px_40px_rgba(15,76,58,0.18)]"
                    : "glass-card"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`font-display text-sm font-bold tabular-nums w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isFinal ? "bg-white text-[#0F4C3A]" : "bg-[#0F4C3A] text-white"
                    }`}
                  >
                    {step.stepNumber}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold text-right tabular-nums ${
                      isFinal ? "bg-white/12 border border-white/20 text-emerald-50" : "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]"
                    }`}
                  >
                    {step.badge}
                  </span>
                </div>

                <h3 className={`font-display text-base sm:text-lg font-bold leading-snug mt-4 ${isFinal ? "text-white" : "text-[#1D1D1F]"}`}>
                  <span className="sr-only">Tahap {step.stepNumber}: </span>
                  {step.title}
                </h3>
                <p className={`text-[13px] leading-relaxed mt-2 ${isFinal ? "text-emerald-50/85" : "text-[#5F6662]"}`}>
                  {step.summary}
                </p>

                <ul className="mt-4 space-y-1.5">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className={`flex items-start gap-2 text-xs leading-relaxed ${isFinal ? "text-emerald-50" : "text-[#1D1D1F]/85"}`}
                    >
                      <CircleCheck className={`w-4 h-4 shrink-0 mt-px ${isFinal ? "text-emerald-200" : "text-[#0F4C3A]"}`} />
                      {point}
                    </li>
                  ))}
                </ul>

                {step.actions && (
                  <div className="mt-auto pt-5 flex flex-wrap gap-2">
                    {step.actions.map((action) => {
                      const Icon = ACTION_ICONS[action.href] ?? ArrowRight;
                      return (
                        <Link
                          key={action.href}
                          href={action.href}
                          prefetch={true}
                          className="min-h-[38px] px-3.5 rounded-full bg-white hover:bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/15 text-[#0F4C3A] text-xs font-semibold inline-flex items-center gap-1.5 apple-press"
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {action.label}
                        </Link>
                      );
                    })}
                    {step.stepNumber === "02" && (
                      <a
                        href={`https://wa.me/${contacts.whatsappB2BNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 rounded-full bg-white hover:bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/15 text-[#0F4C3A] text-xs font-semibold inline-flex items-center gap-1.5 apple-press tabular-nums"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {OFFICIAL_WA.display}
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* C. Metode pembayaran resmi */}
      <section id="pembayaran" aria-labelledby="pembayaran-title" className="space-y-6 scroll-mt-[90px]">
        <div id="pembayaran-title">
          <SectionHeading
            eyebrow="Metode Pembayaran Resmi"
            title="Bayar dengan Aman & Tercatat"
            description="Proyek jasa dibayar bertahap ke rekening resmi BSI. Kelas publik dan kerja sama afiliasi punya skema tersendiri."
          />
        </div>
        <PaymentMethods />
      </section>

      {/* D. Transparansi garansi */}
      <section id="garansi" aria-label="Garansi Teknis 1 Tahun" className="scroll-mt-[90px]">
        <WarrantyBlock eyebrow="Transparansi Garansi" />
      </section>

      {/* Ajakan akhir */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0F4C3A] to-[#0A3629] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-xl">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">Siap memulai proyek Anda?</h2>
          <p className="text-sm text-emerald-50/85 leading-relaxed mt-1.5">
            Konsultasi awal gratis. Ceritakan kebutuhan Anda, kami bantu pilihkan paket yang paling pas.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <Link
            href="/kontak"
            prefetch={true}
            className="min-h-[46px] px-6 rounded-full bg-white text-[#0F4C3A] text-xs font-semibold inline-flex items-center justify-center gap-2 apple-press"
          >
            Konsultasi Sekarang
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/harga"
            prefetch={true}
            className="min-h-[46px] px-6 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 apple-press"
          >
            Lihat Daftar Harga
          </Link>
        </div>
      </section>
    </div>
  );
}
