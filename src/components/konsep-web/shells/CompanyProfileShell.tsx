"use client";

import React, { useRef, useState } from "react";
import { MessageCircle, Search, X } from "lucide-react";
import type { ConceptItem, SectionId } from "@/data/webConceptPresets";
import { companyBlocks, companyPages, type CompanyPageId } from "@/data/webConceptShells";
import { dm } from "../shared";
import {
  FrameDialog,
  ItemVisual,
  PageBanner,
  PageTabs,
  PreviewFooter,
  PreviewLogo,
  PrimaryButton,
  ShellHero,
  measureFrameWindow,
  shellBase,
  waNotice,
  type FrameWindow,
  type ShellBase,
  type ShellProps,
} from "./previewKit";
import { AboutVision, SectorBlock } from "./SectorSections";

/** Shell 2 — Company Profile & Katalog: halaman yang benar-benar berpindah, isi sesuai modul aktif. */
export function CompanyProfileShell({ state, desktop: d, logoUrl, onNotify, onScrollTop, onPathChange }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t } = base;
  const pages = companyPages(base.blocks, preset.id);
  const [page, setPage] = useState<CompanyPageId>("beranda");
  const active: CompanyPageId | null = pages.some((p) => p.id === page) ? page : pages[0]?.id ?? null;
  const [product, setProduct] = useState<{ item: ConceptItem; frame: FrameWindow } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const wa = (who?: string) => onNotify(waNotice(base, who));
  const hasPage = (id: CompanyPageId) => pages.some((p) => p.id === id);
  const go = (id: CompanyPageId) => {
    const target = pages.find((p) => p.id === id) ?? pages[0];
    if (!target) return;
    setPage(target.id);
    onPathChange(target.path);
    onScrollTop();
  };
  const openProduct = (item: ConceptItem) => setProduct({ item, frame: measureFrameWindow(rootRef.current) });

  const headerEl = (
    <header data-kw-section="header" className="kw-bg border-b kw-border">
      <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}>
        <button type="button" onClick={() => go("beranda")} className="flex items-center gap-2.5 min-w-0 cursor-pointer">
          <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
          <span className={`kw-head font-bold truncate text-left ${dm(d, "text-base max-w-[220px]", "text-sm")}`}>{ctx.nama}</span>
        </button>
        {d && preset.headerSearch && (
          <label className="kw-input kw-btn flex-1 max-w-[280px] h-10 px-3 flex items-center gap-2">
            <Search className="w-4 h-4 kw-muted shrink-0" />
            <input
              placeholder="Cari produk"
              aria-label="Cari produk prototype"
              onKeyDown={(e) => e.key === "Enter" && hasPage("katalog") && go("katalog")}
              className="bg-transparent outline-none text-[13px] w-full min-w-0"
            />
          </label>
        )}
        {d ? (
          <div className="flex items-center gap-3">
            {active && <PageTabs pages={pages} active={active} onSelect={go} />}
            {!preset.headerSearch && (
              <PrimaryButton d={d} onClick={() => (hasPage("kontak") ? go("kontak") : wa())}>
                Hubungi Kami
              </PrimaryButton>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => wa()}
            aria-label="Hubungi via WhatsApp"
            className="kw-primary kw-btn w-9 h-9 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
        )}
      </div>
      {!d && pages.length > 0 && (
        <nav aria-label="Halaman prototype" className="flex gap-1.5 overflow-x-auto no-scrollbar px-4 pb-2.5">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-current={p.id === active ? "page" : undefined}
              onClick={() => go(p.id)}
              className={`shrink-0 kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${
                p.id === active ? "kw-primary border-transparent" : "kw-border kw-surface kw-muted"
              }`}
            >
              {p.label}
            </button>
          ))}
        </nav>
      )}
      {!d && preset.headerSearch && (
        <label className="kw-input kw-btn mx-4 mb-3 h-10 px-3 flex items-center gap-2">
          <Search className="w-4 h-4 kw-muted shrink-0" />
          <input placeholder="Cari produk" aria-label="Cari produk prototype" className="bg-transparent outline-none text-[13px] w-full min-w-0" />
        </label>
      )}
    </header>
  );

  const banners: Record<Exclude<CompanyPageId, "beranda">, React.ReactNode> = {
    tentang: (
      <PageBanner
        d={d}
        eyebrow="Tentang Kami"
        title={`Mengenal ${ctx.nama}`}
        subtitle={`${base.tagline}. Berbasis di ${ctx.kota} dan melayani pelanggan dengan standar kerja yang jelas.`}
      />
    ),
    katalog: (
      <PageBanner
        d={d}
        eyebrow={pages.find((p) => p.id === "katalog")?.label ?? "Katalog"}
        title={t(preset.catalogTitle)}
        subtitle={`Cari produk atau layanan ${ctx.nama}, lalu klik kartu untuk melihat spesifikasi lengkap.`}
      />
    ),
    galeri: <PageBanner d={d} eyebrow="Galeri" title={preset.titles.gallery?.[1] ?? "Dokumentasi Kami"} subtitle="Hasil kerja dan kegiatan terbaru kami." />,
    kontak: <PageBanner d={d} eyebrow="Kontak" title="Hubungi & Kunjungi Kami" subtitle="Kirim pesan singkat atau langsung hubungi admin kami." />,
  };

  // Urutan isi halaman mengikuti urutan modul; judul halaman tampil tepat setelah header.
  const sequence = companyBlocks(base.blocks, active);
  const headerAt = sequence.indexOf("header");
  const before = headerAt < 0 ? [] : sequence.slice(0, headerAt);
  const after = headerAt < 0 ? sequence : sequence.slice(headerAt + 1);
  const contentIds: SectionId[] = sequence.filter((id) => id !== "header" && id !== "topbar" && id !== "hero");
  const banner = active && active !== "beranda" ? banners[active] : null;

  const renderBlock = (id: SectionId) => {
    const alt = contentIds.indexOf(id) % 2 === 1;
    if (id === "hero") {
      return (
        <ShellHero
          key={id}
          base={base}
          d={d}
          layout={state.heroLayout}
          primary={{ label: t(preset.primaryCta), onClick: () => wa() }}
          secondary={{
            label: hasPage("katalog") ? t(preset.secondaryCta) : hasPage("tentang") ? "Tentang Kami" : "Hubungi Kami",
            onClick: () => (hasPage("katalog") ? go("katalog") : hasPage("tentang") ? go("tentang") : wa()),
          }}
          onAction={(target) => {
            if (target === "catalog" && hasPage("katalog")) go("katalog");
            else if (target === "form" && base.has("form")) go("kontak");
            else wa();
          }}
        />
      );
    }
    if (id === "about" && active === "tentang") return <AboutVision key={id} base={base} d={d} alt={alt} org={false} />;
    return (
      <SectorBlock
        key={id}
        id={id}
        base={base}
        d={d}
        alt={alt}
        act={{ onWa: wa, onNotify, onItem: openProduct }}
        fullCatalog={active === "katalog"}
        hideTitle={active !== "beranda" && (id === "catalog" || id === "gallery")}
        titles={{
          catalog: ["Pilihan Kami", t(preset.catalogTitle)],
          pricing: ["Paket", "Paket & Kisaran Harga"],
          steps: ["Alur Kerja", "Bagaimana Kami Bekerja"],
          testimonials: ["Testimoni", "Kata Pelanggan Kami"],
          location: ["Lokasi & Kontak", "Alamat, Jam Layanan & Admin"],
          form: ["Hubungi Kami", "Kirim pesan singkat"],
        }}
      />
    );
  };

  return (
    <div ref={rootRef} className="kw-root relative flex-1 flex flex-col">
      {before.length > 0 && (
        <div key={`${active}-a`} className="kw-shell-enter">
          {before.map(renderBlock)}
        </div>
      )}
      {headerAt >= 0 && headerEl}
      <div key={`${active}-b`} className="kw-shell-enter flex-1">
        {banner}
        {after.map(renderBlock)}
      </div>

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} pages={pages} onSelect={go} />

      {product && (
        <FrameDialog d={d} frame={product.frame} onClose={() => setProduct(null)} label={`Detail ${t(product.item.name)}`}>
          <ProductDetail base={base} d={d} item={product.item} onClose={() => setProduct(null)} onAsk={() => wa()} />
        </FrameDialog>
      )}
    </div>
  );
}

