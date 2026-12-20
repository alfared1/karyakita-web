"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, SlidersHorizontal } from "lucide-react";
import {
  bundlePresetLabel,
  bundlePresets,
  computeBundleQuote,
  describeBundle,
  formatRupiah,
  type BundlePreset,
  type BundleSelection,
} from "@/data/pricing";
import {
  SectionHeading,
  SegmentedControl,
  ServiceIcon,
  ShowMoreButton,
  kontakHref,
} from "./shared";

type BundleSize = "2" | "3" | "4" | "5";

const INITIAL_VISIBLE = 6;

export function BundleCard({
  preset,
  onCustomize,
  compact = false,
}: {
  preset: BundlePreset;
  onCustomize: (selection: BundleSelection) => void;
  compact?: boolean;
}) {
  const quote = useMemo(() => computeBundleQuote(preset.selection), [preset]);
  const pct = Math.round(quote.discountRate * 100);
  const title = bundlePresetLabel(preset);

  return (
    <article className="h-full flex flex-col justify-between rounded-3xl p-6 bg-white/90 border border-slate-200/80 shadow-sm hover:shadow-md transition-all overflow-hidden">
      <div>
        {/* Ikon + badge boleh turun ke baris kedua bila tidak muat
            (bundling 4–5 layanan di kartu sempit). */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
          <div className="flex -space-x-1.5 shrink-0">
            {[...new Set(quote.items.map((p) => p.unitId))].map((unitId) => (
              <span key={unitId} className="rounded-[10px] ring-2 ring-white">
                <ServiceIcon unitId={unitId} size="sm" />
              </span>
            ))}
          </div>
          <span className="w-fit px-2.5 py-1 rounded-full bg-[#B45309]/10 text-[#B45309] text-[10px] font-bold tracking-wide tabular-nums whitespace-nowrap">
            {preset.size} LAYANAN · HEMAT {pct}%
          </span>
        </div>

        {/* Judul + alias dalam satu blok bertinggi tetap: sisa ruang jatuh
            di bawah alias, bukan di antara judul dan alias. */}
        <div className="mt-4 min-h-[4.25rem]">
          <h3 className="font-display text-base font-bold text-[#1D1D1F] leading-snug line-clamp-2">
            {preset.title}
          </h3>
          {preset.alias && (
            <p className="text-xs italic text-[#5F6662] mt-0.5">{preset.alias}</p>
          )}
        </div>

        {!compact && (
          <ul className="mt-4 space-y-1.5">
            {quote.items.map((p) => (
              <li
                key={p.id}
                className="flex items-baseline justify-between gap-3 text-xs"
              >
                <span className="text-[#1D1D1F]/85 truncate">
                  <span className="text-[#5F6662]">{p.unitName}:</span> {p.name}
                </span>
                <span className="text-[#5F6662] tabular-nums shrink-0">
                  {formatRupiah(p.priceIdr ?? 0)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 pt-4 border-t border-slate-200/80">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-[#5F6662]">Harga Normal</span>
            <span className="text-[#5F6662] line-through tabular-nums">
              {formatRupiah(quote.normalIdr)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 text-xs mt-1">
            <span className="text-[#5F6662]">Hemat ({pct}%)</span>
            <span className="text-[#B45309] font-semibold tabular-nums">
              −{formatRupiah(quote.savingsIdr)}
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-[#1D1D1F] tabular-nums mt-2">
            {formatRupiah(quote.finalIdr)}
          </p>
          <p
            className={`inline-flex items-center gap-1 mt-2 text-[11px] font-semibold ${
              quote.hasWarranty ? "text-[#0F4C3A]" : "text-[#5F6662]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {quote.warrantyLabel}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-200/80 grid grid-cols-1 gap-2">
        <Link
          href={kontakHref("bundle", describeBundle(quote, title))}
          prefetch={true}
          className="w-full min-h-[44px] rounded-full btn-emerald-grad text-white px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press"
        >
          Pesan Bundling Ini
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => onCustomize(preset.selection)}
          className="w-full min-h-[40px] rounded-full bg-white/80 hover:bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Ubah Sub-Paket
        </button>
      </div>
    </article>
  );
}

export function BundleMatrix({
  onCustomize,
}: {
  onCustomize: (selection: BundleSelection) => void;
}) {
  const [size, setSize] = useState<BundleSize>("2");
  const [expanded, setExpanded] = useState(false);

  const presets = bundlePresets[Number(size) as 2 | 3 | 4 | 5];
  const canCollapse = presets.length > INITIAL_VISIBLE;
  const visible = canCollapse && !expanded ? presets.slice(0, INITIAL_VISIBLE) : presets;

  const options: { value: BundleSize; label: string }[] = [
    { value: "2", label: `2 Layanan (${bundlePresets[2].length})` },
    { value: "3", label: `3 Layanan (${bundlePresets[3].length})` },
    { value: "4", label: `4 Layanan (${bundlePresets[4].length})` },
    { value: "5", label: `5 Layanan (${bundlePresets[5].length} Skala)` },
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Matriks Bundling"
        title="Kombinasi Bundling, Harga Terbuka"
        description="Setiap pasangan dari 5 kategori layanan sudah dihitung memakai paket acuan unggulan. Diskon otomatis 10% (2 layanan), 15% (3), 20% (4), hingga 25% (5 layanan penuh)."
      />

      <div className="overflow-x-auto soft-scroll -mx-1 px-1 pb-1">
        <SegmentedControl
          ariaLabel="Pilih jumlah layanan dalam bundling"
          options={options}
          value={size}
          onChange={(v) => {
            setSize(v);
            setExpanded(false);
          }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5 lg:gap-6">
        {visible.map((preset) => (
          <BundleCard key={preset.id} preset={preset} onCustomize={onCustomize} />
        ))}
      </div>

      {canCollapse && (
        <ShowMoreButton
          expanded={expanded}
          total={presets.length}
          onToggle={() => setExpanded((e) => !e)}
        />
      )}

      <p className="text-[11px] text-[#5F6662] leading-relaxed">
        Paket acuan: Corporate Brand Guidelines, High-Converting Landing Page,
        Feasibility Study & Market Research, Monthly Growth (10 Video), dan
        In-House Corporate AI Training. Tekan{" "}
        <span className="font-semibold text-[#0F4C3A]">Ubah Sub-Paket</span>{" "}
        untuk mengganti, misalnya Landing Page menjadi Corporate Website atau
        Custom Dashboard.
      </p>
    </div>
  );
}
