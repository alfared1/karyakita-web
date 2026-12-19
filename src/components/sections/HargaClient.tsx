"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import {
  allPricingPackages,
  pricingGroups,
  type PricingPackage,
} from "@/data/pricing";
import { getServiceLogo } from "@/data/services";
import { HorizontalRail } from "@/components/ui/HorizontalRail";

export function HargaClient() {
  const searchParams = useSearchParams();
  const unitParam = searchParams.get("unit");

  const validUnitIds = useMemo(
    () => new Set(pricingGroups.map((g) => g.id)),
    []
  );

  const [activeTab, setActiveTab] = useState<string>(() =>
    unitParam && validUnitIds.has(unitParam) ? unitParam : "all"
  );

  const activeGroup = useMemo(
    () => pricingGroups.find((g) => g.id === activeTab) ?? null,
    [activeTab]
  );

  const visiblePackages: PricingPackage[] = useMemo(() => {
    if (activeTab === "all") return allPricingPackages;
    return activeGroup?.packages ?? allPricingPackages;
  }, [activeTab, activeGroup]);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Filter kategori paket harga KaryaKita"
        className="flex items-center gap-2 overflow-x-auto pb-1 soft-scroll"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "all"}
          onClick={() => setActiveTab("all")}
          className={`shrink-0 min-h-[40px] px-4 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${
            activeTab === "all"
              ? "btn-emerald-grad text-white"
              : "bg-white/70 hover:bg-white text-[#1D1D1F] border border-[#0F4C3A]/15"
          }`}
        >
          Semua ({allPricingPackages.length})
        </button>

        {pricingGroups.map((group) => {
          const isActive = activeTab === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(group.id)}
              className={`shrink-0 min-h-[40px] px-4 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${
                isActive
                  ? "btn-emerald-grad text-white"
                  : "bg-white/70 hover:bg-white text-[#1D1D1F] border border-[#0F4C3A]/15"
              }`}
            >
              {group.title}
            </button>
          );
        })}
      </div>

      {/* Sub-header Bar */}
      {(() => {
        const subHeaderLogo = getServiceLogo(activeGroup?.id ?? "bundle");
        return (
          <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-[12px] overflow-hidden shadow-xs shrink-0 bg-[#0F4C3A]">
                <Image
                  src={subHeaderLogo.src}
                  alt={subHeaderLogo.alt}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1D1D1F]">
                  {activeGroup
                    ? activeGroup.title
                    : `Seluruh ${allPricingPackages.length} Paket Transparan KaryaKita`}
                </p>
                <p className="text-xs text-[#5F6662] mt-0.5">
                  {activeGroup
                    ? activeGroup.subtitle
                    : "Geser horizontal untuk membandingkan paket lintas unit layanan kami."}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F4C3A]/8 border border-[#0F4C3A]/15 text-[11px] font-semibold text-[#0F4C3A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Transaksi Amanah Berakad Sah
            </span>
          </div>
        );
      })()}

      {/* Horizontal Rail of Packages */}
      <HorizontalRail scrollStep={360}>
        {visiblePackages.map((pkg) => {
          const isHighlighted = Boolean(pkg.badge);
          const unitLogo = getServiceLogo(pkg.unitId);
          return (
            <article
              key={pkg.id}
              className={`rail-item w-[310px] sm:w-[345px] glass-card glass-card-hover rounded-[24px] p-6 flex flex-col justify-between transition-all ${
                isHighlighted
                  ? "ring-1 ring-[#0F4C3A]/35 bg-white/85"
                  : ""
              }`}
            >
              <div>
                {/* Header & Badge */}
                <div className="flex items-start justify-between gap-2.5 min-h-[40px]">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="relative w-9 h-9 rounded-[10px] overflow-hidden shadow-xs shrink-0 bg-[#0F4C3A] mt-0.5">
                      <Image
                        src={unitLogo.src}
                        alt={unitLogo.alt}
                        fill
                        className="object-cover"
                        sizes="36px"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80 mb-0.5">
                        {pkg.unitName}
                      </span>
                      <h2 className="font-display text-base font-bold text-[#1D1D1F] leading-snug">
                        {pkg.name}
                      </h2>
                    </div>
                  </div>
                  {pkg.badge && (
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#0F4C3A] text-white text-[10px] font-bold tracking-wide">
                      {pkg.badge}
                    </span>
                  )}
                </div>

                {/* Akad */}
                <p className="text-[11px] font-medium text-[#0F4C3A] mt-1.5">
                  {pkg.akad}
                </p>

                {/* Price */}
                <div className="mt-4 pb-4 border-b border-[#0F4C3A]/10">
                  {pkg.originalPrice && (
                    <p className="text-xs text-[#5F6662] line-through tabular-nums">
                      {pkg.originalPrice}
                    </p>
                  )}
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-display text-2xl font-bold text-[#1D1D1F] tabular-nums">
                      {pkg.price}
                    </span>
                    <span className="text-xs text-[#5F6662]">{pkg.period}</span>
                  </div>
                  <p className="text-[11px] font-medium text-[#5F6662] mt-1.5">
                    {pkg.sla}
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-[#5F6662] leading-relaxed mt-4">
                  {pkg.description}
                </p>

                {/* Deliverables */}
                <ul className="mt-4 space-y-2">
                  {pkg.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#1D1D1F]/85 leading-relaxed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-[#0F4C3A]/10 space-y-2">
                {pkg.directOrderHref && (
                  <Link
                    href={pkg.directOrderHref}
                    prefetch={true}
                    className="w-full min-h-[44px] rounded-full btn-emerald-grad text-white px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press"
                  >
                    Daftar & Bayar Instan
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}

                <Link
                  href={`/kontak?service=${pkg.unitId}&package=${encodeURIComponent(
                    pkg.name
                  )}`}
                  prefetch={true}
                  className={`w-full min-h-[44px] rounded-full px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press ${
                    pkg.directOrderHref
                      ? "bg-white/80 hover:bg-white border border-[#0F4C3A]/20 text-[#0F4C3A]"
                      : "btn-emerald-grad text-white"
                  }`}
                >
                  Pilih & Pesan Paket
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </HorizontalRail>

      {/* Transparency Footer Strip */}
      <div className="glass-card rounded-[24px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1D1D1F] flex items-center gap-1.5">
              Komitmen Zakat Usaha 2,5% & Wakaf Digital KaryaKita
            </p>
            <p className="text-xs text-[#5F6662] mt-1 leading-relaxed max-w-2xl">
              Sebagian keuntungan setiap proyek disalurkan untuk Zakat Usaha 2,5%
              serta program Wakaf Digital pemberdayaan UMKM dan beasiswa belajar AI.
              Semua kesepakatan bebas denda bunga (Zero Gharar).
            </p>
          </div>
        </div>

        <Link
          href="/kontak?service=kustom"
          prefetch={true}
          className="shrink-0 min-h-[44px] px-5 rounded-full bg-white hover:bg-[#0F4C3A] hover:text-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center gap-2 transition apple-press"
        >
          Butuh Penawaran Kustom?
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
