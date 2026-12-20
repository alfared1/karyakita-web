"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { PricingPackage } from "@/data/pricing";
import {
  CARD_BADGE,
  CARD_CTA,
  DetailsToggle,
  PriceText,
  ServiceIcon,
  WarrantyBadge,
  kontakHref,
} from "./shared";

function PackageCtas({ pkg, compact = false }: { pkg: PricingPackage; compact?: boolean }) {
  const base = compact
    ? "min-h-[44px] rounded-full px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press"
    : CARD_CTA;
  return (
    <>
      {pkg.directOrderHref && (
        <Link
          href={pkg.directOrderHref}
          prefetch={true}
          className={`${base} btn-emerald-grad text-white`}
        >
          Daftar & Bayar Instan
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
      <Link
        href={kontakHref(pkg.unitId, pkg.name)}
        prefetch={true}
        className={`${base} ${
          pkg.directOrderHref
            ? "bg-white/80 hover:bg-white border border-[#0F4C3A]/20 text-[#0F4C3A]"
            : "btn-emerald-grad text-white"
        }`}
      >
        Pilih Paket
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </>
  );
}

/** Kartu paket untuk Uniform Grid (tinggi seragam di md+, ringkas di mobile). */
export function PackageCard({ pkg }: { pkg: PricingPackage }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return (
    <article
      className={`h-auto md:h-full flex flex-col justify-between rounded-2xl md:rounded-3xl p-4 md:p-6 bg-white/90 border shadow-sm hover:shadow-md transition-all ${
        pkg.badge ? "border-[#0F4C3A]/30" : "border-slate-200/80"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <ServiceIcon unitId={pkg.unitId} />
          <div className="flex flex-col items-end gap-1.5 md:min-h-[44px]">
            {pkg.badge && (
              <span className={`px-2.5 py-1 rounded-full bg-[#0F4C3A] text-white text-right ${CARD_BADGE}`}>
                {pkg.badge}
              </span>
            )}
            {pkg.hasWarranty && <WarrantyBadge />}
          </div>
        </div>

        <p className="mt-3 md:mt-4 text-[10px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">
          {pkg.unitName}
        </p>
        <h3 className="font-display text-lg md:text-base font-bold text-[#1D1D1F] leading-snug line-clamp-2 md:min-h-[3rem] mt-0.5">
          {pkg.name}
        </h3>
        <p className="text-[11px] font-medium text-[#0F4C3A]">{pkg.akad}</p>

        <div className="mt-3 md:mt-4 pb-3 md:pb-4 border-b border-slate-200/80 md:min-h-[104px]">
          {pkg.originalPrice ? (
            <p className="text-xs text-[#5F6662] line-through tabular-nums">
              {pkg.originalPrice}
            </p>
          ) : (
            <p aria-hidden="true" className="hidden md:block min-h-[16px]" />
          )}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display text-[22px] md:text-2xl font-extrabold md:font-bold tracking-tight text-[#1D1D1F] tabular-nums">
              <PriceText pkg={pkg} />
            </span>
            <span className="text-xs text-[#5F6662]">{pkg.period}</span>
          </div>
          {pkg.note && (
            <p className="text-[11px] text-[#B45309] mt-1 tabular-nums">
              {pkg.note}
            </p>
          )}
          <p className="text-[11px] font-medium text-[#5F6662] mt-1.5">
            {pkg.sla}
          </p>
        </div>

        {/* Rincian: tersembunyi di mobile sampai dibuka, selalu tampil di md+ */}
        <div id={detailsId} className={`${open ? "block" : "hidden"} md:block`}>
          <p className="text-[13px] md:text-xs text-[#5F6662] leading-relaxed mt-3 md:mt-4">
            {pkg.description}
          </p>
          <ul className="mt-3 md:mt-4 space-y-1.5 md:space-y-2">
            {pkg.deliverables.map((item) => (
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
        <DetailsToggle
          open={open}
          count={pkg.deliverables.length}
          onToggle={() => setOpen((o) => !o)}
          controls={detailsId}
        />
      </div>

      <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-slate-200/80 space-y-2">
        <PackageCtas pkg={pkg} />
      </div>
    </article>
  );
}

/** Baris paket untuk List View (mode perbandingan B2B). */
export function PackageRow({ pkg }: { pkg: PricingPackage }) {
  return (
    <article className="rounded-2xl p-5 bg-white/90 border border-slate-200/80 shadow-sm hover:shadow-md transition-all grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] gap-4 lg:gap-6 lg:items-center">
      <div className="flex items-start gap-3 min-w-0">
        <ServiceIcon unitId={pkg.unitId} />
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">
            {pkg.unitName}
          </p>
          <h3 className="font-display text-sm font-bold text-[#1D1D1F] leading-snug">
            {pkg.name}
          </h3>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {pkg.badge && (
              <span className="px-2 py-0.5 rounded-full bg-[#0F4C3A] text-white text-[10px] font-bold tracking-wide">
                {pkg.badge}
              </span>
            )}
            {pkg.hasWarranty && <WarrantyBadge />}
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-xs text-[#1D1D1F]/85 leading-relaxed line-clamp-2">
          {pkg.deliverables.slice(0, 3).join(" · ")}
        </p>
        <p className="text-[11px] font-medium text-[#5F6662] mt-1">{pkg.sla}</p>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center gap-3 lg:justify-end">
        <div className="lg:text-right">
          {pkg.originalPrice && (
            <p className="text-[11px] text-[#5F6662] line-through tabular-nums">
              {pkg.originalPrice}
            </p>
          )}
          <p className="font-display text-lg font-bold text-[#1D1D1F] tabular-nums whitespace-nowrap">
            <PriceText pkg={pkg} />
          </p>
          <p className="text-[11px] text-[#5F6662]">{pkg.period}</p>
          {pkg.note && (
            <p className="text-[10px] text-[#B45309] tabular-nums">{pkg.note}</p>
          )}
        </div>
        <div className="flex gap-2">
          <PackageCtas pkg={pkg} compact />
        </div>
      </div>
    </article>
  );
}
