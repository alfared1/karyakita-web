"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  LayoutGrid,
  List as ListIcon,
} from "lucide-react";
import {
  allBundlePresets,
  allPricingPackages,
  pricingGroups,
  type BundleSelection,
  type PricingPackage,
  type RentalPeriod,
  type ServiceCategoryId,
} from "@/data/pricing";
import { HorizontalRail } from "@/components/ui/HorizontalRail";
import { PackageCard, PackageRow } from "./harga/PackageCard";
import { BundleCard, BundleMatrix } from "./harga/BundleMatrix";
import { BundleBuilder } from "./harga/BundleBuilder";
import { PricingMethodologySection } from "./harga/PricingMethodologySection";
import { RancangWebBanner } from "@/components/konsep-web/RancangWebBanner";
import { WarrantyBlock } from "./harga/WarrantyBlock";
import { OrderStepsStrip } from "./OrderStepsStrip";
import { EnterpriseCard } from "./harga/EnterpriseCard";
import {
  ManagedRentalSection,
  RentalPeriodTabs,
  WebtechSchemeTabs,
  type WebtechScheme,
} from "./harga/ManagedRental";
import {
  PriceText,
  SectionHeading,
  SegmentedControl,
  ServiceIcon,
  ShowMoreButton,
  WarrantyBadge,
  kontakHref,
  CARD_BADGE,
  CARD_CTA,
} from "./harga/shared";

type Mode = "satuan" | "bundling" | "rakit";
type ViewMode = "grid" | "list";
type CatalogFilter = "all" | ServiceCategoryId;

const SECTION_IDS: Record<Mode, string> = {
  satuan: "paket-satuan",
  rakit: "rakit-paket",
  bundling: "bundling",
};

const INITIAL_VISIBLE = 6;

const QUICK_PICK_PACKAGES = allPricingPackages.filter((p) => p.badge);
const QUICK_PICK_BUNDLES = allBundlePresets.filter((b) => b.featured);

