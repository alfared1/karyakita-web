"use client";

import React from "react";
import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { getServiceLogo } from "@/data/services";
import type { PricingPackage } from "@/data/pricing";
import { buildWhatsAppUrl } from "@/config/contacts";

/** Kontainer ikon layanan 1:1 bergaya frosted glass. */
export function ServiceIcon({
  unitId,
  size = "md",
}: {
  unitId: string;
  size?: "sm" | "md";
}) {
  const logo = getServiceLogo(unitId);
  const box =
    size === "sm" ? "w-8 h-8 rounded-lg" : "w-9 h-9 md:w-10 md:h-10 rounded-xl";
  return (
    <div
      className={`relative ${box} overflow-hidden shrink-0 bg-[#0F4C3A] ring-1 ring-white/60 shadow-sm`}
    >
      <Image
        src={logo.src}
        alt={logo.alt}
        fill
        className="object-cover"
        sizes={size === "sm" ? "32px" : "(max-width: 767px) 36px, 40px"}
      />
    </div>
  );
}

export function WarrantyBadge({
  label = "Garansi 1 Tahun",
  tone = "solid",
}: {
  label?: string;
  tone?: "solid" | "soft";
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] md:text-[10px] leading-tight font-semibold whitespace-nowrap ${
        tone === "solid"
          ? "bg-[#0F4C3A]/8 text-[#0F4C3A] border border-[#0F4C3A]/15"
          : "bg-white/80 text-[#0F4C3A] border border-[#0F4C3A]/12"
      }`}
    >
      <ShieldCheck className="w-3 h-3" />
      {label}
    </span>
  );
}

export function PriceText({ pkg }: { pkg: PricingPackage }) {
  return (
    <>
      {pkg.startingFrom && (
        <span className="text-xs font-medium text-[#5F6662] mr-1">Mulai</span>
      )}
      {pkg.price}
    </>
  );
}

/** CTA kartu: 44px & rounded-xl di mobile, bentuk desktop tetap di md+. */
export const CARD_CTA =
  "w-full h-11 md:h-auto md:min-h-[44px] rounded-xl md:rounded-full px-4 text-sm md:text-xs font-semibold flex items-center justify-center gap-1.5 apple-press";

/** Badge kartu (PALING DIMINATI, HEMAT 20%, dst.). */
export const CARD_BADGE =
  "text-[11px] md:text-[10px] leading-tight font-bold tracking-wide";

/** Toggle "Lihat rincian fitur (N)" yang hanya tampil di mobile. */
export function DetailsToggle({
  open,
  count,
  onToggle,
  controls,
}: {
  open: boolean;
  count: number;
  onToggle: () => void;
  controls: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      className="md:hidden mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F4C3A] cursor-pointer"
    >
      {open ? "Sembunyikan rincian" : `Lihat rincian fitur (${count})`}
      <ChevronDown
        className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      />
    </button>
  );
}

/** Tautan aman ke /kontak dengan parameter auto-fill. */
export function kontakHref(service: string, pkg: string): string {
  return `/kontak?service=${encodeURIComponent(service)}&package=${encodeURIComponent(pkg)}`;
}

export function whatsappHref(message: string): string {
  return buildWhatsAppUrl(undefined, message);
}

interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  ariaLabel?: string;
}

const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

/** Segmented control minimalis bergaya iOS. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className = "",
  stretchOnMobile = false,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
  /** Di < 640px tampil sebagai grid sama rata selebar layar. */
  stretchOnMobile?: boolean;
}) {
  const layout = stretchOnMobile
    ? `grid w-full sm:inline-flex sm:w-auto ${GRID_COLS[options.length] ?? ""}`
    : "inline-flex";
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${layout} items-center p-1 rounded-full bg-[#0F4C3A]/[0.06] border border-[#0F4C3A]/10 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={opt.ariaLabel}
            onClick={() => onChange(opt.value)}
            className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full font-semibold transition-all apple-press cursor-pointer whitespace-nowrap ${
              size === "sm"
                ? "min-h-[32px] px-3 text-[11px]"
                : "min-h-[38px] px-4 text-xs"
            } ${
              active
                ? "bg-white text-[#0F4C3A] shadow-sm"
                : "text-[#5F6662] hover:text-[#1D1D1F]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** Tombol "Tampilkan Semua (N)" / "Ringkas Tampilan". */
export function ShowMoreButton({
  expanded,
  total,
  onToggle,
}: {
  expanded: boolean;
  total: number;
  onToggle: () => void;
}) {
  return (
    <div className="flex justify-center pt-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="min-h-[40px] px-5 rounded-full bg-white/80 hover:bg-white border border-slate-200/80 text-xs font-semibold text-[#0F4C3A] shadow-sm hover:shadow-md transition-all apple-press cursor-pointer"
      >
        {expanded ? "Ringkas Tampilan" : `Tampilkan Semua (${total})`}
      </button>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">
          {eyebrow}
        </p>
        <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#1D1D1F] mt-1.5">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-[#5F6662] leading-relaxed mt-2">
            {description}
          </p>
        )}
      </div>
      {aside}
    </div>
  );
}
