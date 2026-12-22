"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, MessageCircle, ShieldCheck } from "lucide-react";
import {
  BUNDLE_DISCOUNT_TIERS,
  computeBundleQuote,
  describeBundle,
  formatRupiah,
  formatRupiahShort,
  getBundleOptions,
  serviceCategories,
  type BundleSelection,
  type ServiceCategoryId,
} from "@/data/pricing";
import {
  SectionHeading,
  ServiceIcon,
  WarrantyBadge,
  kontakHref,
  whatsappHref,
} from "./shared";
import { PricingBreakdownSheet, PricingBreakdownTrigger } from "./PricingBreakdownSheet";

/** Bundle Builder selalu "ingat" sub-paket terakhir per kategori saat dimatikan. */
const DEFAULT_CHOICES: Record<ServiceCategoryId, string[]> = {
  design: ["design-corporate"],
  webtech: ["web-landing"],
  data: ["data-feasibility"],
  media: ["media-retainer"],
  academy: ["academy-corporate"],
};

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative shrink-0 w-[46px] h-[28px] rounded-full transition-colors duration-200 cursor-pointer ${
        checked ? "bg-[#0F4C3A]" : "bg-slate-300/80"
      }`}
    >
      <span
        className={`absolute top-[3px] left-[3px] w-[22px] h-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-[18px]" : ""
        }`}
      />
    </button>
  );
}

export function BundleBuilder({
  selection,
  onSelectionChange,
}: {
  selection: BundleSelection;
  onSelectionChange: React.Dispatch<React.SetStateAction<BundleSelection>>;
}) {
  const [memory, setMemory] = useState<Record<ServiceCategoryId, string[]>>(
    DEFAULT_CHOICES
  );
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  // Kartu ringkasan sudah terlihat → bar melayang disembunyikan agar tidak menutupi Total & tautan rincian.
  const asideRef = useRef<HTMLElement | null>(null);
  const [asideInView, setAsideInView] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const quote = useMemo(() => computeBundleQuote(selection), [selection]);
  const pct = Math.round(quote.discountRate * 100);
  const ready = quote.count >= 2;

  // Sticky bottom bar mobile hanya tampil saat builder terlihat,
  // agar footer (rekening BSI, Zakat 2,5%) tetap mudah dijangkau.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "-20% 0px -20% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setAsideInView(entry.isIntersecting), {
      rootMargin: "0px 0px -120px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const barVisible = inView && !asideInView && quote.count >= 1;

  // Semua perubahan memakai updater fungsional agar klik beruntun
  // tidak saling menimpa pilihan sebelumnya. Pilihan terakhir sebuah layanan
  // diingat saat toggle-nya dimatikan, lalu dipulihkan saat dinyalakan lagi.
  const toggleCategory = (id: ServiceCategoryId) => {
    const current = selection[id];
    if (current?.length) setMemory((m) => ({ ...m, [id]: current }));
    onSelectionChange((prev) => {
      const next = { ...prev };
      if (prev[id]?.length) delete next[id];
      else next[id] = memory[id];
      return next;
    });
  };

  // Centang / hapus centang satu sub-paket. Satu layanan boleh berisi
  // beberapa sub-paket; kosong berarti layanan itu nonaktif.
  const togglePackage = (cat: ServiceCategoryId, pkgId: string) => {
    onSelectionChange((prev) => {
      const current = prev[cat] ?? [];
      const nextIds = current.includes(pkgId)
        ? current.filter((id) => id !== pkgId)
        : [...current, pkgId];
      const next = { ...prev };
      if (nextIds.length) next[cat] = nextIds;
      else delete next[cat];
      return next;
    });
  };


  const summaryText = describeBundle(quote, "Rakit Paket Sendiri");
  const waMessage = [
    "Assalamu'alaikum Tim KaryaKita, saya ingin konsultasi paket bundling berikut:",
    "",
    ...quote.items.map(
      (p) => `• ${p.unitName}: ${p.name} (${formatRupiah(p.priceIdr ?? 0)})`
    ),
    "",
    `Jumlah: ${quote.itemCount} paket dari ${quote.count} layanan`,
    `Harga Normal: ${formatRupiah(quote.normalIdr)}`,
    `Diskon ${quote.count} Layanan (${pct}%): −${formatRupiah(quote.savingsIdr)}`,
    `Total Final: ${formatRupiah(quote.finalIdr)}`,
    `Status: ${quote.warrantyLabel}`,
  ].join("\n");

  const orderHref = ready ? kontakHref("bundle", summaryText) : undefined;
  const waHref = ready ? whatsappHref(waMessage) : undefined;

  return (
    <div ref={sectionRef} className="space-y-6">
      <div className="space-y-2">
        <SectionHeading
          eyebrow="Rakit Paket Sendiri"
          title="Bundle Builder: Mix & Match Real-Time"
          description="Aktifkan 2 hingga 5 layanan dan centang satu atau beberapa sub-paket di tiap layanan. Diskon dihitung dari jumlah layanan yang Anda gabungkan; setiap sub-paket tambahan ikut mendapat potongan yang sama."
        />
        <p className="text-xs text-[#5F6662] leading-relaxed max-w-2xl" data-bundle-rental-note="">
          Diskon bundling berlaku untuk paket Kepemilikan Penuh. Kombinasi paket Sewa Terkelola dengan
          layanan Design atau Video dapat dikonsultasikan langsung via{" "}
          <a
            href={whatsappHref(
              "Halo KaryaKita, saya ingin konsultasi kombinasi paket Sewa Terkelola (Akad Ijarah) dengan layanan Design atau Video."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0F4C3A] underline underline-offset-2 decoration-[#0F4C3A]/30 hover:decoration-[#0F4C3A]"
          >
            WhatsApp
          </a>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 lg:gap-6 items-start">
        {/* Panel Kiri: 5 kategori */}
        <div className="space-y-3">
          {serviceCategories.map((cat) => {
            const chosen = selection[cat.id] ?? [];
            const active = chosen.length > 0;
            const options = getBundleOptions(cat.id);
            return (
              <div
                key={cat.id}
                className={`rounded-3xl p-5 border transition-all ${
                  active
                    ? "bg-white border-[#0F4C3A]/30 shadow-md"
                    : "bg-white/70 border-slate-200/80 shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ServiceIcon unitId={cat.id} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="font-display text-sm font-bold text-[#1D1D1F]">
                          {cat.title}
                        </h3>
                        {cat.hasWarranty && <WarrantyBadge label="Garansi 1 Thn" />}
                      </div>
                      <p className="text-[11px] text-[#5F6662] truncate">
                        {cat.subtitle}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={active}
                    onChange={() => toggleCategory(cat.id)}
                    label={`${active ? "Nonaktifkan" : "Aktifkan"} ${cat.title}`}
                  />
                </div>

                <div
                  role="group"
                  aria-label={`Sub-paket ${cat.title} (boleh pilih lebih dari satu)`}
                  className={`mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 md:gap-2 transition-opacity ${
                    active ? "" : "opacity-50"
                  }`}
                >
                  {options.map((opt) => {
                    const checked = chosen.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        // Mencentang sub-paket pada layanan nonaktif langsung mengaktifkannya.
                        onClick={() => togglePackage(cat.id, opt.id)}
                        // Mobile: nama di atas + harga di bawah (2 kolom ringkas).
                        // md+: satu baris nama | harga seperti desktop sebelumnya.
                        className={`relative text-left min-h-[64px] md:min-h-[48px] p-3 md:px-3.5 md:py-2.5 rounded-xl md:rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-1.5 md:gap-2 transition-all apple-press cursor-pointer ${
                          checked
                            ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.05] ring-1 ring-[#0F4C3A]/30"
                            : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                        }`}
                      >
                        <span className="text-xs font-semibold text-[#1D1D1F] leading-snug line-clamp-2 pr-5 md:pr-0">
                          {opt.shortName ?? opt.name}
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span className="text-sm md:text-xs font-bold md:font-normal text-[#1D1D1F] md:text-[#5F6662] tabular-nums">
                            {formatRupiahShort(opt.priceIdr ?? 0)}
                          </span>
                          <span
                            className={`absolute top-3 right-3 md:static w-4 h-4 rounded-[5px] flex items-center justify-center ${
                              checked
                                ? "bg-[#0F4C3A] text-white"
                                : "border border-slate-300"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {active && chosen.length > 1 && (
                  <p className="text-[11px] font-medium text-[#0F4C3A] mt-3 tabular-nums">
                    {chosen.length} sub-paket {cat.title} dipilih · tetap dihitung 1 layanan
                  </p>
                )}

                {cat.builderNote && (
                  <p className="text-[11px] text-[#5F6662] leading-relaxed mt-3">
                    {cat.builderNote}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Panel Kanan: ringkasan sticky */}
        <aside
          ref={asideRef}
          aria-live="polite"
          className="lg:sticky lg:top-[88px] rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]">
            Ringkasan Paket Anda
          </p>
          {quote.count > 0 && (
            <p className="text-xs text-[#5F6662] mt-1 tabular-nums">
              {quote.itemCount} paket dari {quote.count} layanan
            </p>
          )}

          {quote.count === 0 ? (
            <p className="text-sm text-[#5F6662] mt-3">
              Belum ada layanan dipilih. Aktifkan minimal 2 kategori.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {quote.items.map((p) => (
                <li
                  key={p.id}
                  className="flex items-baseline justify-between gap-3 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.06em] text-[#0F4C3A]/80">
                      {p.unitName}
                    </span>
                    <span className="text-[#1D1D1F]">{p.name}</span>
                  </span>
                  <span className="text-[#5F6662] tabular-nums shrink-0">
                    {formatRupiah(p.priceIdr ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Tier diskon */}
          <div className="grid grid-cols-4 gap-1.5 mt-5">
            {[2, 3, 4, 5].map((n) => {
              const isActive = quote.count === n;
              return (
                <div
                  key={n}
                  className={`rounded-xl px-1 py-2 text-center border transition-all ${
                    isActive
                      ? "bg-[#0F4C3A] border-[#0F4C3A] text-white"
                      : quote.count > n
                        ? "bg-[#0F4C3A]/[0.06] border-[#0F4C3A]/15 text-[#0F4C3A]"
                        : "bg-white border-slate-200/80 text-[#5F6662]"
                  }`}
                >
                  <p className="text-[10px] font-medium leading-none">{n} Layanan</p>
                  <p className="text-xs font-bold tabular-nums mt-1">
                    −{Math.round(BUNDLE_DISCOUNT_TIERS[n] * 100)}%
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200/80 space-y-1.5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-[#5F6662]">Harga Normal</span>
              <span
                className={`tabular-nums text-[#5F6662] ${ready ? "line-through" : ""}`}
              >
                {formatRupiah(quote.normalIdr)}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-[#5F6662]">
                {ready ? `Diskon ${quote.count} Layanan (${pct}%)` : "Diskon Bundling"}
              </span>
              <span className="tabular-nums font-semibold text-[#B45309]">
                {ready ? `−${formatRupiah(quote.savingsIdr)}` : "—"}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <span className="text-sm font-semibold text-[#1D1D1F]">Total Final</span>
              <span className="font-display text-[28px] leading-none font-bold text-[#1D1D1F] tabular-nums">
                {formatRupiah(quote.finalIdr)}
              </span>
            </div>
            {quote.count > 0 && (
              <div className="flex justify-end">
                <PricingBreakdownTrigger onClick={() => setBreakdownOpen(true)} />
              </div>
            )}
          </div>

          <div className="mt-4 min-h-[28px]">
            {quote.hasWarranty ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F4C3A]/8 border border-[#0F4C3A]/15 text-[11px] font-semibold text-[#0F4C3A]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Garansi Teknis 1 Tahun · {quote.warrantyLabel.replace("Garansi 1 Thn ", "")}
              </span>
            ) : (
              quote.count > 0 && (
                <span className="text-[11px] text-[#5F6662]">
                  {quote.warrantyLabel}
                </span>
              )
            )}
          </div>

          {!ready && (
            <p className="text-[11px] text-[#B45309] mt-3">
              Aktifkan minimal 2 kategori untuk membuka diskon bundling.
            </p>
          )}

          <div className="mt-5 grid gap-2">
            {orderHref ? (
              <Link
                href={orderHref}
                prefetch={true}
                className="w-full min-h-[46px] rounded-full btn-emerald-grad text-white px-4 text-sm font-semibold flex items-center justify-center gap-1.5 apple-press"
              >
                Pesan Kombinasi Ini
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="w-full min-h-[46px] rounded-full bg-slate-200 text-slate-500 px-4 text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                Pesan Kombinasi Ini
              </span>
            )}
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[42px] rounded-full bg-white hover:bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/20 text-[#0F4C3A] px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press"
              >
                <MessageCircle className="w-4 h-4" />
                Konsultasi via WhatsApp
              </a>
            ) : (
              <span
                aria-disabled="true"
                className="w-full min-h-[42px] rounded-full border border-slate-200 text-slate-400 px-4 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                Konsultasi via WhatsApp
              </span>
            )}
          </div>
        </aside>
      </div>

      <PricingBreakdownSheet
        open={breakdownOpen && quote.count > 0}
        onClose={() => setBreakdownOpen(false)}
        quote={quote}
        orderHref={orderHref}
        waHref={waHref}
      />

      {/* Sticky Summary Bar (mobile & tablet), tepat di atas navbar kapsul.
          Tampil saat builder terlihat dan minimal 1 layanan aktif. */}
      <div
        data-kk-pricing-bar=""
        data-visible={barVisible ? "true" : "false"}
        aria-hidden={!barVisible}
        className={`lg:hidden fixed bottom-[84px] left-3 right-3 z-40 mx-auto max-w-md transition-all duration-300 ${
          barVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="min-h-[64px] px-4 py-2.5 rounded-2xl bg-[#0F4C3A]/95 backdrop-blur-xl text-white shadow-xl border border-white/15 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBreakdownOpen(true)}
            tabIndex={barVisible ? 0 : -1}
            aria-haspopup="dialog"
            aria-label={`Total ${formatRupiah(quote.finalIdr)}. Lihat landasan & rincian estimasi`}
            data-pricing-breakdown-bar
            className="min-w-0 text-left -my-1 py-1 -ml-1 pl-1 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span className="block text-[11px] text-white/75 tabular-nums truncate">
              {quote.count} layanan · {quote.itemCount} paket
              {ready ? ` · hemat ${pct}%` : " · tambah 1 layanan lagi"}
            </span>
            <span className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-lg font-bold tabular-nums leading-tight">
                {formatRupiah(quote.finalIdr)}
              </span>
              <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-white/90 underline underline-offset-2 decoration-white/40">
                Rincian
                <ChevronRight className="w-3 h-3" strokeWidth={2} />
              </span>
            </span>
          </button>
          {orderHref ? (
            <Link
              href={orderHref}
              tabIndex={barVisible ? 0 : -1}
              className="shrink-0 h-10 px-4 rounded-xl bg-white text-[#0F4C3A] text-xs font-semibold flex items-center gap-1.5 apple-press"
            >
              Pesan
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="shrink-0 h-10 px-3 rounded-xl bg-white/15 text-white/80 text-[11px] font-semibold flex items-center">
              Min. 2 layanan
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