function QuickPickPackage({ pkg }: { pkg: PricingPackage }) {
  return (
    <article className="h-full flex flex-col justify-between rounded-2xl md:rounded-3xl p-4 md:p-5 bg-white/90 border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
      <div>
        <div className="flex items-start justify-between gap-2 min-h-[50px]">
          <ServiceIcon unitId={pkg.unitId} />
          <div className="flex flex-col items-end gap-1.5">
            <span className={`px-2.5 py-1 rounded-full bg-[#0F4C3A] text-white text-right ${CARD_BADGE}`}>
              {pkg.badge}
            </span>
            {pkg.hasWarranty && <WarrantyBadge />}
          </div>
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">
          {pkg.unitName}
        </p>
        <h3 className="font-display text-lg md:text-base font-bold text-[#1D1D1F] leading-snug line-clamp-2 mt-0.5">
          {pkg.name}
        </h3>
        <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
          <span className="font-display text-[22px] md:text-xl font-extrabold md:font-bold tracking-tight text-[#1D1D1F] tabular-nums">
            <PriceText pkg={pkg} />
          </span>
          {pkg.originalPrice && (
            <span className="text-xs text-[#5F6662] line-through tabular-nums">
              {pkg.originalPrice}
            </span>
          )}
        </div>
        <p className="text-[11px] text-[#5F6662]">{pkg.period}</p>
        <p className="text-[11px] font-medium text-[#5F6662] mt-2 pb-3 border-b border-slate-200/80">
          {pkg.sla}
        </p>
        <ul className="mt-3 space-y-1.5">
          {pkg.deliverables.slice(0, 3).map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[13px] md:text-xs text-[#1D1D1F]/85 leading-snug"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0 mt-px" />
              <span className="line-clamp-2">{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link
        href={pkg.directOrderHref ?? kontakHref(pkg.unitId, pkg.name)}
        prefetch={true}
        className={`mt-4 ${CARD_CTA} btn-emerald-grad text-white`}
      >
        {pkg.directOrderHref ? "Daftar & Bayar Instan" : "Pilih Paket"}
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </article>
  );
}

export function HargaClient() {
  const searchParams = useSearchParams();
  const unitParam = searchParams.get("unit");

  const [filter, setFilter] = useState<CatalogFilter>(() =>
    pricingGroups.some((g) => g.id === unitParam)
      ? (unitParam as ServiceCategoryId)
      : "all"
  );
  const [view, setView] = useState<ViewMode>("grid");
  const [expanded, setExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState<Mode>("satuan");
  const [selection, setSelection] = useState<BundleSelection>({
    design: ["design-corporate"],
    webtech: ["web-landing"],
  });

  // Skema paket WebTech: Kepemilikan Penuh (default) atau Sewa Terkelola (Akad Ijarah).
  const [scheme, setScheme] = useState<WebtechScheme>("milik");
  const [rentalPeriod, setRentalPeriod] = useState<RentalPeriod>("bulanan");

  const catalogRef = useRef<HTMLElement | null>(null);
  const schemeRef = useRef<HTMLDivElement | null>(null);

  const scrollToMode = useCallback((mode: Mode) => {
    document
      .getElementById(SECTION_IDS[mode])
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Tautan lama /harga?unit=bundle diarahkan ke matriks bundling;
  // /harga?unit=<kategori> diarahkan ke katalog yang sudah terfilter.
  useEffect(() => {
    if (unitParam === "bundle") scrollToMode("bundling");
    else if (unitParam && pricingGroups.some((g) => g.id === unitParam))
      scrollToMode("satuan");
  }, [unitParam, scrollToMode]);

  // Tautan langsung /harga#enterprise atau #bundle-builder: konten katalog baru
  // muncul setelah hidrasi, jadi gulir ulang ke anchor-nya sekali.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => {
      document.getElementById(decodeURIComponent(id))?.scrollIntoView({ block: "start" });
    }, 60);
    return () => window.clearTimeout(t);
  }, []);

  // Sorot segmen sesuai seksi yang sedang terlihat.
  useEffect(() => {
    const entries = (Object.keys(SECTION_IDS) as Mode[])
      .map((mode) => ({ mode, el: document.getElementById(SECTION_IDS[mode]) }))
      .filter((e): e is { mode: Mode; el: HTMLElement } => Boolean(e.el));
    const io = new IntersectionObserver(
      (records) => {
        const visible = records
          .filter((r) => r.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const hit = entries.find((e) => e.el === visible.target);
        if (hit) setActiveMode(hit.mode);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    entries.forEach((e) => io.observe(e.el));
    return () => io.disconnect();
  }, []);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? allPricingPackages
        : allPricingPackages.filter((p) => p.unitId === filter),
    [filter]
  );
  const canCollapse = filter === "all" && filtered.length > INITIAL_VISIBLE;
  const visiblePackages =
    canCollapse && !expanded ? filtered.slice(0, INITIAL_VISIBLE) : filtered;

  const showWebtechToggle = filter === "all" || filter === "webtech";
  const renting = showWebtechToggle && scheme === "sewa";

  const changeScheme = (next: WebtechScheme) => {
    setScheme(next);
    // Sewa Terkelola khusus WebTech: fokuskan katalog ke kategori WebTech.
    if (next === "sewa") {
      setFilter("webtech");
      setExpanded(false);
    }
  };

  const backToOwnership = () => {
    setScheme("milik");
    schemeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const loadIntoBuilder = (next: BundleSelection) => {
    setSelection({ ...next });
    scrollToMode("rakit");
  };

  const toggleExpanded = () => {
    if (expanded) {
      catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setExpanded((e) => !e);
  };

  const filterOptions: { value: CatalogFilter; label: string }[] = [
    { value: "all", label: `Semua (${allPricingPackages.length})` },
    ...pricingGroups.map((g) => ({
      value: g.id as CatalogFilter,
      label: `${g.title} (${g.packages.length})`,
    })),
  ];

  return (
    <div className="space-y-14 sm:space-y-16">
      <div className="space-y-10">
      {/* 1. Segmented Mode Switcher */}
      <div>
        <SegmentedControl<Mode>
          ariaLabel="Pilih mode penawaran harga"
          stretchOnMobile
          value={activeMode}
          onChange={(m) => {
            setActiveMode(m);
            scrollToMode(m);
          }}
          options={[
            {
              value: "satuan",
              ariaLabel: "Paket Satuan",
              label: (
                <>
                  <span className="sm:hidden">Satuan</span>
                  <span className="hidden sm:inline">Paket Satuan</span>
                </>
              ),
            },
            {
              value: "bundling",
              ariaLabel: "Bundling 2–5 Layanan",
              label: (
                <>
                  <span className="sm:hidden">Bundling</span>
                  <span className="hidden sm:inline">Bundling 2–5 Layanan</span>
                </>
              ),
            },
            {
              value: "rakit",
              ariaLabel: "Rakit Paket Sendiri",
              label: (
                <>
                  <span className="sm:hidden">Rakit Paket</span>
                  <span className="hidden sm:inline">Rakit Paket Sendiri</span>
                </>
              ),
            },
          ]}
        />
      </div>

      {/* 2. Quick-Pick Carousel */}
      <section aria-labelledby="quick-pick-title" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">
              Pilihan Cepat
            </p>
            <h2
              id="quick-pick-title"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1D1D1F] mt-1"
            >
              Paling Diminati & Bundling Unggulan
            </h2>
          </div>
        </div>
        {/* Dua carousel terpisah agar tinggi kartu dalam satu baris sebanding
            (kartu bundling jauh lebih tinggi daripada kartu paket satuan). */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#5F6662]">Paket Satuan Terlaris</p>
          <HorizontalRail scrollStep={320} railClassName="rail-gap-compact">
            {QUICK_PICK_PACKAGES.map((pkg) => (
              <div key={pkg.id} className="rail-item w-[82vw] max-w-[310px] md:w-[288px] md:max-w-none">
                <QuickPickPackage pkg={pkg} />
              </div>
            ))}
          </HorizontalRail>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#5F6662]">Bundling Unggulan</p>
          <HorizontalRail scrollStep={340} railClassName="rail-gap-compact">
            {QUICK_PICK_BUNDLES.map((preset) => (
              <div key={preset.id} className="rail-item w-[82vw] max-w-[310px] md:w-[320px] md:max-w-none">
                <BundleCard preset={preset} onCustomize={loadIntoBuilder} compact />
              </div>
            ))}
          </HorizontalRail>
        </div>
      </section>
      </div>

      {/* 3. Katalog Paket Satuan */}
      <section
        id={SECTION_IDS.satuan}
        ref={catalogRef}
        aria-labelledby="katalog-title"
        className="space-y-6 scroll-mt-[90px]"
      >
        <SectionHeading
          eyebrow="Paket Satuan"
          title={`${allPricingPackages.length} Paket Satuan Resmi`}
          description="Garansi Teknis 1 Tahun untuk seluruh paket WebTech serta Assist & Data. Paket lain dilengkapi kuota revisi yang jelas."
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter kategori paket"
            className="flex items-center gap-2 overflow-x-auto soft-scroll -mx-1 px-1 pb-1"
          >
            {filterOptions.map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(opt.value);
                    setExpanded(false);
                    if (opt.value !== "all" && opt.value !== "webtech") setScheme("milik");
                  }}
                  className={`shrink-0 min-h-[38px] px-4 rounded-full text-xs font-semibold transition-all apple-press cursor-pointer ${
                    active
                      ? "bg-[#0F4C3A] text-white shadow-sm"
                      : "bg-white/80 hover:bg-white text-[#1D1D1F] border border-slate-200/80"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <SegmentedControl<ViewMode>
            ariaLabel="Ubah tampilan katalog"
            size="sm"
            className={`self-end sm:self-auto shrink-0 ${renting ? "invisible pointer-events-none" : ""}`}
            value={view}
            onChange={setView}
            options={[
              {
                value: "grid",
                ariaLabel: "Tampilan grid",
                label: (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" /> Grid
                  </>
                ),
              },
              {
                value: "list",
                ariaLabel: "Tampilan daftar",
                label: (
                  <>
                    <ListIcon className="w-3.5 h-3.5" /> List
                  </>
                ),
              },
            ]}
          />
        </div>

        {(filter === "all" || filter === "webtech") && (
          <RancangWebBanner
            title="Belum yakin paket WebTech yang cocok?"
            description="Simulasikan website Anda di Studio Konsep Web, lihat prototipenya, dan dapatkan rekomendasi paket otomatis."
          />
        )}

        {showWebtechToggle && (
          <div ref={schemeRef} className="space-y-3 scroll-mt-[90px]" data-webtech-toggle="">
            <p className="text-xs font-semibold text-[#5F6662]">
              Skema paket <span className="text-[#0F4C3A]">KaryaKita WebTech</span>
            </p>
            <WebtechSchemeTabs
              value={scheme}
              onChange={changeScheme}
              trailing={
                renting ? <RentalPeriodTabs value={rentalPeriod} onChange={setRentalPeriod} /> : null
              }
            />
          </div>
        )}

        {renting ? (
          <ManagedRentalSection period={rentalPeriod} onShowOwnership={backToOwnership} />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-5 lg:gap-6">
            {visiblePackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {visiblePackages.map((pkg) => (
              <PackageRow key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}

        {canCollapse && !renting && (
          <ShowMoreButton
            expanded={expanded}
            total={filtered.length}
            onToggle={toggleExpanded}
          />
        )}
      </section>

      {/* 4. Interactive Bundle Builder */}
      <section id={SECTION_IDS.rakit} aria-label="Rakit paket sendiri" className="scroll-mt-[90px]">
        <span id="bundle-builder" aria-hidden="true" className="block scroll-mt-[90px]" />
        <BundleBuilder selection={selection} onSelectionChange={setSelection} />
      </section>

      {/* 4b. Landasan perhitungan estimasi */}
      <PricingMethodologySection />

      {/* 5. Matriks 26 Kombinasi Bundling */}
      <section id={SECTION_IDS.bundling} aria-label="Matriks bundling" className="scroll-mt-[90px]">
        <BundleMatrix onCustomize={loadIntoBuilder} />
      </section>

      {/* 6. Jalur Enterprise & Korporasi */}
      <EnterpriseCard />

      {/* 7. Ringkasan cara memesan */}
      <OrderStepsStrip />

      {/* 8. Garansi + Zakat */}
      <section aria-label="Garansi dan komitmen zakat" className="space-y-5">
        <WarrantyBlock />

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
      </section>
    </div>
  );
}
