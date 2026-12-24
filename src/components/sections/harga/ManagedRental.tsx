"use client";

import React from "react";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  KeyRound,
  Landmark,
  ScrollText,
} from "lucide-react";
import {
  RENTAL_YEARLY_BADGE,
  formatRupiah,
  managedRentalPackages,
  rentalWhatsAppMessage,
  rentalYearlySavingsIdr,
  type ManagedRentalPackage,
  type RentalPeriod,
} from "@/data/pricing";
import { CARD_BADGE, CARD_CTA, ServiceIcon, whatsappHref } from "./shared";

export type WebtechScheme = "milik" | "sewa";

/** Rekening resmi KaryaKita (sama dengan FAQ & Cara Kerja). */
const BANK_ACCOUNT = { number: "7350300672", holder: "Syauqi Muhammad Al Fatih" } as const;

const SCHEMES: { value: WebtechScheme; title: string; caption: string }[] = [
  {
    value: "milik",
    title: "Kepemilikan Penuh",
    caption: "Aset dan source code menjadi milik penuh Anda · Garansi Teknis 1 Tahun.",
  },
  {
    value: "sewa",
    title: "Sewa Terkelola",
    caption: "Akad Ijarah · Ringan di awal, hosting dan perawatan rutin dikelola penuh oleh tim KaryaKita.",
  },
];

/**
 * Pemilih skema paket WebTech bergaya Apple Underline Tabs, plus keterangan kontekstual
 * satu baris di bawah garis tab. `trailing` tampil sejajar kanan keterangan (desktop)
 * atau tepat di bawahnya (mobile), dipakai untuk pemilih periode sewa.
 */
export function WebtechSchemeTabs({
  value,
  onChange,
  trailing,
}: {
  value: WebtechScheme;
  onChange: (value: WebtechScheme) => void;
  trailing?: React.ReactNode;
}) {
  const caption = SCHEMES.find((s) => s.value === value)?.caption;
  return (
    <div data-webtech-scheme={value}>
      <div
        role="tablist"
        aria-label="Skema paket KaryaKita WebTech"
        className="flex items-end gap-8 border-b border-neutral-200"
      >
        {SCHEMES.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.value)}
              className={`group relative -mb-px pb-3 pt-1 whitespace-nowrap text-[15px] sm:text-base font-semibold tracking-tight transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 focus-visible:ring-offset-2 rounded-sm ${
                active ? "text-[#0F4C3A]" : "text-neutral-500 hover:text-[#1D1D1F]"
              }`}
            >
              {opt.title}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0F4C3A] origin-center transition-transform duration-300 ease-out ${
                  active ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p data-webtech-caption="" className="text-[13px] leading-relaxed text-[#5F6662]">
          {caption}
        </p>
        {trailing}
      </div>
    </div>
  );
}

const PERIODS: { value: RentalPeriod; label: string }[] = [
  { value: "bulanan", label: "Bulanan" },
  { value: "tahunan", label: "Tahunan" },
];

