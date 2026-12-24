"use client";

import React, { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight, CircleCheck, CircleMinus, Info, MessageCircle, X } from "lucide-react";
import {
  BUNDLE_DISCOUNT_TIERS,
  formatRupiah,
  getCategory,
  type BundleQuote,
  type ServiceCategoryId,
} from "@/data/pricing";

/**
 * Lapis 1 transparansi harga: rincian estimasi yang dibaca langsung dari
 * hasil computeBundleQuote() — tidak ada nominal yang ditulis manual di sini.
 */

type PillarId = "design" | "build" | "qa" | "support";

/** Cakupan kerja kualitatif per layanan (diturunkan dari deliverables tiap paket, tanpa persentase). */
const PILLARS: { id: PillarId; title: string; by: Partial<Record<ServiceCategoryId, string>> }[] = [
  {
    id: "design",
    title: "Desain UI/UX",
    by: {
      design: "Identitas visual, aset merek, atau desain antarmuka",
      webtech: "Tata letak halaman & antarmuka mobile-first",
      media: "Naskah & penyuntingan visual video",
    },
  },
  {
    id: "build",
    title: "Pengembangan & Integrasi",
    by: {
      webtech: "Kode, integrasi WhatsApp/formulir/database sesuai paket",
      data: "Pengolahan data, riset, & penyusunan dokumen",
      academy: "Materi pelatihan disesuaikan kasus bisnis Anda",
    },
  },
  {
    id: "qa",
    title: "QA & Deployment",
    by: {
      webtech: "Pengujian, setup hosting, & rilis ke publik",
      data: "Validasi angka, rumus, & struktur dokumen",
      design: "Putaran revisi sesuai kuota paket",
      media: "Revisi & format siap unggah",
    },
  },
  {
    id: "support",
    title: "Pendampingan Awal",
    by: {
      webtech: "Serah terima + Garansi Teknis 1 Tahun",
      data: "Serah terima + garansi perbaikan 1 tahun",
      design: "Serah terima master file lengkap",
      academy: "Pendampingan atau konsultasi pascasesi",
    },
  },
];

const HOSTING_PATTERN = /domain|hosting|ssl/i;
const subscribeNothing = () => () => {};

export function PricingBreakdownSheet({
  open,
  onClose,
  quote,
  orderHref,
  waHref,
}: {
  open: boolean;
  onClose: () => void;
  quote: BundleQuote;
  orderHref?: string;
  waHref?: string;
}) {
  // Portal ke <body>: hindari induk ber-transform/sticky yang mengganggu posisi fixed.
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );
  if (!open || !mounted) return null;
  return createPortal(
    <SheetBody onClose={onClose} quote={quote} orderHref={orderHref} waHref={waHref} />,
    document.body
  );
}