function ProductDetail({
  base,
  d,
  item,
  onClose,
  onAsk,
}: {
  base: ShellBase;
  d: boolean;
  item: ConceptItem;
  onClose: () => void;
  onAsk: () => void;
}) {
  const { t, Icon, ctx, preset } = base;
  const specs: [string, string][] = [
    ["Kategori", t(item.category)],
    ["Status", t(item.label)],
    ...(item.specs?.length ? [["Spesifikasi", item.specs.join(", ")] as [string, string]] : []),
    ["Harga", item.price],
    ["Lokasi", ctx.kota],
    ["Jam Layanan", preset.hours],
  ];
  return (
    <div>
      <ItemVisual item={item} Icon={Icon} className={`rounded-t-[inherit] ${dm(d, "h-52", "h-40")}`}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail"
          className="absolute top-3 right-3 kw-solid rounded-full w-8 h-8 flex items-center justify-center shadow cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </ItemVisual>
      <div className="p-5">
        <p className="kw-accent-text text-xs font-semibold">{t(item.category)}</p>
        <p className="kw-head font-bold text-lg leading-snug mt-1">{t(item.name)}</p>
        <dl className="mt-3 divide-y kw-border border-y">
          {specs.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-2 text-[13px]">
              <dt className="kw-muted">{k}</dt>
              <dd className="font-semibold text-right tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={onAsk}
          className="kw-primary kw-btn w-full h-11 mt-4 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" /> Tanya Produk via WA
        </button>
      </div>
    </div>
  );
}