/** Pemilih periode sewa (Bulanan | Tahunan) bergaya teks minimalis. */
export function RentalPeriodTabs({
  value,
  onChange,
}: {
  value: RentalPeriod;
  onChange: (value: RentalPeriod) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Periode pembayaran sewa"
      className="flex shrink-0 items-center gap-3 text-[13px]"
    >
      {PERIODS.map((opt, i) => {
        const active = opt.value === value;
        return (
          <React.Fragment key={opt.value}>
            {i > 0 && (
              <span aria-hidden="true" className="h-3.5 w-px bg-neutral-300" />
            )}
            <button
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={opt.value === "tahunan" ? `Tahunan, ${RENTAL_YEARLY_BADGE}` : undefined}
              onClick={() => onChange(opt.value)}
              className={`inline-flex items-baseline gap-1.5 whitespace-nowrap py-1 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 rounded-sm ${
                active ? "font-semibold text-[#0F4C3A]" : "font-medium text-neutral-500 hover:text-[#1D1D1F]"
              }`}
            >
              {/* Garis bawah hanya pada label, tidak ikut ke aksen "Hemat 2 Bulan". */}
              <span
                data-period-label=""
                className={active ? "underline decoration-2 decoration-[#0F4C3A] underline-offset-[6px]" : ""}
              >
                {opt.label}
              </span>
              {opt.value === "tahunan" && (
                <span className="text-[11px] font-semibold text-[#B45309]">
                  {RENTAL_YEARLY_BADGE}
                </span>
              )}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

function RentalCard({ pkg, period }: { pkg: ManagedRentalPackage; period: RentalPeriod }) {
  const yearly = period === "tahunan";
  const price = yearly ? pkg.yearlyIdr : pkg.monthlyIdr;
  return (
    <article
      data-rental-card={pkg.id}
      className={`h-auto md:h-full flex flex-col justify-between rounded-2xl md:rounded-3xl p-4 md:p-6 bg-white/90 border shadow-sm hover:shadow-md transition-all ${
        pkg.badge ? "border-[#0F4C3A]/30" : "border-slate-200/80"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <ServiceIcon unitId="webtech" />
          <div className="flex flex-col items-end gap-1.5 md:min-h-[44px]">
            {pkg.badge && (
              <span className={`px-2.5 py-1 rounded-full bg-[#0F4C3A] text-white text-right ${CARD_BADGE}`}>
                {pkg.badge}
              </span>
            )}
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] md:text-[10px] leading-tight font-semibold whitespace-nowrap bg-[#0F4C3A]/8 text-[#0F4C3A] border border-[#0F4C3A]/15">
              Akad Ijarah
            </span>
          </div>
        </div>

        <p className="mt-3 md:mt-4 text-[10px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">
          WebTech · Sewa Terkelola
        </p>
        <h3 className="font-display text-lg md:text-base font-bold text-[#1D1D1F] leading-snug line-clamp-2 md:min-h-[3rem] mt-0.5">
          {pkg.name}
        </h3>

        <div className="mt-3 md:mt-4 pb-3 md:pb-4 border-b border-slate-200/80">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              data-rental-price=""
              className="font-display text-[22px] md:text-2xl font-extrabold md:font-bold tracking-tight text-[#1D1D1F] tabular-nums"
            >
              {formatRupiah(price)}
            </span>
            <span className="text-xs text-[#5F6662]">{yearly ? "/tahun" : "/bulan"}</span>
          </div>
          {/* Satu baris di kedua periode agar ganti periode tidak menggeser kartu. */}
          {yearly ? (
            <p data-rental-saving="" className="text-[11px] font-semibold text-[#B45309] mt-1 tabular-nums min-h-[16px]">
              Hemat {formatRupiah(rentalYearlySavingsIdr(pkg))} dibanding bulanan
            </p>
          ) : (
            <p className="text-[11px] text-[#5F6662] mt-1 tabular-nums min-h-[16px]">
              atau {formatRupiah(pkg.yearlyIdr)}/tahun ({RENTAL_YEARLY_BADGE.toLowerCase()})
            </p>
          )}
          <p className="text-[12px] text-[#1D1D1F]/85 mt-1.5 tabular-nums">
            + Setup awal <span className="font-semibold">{formatRupiah(pkg.setupIdr)}</span>{" "}
            <span className="text-[#5F6662]">(sekali bayar)</span>
          </p>
          <p className="text-[11px] font-medium text-[#5F6662] mt-1">Estimasi tayang {pkg.sla}</p>
        </div>

        <ul className="mt-3 md:mt-4 space-y-1.5 md:space-y-2">
          {pkg.features.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[13px] md:text-xs text-[#1D1D1F]/85 leading-relaxed"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0 mt-1 md:mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-slate-200/80">
        <a
          href={whatsappHref(rentalWhatsAppMessage(pkg, period))}
          target="_blank"
          rel="noopener noreferrer"
          data-rental-cta={pkg.id}
          className={`${CARD_CTA} btn-emerald-grad text-white`}
        >
          Ajukan Sewa via WhatsApp
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}

const TERMS: { icon: React.ElementType; title: string; body: React.ReactNode }[] = [
  {
    icon: ScrollText,
    title: "Akad Ijarah Syariah",
    body: "Menyewa hak pakai website, infrastruktur, dan perawatan rutin tanpa biaya pengembangan besar di muka.",
  },
  {
    icon: KeyRound,
    title: "Hak Milik & Opsi Buyout",
    body: (
      <>
        Merek, logo, dan data bisnis 100% milik klien. <em>Source code</em> dikelola KaryaKita selama
        masa sewa dan bisa dialihkan ke <strong className="font-semibold text-[#1D1D1F]">Kepemilikan Penuh</strong>{" "}
        kapan saja.
      </>
    ),
  },
  {
    icon: BellRing,
    title: "Masa Tenggang (Grace Period)",
    body: (
      <>
        Pengingat otomatis H-7 &amp; H-3 sebelum jatuh tempo. Lewat H+7 website ditangguhkan sementara (
        <em>suspended</em>) dengan data tetap disimpan aman selama 30 hari.
      </>
    ),
  },
  {
    icon: Landmark,
    title: "Pembayaran Resmi",
    body: (
      <>
        Transfer <strong className="font-semibold text-[#1D1D1F] tabular-nums">BSI {BANK_ACCOUNT.number}</strong>{" "}
        (a.n. {BANK_ACCOUNT.holder}) atau <strong className="font-semibold text-[#1D1D1F]">QRIS resmi</strong> (0% biaya admin), konfirmasi via WhatsApp.
      </>
    ),
  },
];

/** Kartu sewa + panel transparansi akad + pengarah jalur custom (mode Sewa Terkelola). */
export function ManagedRentalSection({
  period,
  onShowOwnership,
}: {
  period: RentalPeriod;
  onShowOwnership: () => void;
}) {
  return (
    <div className="space-y-5" data-rental-section="">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-5 lg:gap-6">
        {managedRentalPackages.map((pkg) => (
          <RentalCard key={pkg.id} pkg={pkg} period={period} />
        ))}
      </div>

      <section
        aria-labelledby="ketentuan-sewa-title"
        className="rounded-3xl border border-[#D8E6E0] bg-[#EEF5F2] p-5 sm:p-6"
        data-rental-terms=""
      >
        <h3 id="ketentuan-sewa-title" className="font-display text-base sm:text-lg font-bold tracking-tight text-[#1D1D1F]">
          Ketentuan Transparan Skema Sewa Terkelola (Akad Ijarah)
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {TERMS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex items-start gap-3 rounded-2xl bg-white/70 border border-white p-4">
              <div className="w-9 h-9 rounded-xl bg-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center shrink-0">
                <Icon className="w-[18px] h-[18px]" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#1D1D1F]">{title}</p>
                <p className="text-[12.5px] text-[#4A5D57] leading-relaxed mt-1">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-5 py-4"
        data-rental-custom=""
      >
        <p className="text-[13px] text-[#1D1D1F]/85 leading-relaxed">
          Butuh sistem custom penuh, jalur Fast-Track, atau hak milik <em>source code</em> sejak hari pertama?
        </p>
        <button
          type="button"
          onClick={onShowOwnership}
          className="shrink-0 min-h-[44px] px-5 rounded-full bg-white hover:bg-[#0F4C3A] hover:text-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center gap-2 transition apple-press cursor-pointer"
        >
          Lihat Paket Kepemilikan Penuh
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