function SheetBody({
  onClose,
  quote,
  orderHref,
  waHref,
}: {
  onClose: () => void;
  quote: BundleQuote;
  orderHref?: string;
  waHref?: string;
}) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pct = Math.round(quote.discountRate * 100);
  const ready = quote.count >= 2;

  // Kunci gulir halaman, fokus ke dialog, Esc menutup, Tab tetap di dalam, fokus kembali saat ditutup.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = [
        ...panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], summary"),
      ].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow[0];
      document.body.style.overflow = prevOverflow[1];
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [onClose]);

  // Kelompokkan sub-paket per layanan, urut sesuai katalog (urutan quote.items).
  const groups: { id: ServiceCategoryId; title: string; items: BundleQuote["items"] }[] = [];
  for (const item of quote.items) {
    const group = groups.find((g) => g.id === item.unitId);
    if (group) group.items.push(item);
    else groups.push({ id: item.unitId, title: getCategory(item.unitId).title, items: [item] });
  }
  const selectedCats = new Set(groups.map((g) => g.id));

  const included = [
    "Desain, pengerjaan, pengujian, dan serah terima sesuai ruang lingkup tertulis",
    ...quote.items.flatMap((p) =>
      p.deliverables.filter((d) => HOSTING_PATTERN.test(d)).map((d) => `${d.replace(/\s*\+.*$/, "")} (${p.name})`)
    ),
    quote.hasWarranty
      ? `Garansi Teknis 1 Tahun untuk ${quote.warrantyLabel.replace(/^Garansi 1 Thn \((.*)\)$/, "$1")}`
      : "Kuota revisi sesuai ketentuan tiap paket",
  ];
  const hasFreeDomain = quote.items.some((p) => /domain hostinger tahun pertama/i.test([p.note ?? "", ...p.deliverables].join(" ")) && !/belum termasuk domain/i.test(p.note ?? ""));
  const excluded = [
    hasFreeDomain
      ? "Perpanjangan domain setelah tahun pertama dan server/hosting berbayar"
      : "Pembelian/perpanjangan domain dan server/hosting berbayar",
    "Kuota API eksternal & layanan pihak ketiga berbayar, sesuai pemakaian aktual Anda",
    ...(selectedCats.has("media") && getCategory("media").builderNote
      ? [getCategory("media").builderNote as string]
      : []),
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-stretch md:justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-[#0F2E24]/25 kk-pb-fade" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-pricing-breakdown
        className="relative w-full md:w-[460px] max-h-[90dvh] md:max-h-none md:h-full flex flex-col rounded-t-3xl md:rounded-none md:rounded-l-3xl bg-[#F8FAF9]/[0.97] backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_-10px_40px_rgba(15,46,36,0.14),0_24px_60px_rgba(15,46,36,0.16)] kk-pb-panel"
      >
        {/* Kepala */}
        <div className="shrink-0 px-5 md:px-6 pt-3 md:pt-6 pb-4 border-b border-[#0F4C3A]/10">
          <span aria-hidden="true" className="md:hidden block mx-auto mb-3 w-9 h-1 rounded-full bg-[#0F4C3A]/15" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F4C3A]">Transparansi Harga</p>
              <h2
                id={titleId}
                className="font-display text-[19px] font-semibold tracking-tight text-[#1D1D1F] mt-1 leading-snug"
              >
                Landasan & Rincian Estimasi
              </h2>
              <p id={descId} className="text-[13px] text-[#4A5550] mt-0.5 tabular-nums">
                {quote.itemCount} paket dari {quote.count} layanan · dihitung langsung dari pilihan Anda
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              aria-label="Tutup rincian"
              onClick={onClose}
              className="shrink-0 w-9 h-9 -mr-1.5 rounded-full inline-flex items-center justify-center text-[#52645E] hover:bg-[#0F4C3A]/[0.06] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
            >
              <X className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Isi */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 md:px-6 py-5 space-y-6">
          {/* 1. Komponen pembentuk harga */}
          <section aria-labelledby={`${titleId}-komponen`} className="space-y-3">
            <h3 id={`${titleId}-komponen`} className="font-display text-[14px] font-semibold text-[#1D1D1F]">
              Komponen Pembentuk Harga
            </h3>
            {groups.map((group) => (
              <div key={group.id} className="rounded-2xl bg-white border border-[#0F4C3A]/10 p-4 space-y-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0F4C3A]">{group.title}</p>
                {group.items.map((p) => (
                  <div key={p.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="min-w-0 text-[14px] font-semibold text-[#1D1D1F] leading-snug">{p.name}</p>
                      <p className="shrink-0 text-[14px] font-semibold text-[#1D1D1F] tabular-nums">
                        {formatRupiah(p.priceIdr ?? 0)}
                      </p>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#4A5550]">{p.description}</p>
                    <p className="text-[12px] text-[#52645E]">{p.sla}</p>
                    <details className="group">
                      <summary className="list-none inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F4C3A] cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 [&::-webkit-details-marker]:hidden">
                        Lihat {p.deliverables.length} hasil kerja
                        <ChevronDown
                          className="w-3.5 h-3.5 transition-transform duration-200 group-open:rotate-180"
                          strokeWidth={1.75}
                        />
                      </summary>
                      <ul className="mt-2 space-y-1.5">
                        {p.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#3A403D]">
                            <CircleCheck className="w-3.5 h-3.5 mt-[3px] shrink-0 text-[#0F4C3A]" strokeWidth={1.75} />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                ))}
              </div>
            ))}

            {/* Penjumlahan — sama persis dengan panel ringkasan */}
            <div className="rounded-2xl bg-[#EEF5F2] border border-[#0F4C3A]/10 p-4 space-y-2">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-[#4A5550]">Jumlah harga paket</span>
                <span className="tabular-nums text-[#1D1D1F]">{formatRupiah(quote.normalIdr)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-[#4A5550]">
                  {ready ? `Diskon bundling ${quote.count} layanan (${pct}%)` : "Diskon bundling"}
                </span>
                <span className="tabular-nums font-semibold text-[#B45309]">
                  {ready ? `−${formatRupiah(quote.savingsIdr)}` : "—"}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-2 border-t border-[#0F4C3A]/10">
                <span className="text-[14px] font-semibold text-[#1D1D1F]">Estimasi Total</span>
                <span className="font-display text-[22px] font-bold text-[#0F4C3A] tabular-nums leading-none">
                  {formatRupiah(quote.finalIdr)}
                </span>
              </div>
              <p className="text-[12px] leading-relaxed text-[#52645E] pt-1 tabular-nums">
                Diskon mengikuti jumlah layanan yang digabung:{" "}
                {Object.entries(BUNDLE_DISCOUNT_TIERS)
                  .map(([n, rate]) => `${n} layanan ${Math.round(rate * 100)}%`)
                  .join(" · ")}
                . Sub-paket tambahan dalam layanan yang sama ikut mendapat potongan yang sama.
              </p>
            </div>
          </section>

          {/* 2. Alokasi fokus pengerjaan (kualitatif) */}
          <section aria-labelledby={`${titleId}-fokus`} className="space-y-3">
            <div>
              <h3 id={`${titleId}-fokus`} className="font-display text-[14px] font-semibold text-[#1D1D1F]">
                Alokasi Fokus Pengerjaan
              </h3>
              <p className="text-[12px] text-[#52645E] mt-0.5">
                Cakupan kerja untuk pilihan Anda, bukan pembagian biaya.
              </p>
            </div>
            <div className="flex gap-1" aria-hidden="true">
              {PILLARS.map((pillar) => {
                const active = [...selectedCats].some((id) => pillar.by[id]);
                return (
                  <span
                    key={pillar.id}
                    className={`h-1.5 flex-1 rounded-full ${
                      active ? "bg-gradient-to-r from-[#0F4C3A] to-[#0F4C3A]/60" : "bg-[#0F4C3A]/10"
                    }`}
                  />
                );
              })}
            </div>
            <ul className="space-y-2.5">
              {PILLARS.map((pillar) => {
                const notes = [...selectedCats]
                  .filter((id) => pillar.by[id])
                  .map((id) => ({ id, text: pillar.by[id] as string }));
                const active = notes.length > 0;
                return (
                  <li key={pillar.id} className={`flex items-start gap-2.5 ${active ? "" : "opacity-60"}`}>
                    <span
                      aria-hidden="true"
                      className={`mt-[5px] w-2 h-2 rounded-full shrink-0 ${active ? "bg-[#0F4C3A]" : "bg-[#0F4C3A]/20"}`}
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1D1D1F]">{pillar.title}</p>
                      {active ? (
                        notes.map((n) => (
                          <p key={n.id} className="text-[12.5px] leading-relaxed text-[#4A5550]">
                            <span className="font-medium text-[#1D1D1F]">{getCategory(n.id).title}:</span> {n.text}
                          </p>
                        ))
                      ) : (
                        <p className="text-[12.5px] text-[#52645E]">Tidak termasuk dalam pilihan ini</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 3. Termasuk vs di luar estimasi */}
          <section aria-labelledby={`${titleId}-cakupan`} className="space-y-3">
            <h3 id={`${titleId}-cakupan`} className="font-display text-[14px] font-semibold text-[#1D1D1F]">
              Termasuk vs. Di Luar Estimasi
            </h3>
            <div className="grid gap-2.5">
              <div className="rounded-2xl bg-white border border-[#0F4C3A]/10 p-4">
                <p className="text-[12px] font-semibold text-[#0F4C3A] mb-2">Termasuk</p>
                <ul className="space-y-1.5">
                  {included.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-[13px] leading-relaxed text-[#3A403D]">
                      <CircleCheck className="w-4 h-4 mt-[2px] shrink-0 text-[#0F4C3A]" strokeWidth={1.75} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-white border border-[#0F4C3A]/10 p-4">
                <p className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#B45309]/10 text-[#B45309] text-[11px] font-semibold mb-2">
                  Ditagihkan terpisah
                </p>
                <ul className="space-y-1.5">
                  {excluded.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-[13px] leading-relaxed text-[#3A403D]">
                      <CircleMinus className="w-4 h-4 mt-[2px] shrink-0 text-[#52645E]" strokeWidth={1.75} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-[12px] leading-relaxed text-[#52645E]">
              Angka di atas adalah estimasi resmi dari daftar harga. Nilai final dan ruang lingkup disepakati tertulis
              sebelum pengerjaan dimulai.
            </p>
          </section>
        </div>

        {/* 4. CTA lanjutan (memakai tautan yang sama dengan panel ringkasan) */}
        <div className="shrink-0 px-5 md:px-6 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] md:pb-6 border-t border-[#0F4C3A]/10 bg-[#F8FAF9]">
          {ready && orderHref && waHref ? (
            <div className="grid gap-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-white px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors apple-press"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                Konsultasikan Estimasi Ini
              </a>
              <Link
                href={orderHref}
                prefetch={true}
                className="w-full min-h-[44px] rounded-full bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] px-4 text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#EEF5F2] transition-colors apple-press"
              >
                Pesan Kombinasi Ini
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#4A5550]">
                <Info className="w-4 h-4 mt-[1px] shrink-0 text-[#B45309]" strokeWidth={1.75} />
                Aktifkan minimal 2 layanan untuk membuka diskon bundling dan tombol pemesanan.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] rounded-full bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-[13px] font-semibold apple-press cursor-pointer"
              >
                Kembali ke Kalkulator
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Tautan pembuka rincian, diletakkan tepat di bawah angka total. */
export function PricingBreakdownTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      data-pricing-breakdown-trigger
      className="mt-2 -mx-1 px-1 min-h-[36px] inline-flex items-center gap-1.5 rounded-lg text-[12.5px] font-semibold text-[#0F4C3A] hover:text-[#0A382A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 group"
    >
      <Info className="w-4 h-4" strokeWidth={1.75} />
      Lihat Landasan & Rincian Estimasi
      <ChevronRight
        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
        strokeWidth={1.75}
      />
    </button>
  );
}
