"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Eye,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Target,
  X,
} from "lucide-react";
import type { ConceptItem, SectionId } from "@/data/webConceptPresets";
import { COMPANY_PAGE_BLOCKS, companyPages, type CompanyPageId } from "@/data/webConceptShells";
import { dm } from "../shared";
import {
  CatalogBlock,
  FrameDialog,
  MiniMap,
  PageBanner,
  PageTabs,
  PreviewFooter,
  PreviewLogo,
  PrimaryButton,
  SectionTitle,
  ShellHero,
  StandardSection,
  TierCards,
  measureFrameWindow,
  sectionPad,
  shellBase,
  waNotice,
  type FrameWindow,
  type ShellBase,
  type ShellProps,
} from "./previewKit";

const WORK_VALUES = ["Amanah", "Tepat Waktu", "Transparan", "Profesional"];
const GALLERY_TAGS = ["Proyek", "Kegiatan", "Produk"];

/** Shell 2 — Company Profile & Katalog: halaman yang benar-benar berpindah, isi sesuai modul aktif. */
export function CompanyProfileShell({ state, desktop: d, logoUrl, onNotify, onScrollTop, onPathChange }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t } = base;
  const pages = companyPages(base.blocks);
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
        {d ? (
          <div className="flex items-center gap-3">
            {active && <PageTabs pages={pages} active={active} onSelect={go} />}
            <PrimaryButton d={d} onClick={() => (hasPage("kontak") ? go("kontak") : wa())}>
              Hubungi Kami
            </PrimaryButton>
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
        eyebrow="Katalog"
        title={t(preset.catalogTitle)}
        subtitle={`Cari produk atau layanan ${ctx.nama}, lalu klik kartu untuk melihat spesifikasi lengkap.`}
      />
    ),
    galeri: <PageBanner d={d} eyebrow="Galeri" title="Dokumentasi Proyek & Aktivitas" subtitle="Hasil kerja dan kegiatan terbaru kami." />,
    kontak: <PageBanner d={d} eyebrow="Kontak" title="Hubungi & Kunjungi Kami" subtitle="Kirim pesan singkat atau langsung hubungi admin kami." />,
  };

  // Urutan isi halaman mengikuti urutan modul; header ikut posisinya.
  const pageIds = active ? COMPANY_PAGE_BLOCKS[active] : [];
  const sequence = base.blocks.filter((id) => id === "header" || pageIds.includes(id));
  const headerAt = sequence.indexOf("header");
  const before = headerAt < 0 ? [] : sequence.slice(0, headerAt);
  const after = headerAt < 0 ? sequence : sequence.slice(headerAt + 1);
  const contentIds: SectionId[] = sequence.filter((id) => id !== "header");
  const banner = active && active !== "beranda" ? banners[active] : null;

  const renderBlock = (id: SectionId) =>
    active && (
      <CompanyBlock
        key={id}
        id={id}
        page={active}
        base={base}
        d={d}
        state={state}
        alt={contentIds.indexOf(id) % 2 === 1}
        onWa={wa}
        onNotify={onNotify}
        go={go}
        hasPage={hasPage}
        onProduct={openProduct}
      />
    );

  return (
    <div ref={rootRef} className="kw-root relative flex-1 flex flex-col">
      {before.length > 0 && (
        <div key={`${active}-a`} className="kw-shell-enter">
          {banner}
          {before.map(renderBlock)}
        </div>
      )}
      {headerAt >= 0 && headerEl}
      <div key={`${active}-b`} className="kw-shell-enter flex-1">
        {before.length === 0 && banner}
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

function CompanyBlock({
  id,
  page,
  base,
  d,
  state,
  alt,
  onWa,
  onNotify,
  go,
  hasPage,
  onProduct,
}: {
  id: SectionId;
  page: CompanyPageId;
  base: ShellBase;
  d: boolean;
  state: ShellProps["state"];
  alt: boolean;
  onWa: (who?: string) => void;
  onNotify: (message: string) => void;
  go: (id: CompanyPageId) => void;
  hasPage: (id: CompanyPageId) => boolean;
  onProduct: (item: ConceptItem) => void;
}) {
  const { preset, ctx, t, Icon } = base;
  const pad = sectionPad(d);
  const bgAlt = alt ? "kw-surface" : "";

  if (id === "hero") {
    return (
      <ShellHero
        base={base}
        d={d}
        layout={state.heroLayout}
        primary={{ label: t(preset.primaryCta), onClick: () => onWa() }}
        secondary={{
          label: hasPage("katalog") ? "Lihat Katalog" : hasPage("tentang") ? "Tentang Kami" : "Hubungi Kami",
          onClick: () => (hasPage("katalog") ? go("katalog") : hasPage("tentang") ? go("tentang") : onWa()),
        }}
      />
    );
  }

  if (id === "catalog" && page === "beranda") {
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <div className={`flex gap-3 ${dm(d, "items-end justify-between", "flex-col")}`}>
          <SectionTitle d={d} eyebrow="Produk Unggulan" title="Pilihan Terlaris Bulan Ini" />
          <button
            type="button"
            onClick={() => go("katalog")}
            className={`kw-primary-text text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer ${dm(d, "mb-6", "-mt-2 mb-3")}`}
          >
            Lihat semua katalog <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {preset.items.slice(0, 3).map((it) => (
            <button
              key={it.name}
              type="button"
              onClick={() => onProduct(it)}
              className={`kw-card border kw-border text-left overflow-hidden cursor-pointer ${alt ? "kw-bg" : "kw-surface"}`}
            >
              <span className={`kw-grad-soft flex items-center justify-center ${dm(d, "h-36", "h-24")}`}>
                <Icon className="w-9 h-9 kw-primary-text opacity-70" />
              </span>
              <span className="block p-4">
                <span className="kw-accent-text block text-[10px] font-bold uppercase tracking-wider">{t(it.label)}</span>
                <span className="block font-semibold text-sm mt-1">{t(it.name)}</span>
                <span className="block kw-primary-text text-sm font-bold tabular-nums mt-1">{it.price}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (id === "catalog") {
    return (
      <section data-kw-section="catalog" className={`${pad} ${bgAlt}`}>
        <CatalogBlock base={base} d={d} alt={alt} onAsk={() => onWa()} onItemClick={onProduct} />
      </section>
    );
  }

  if (id === "pricing") {
    return (
      <section data-kw-section="pricing" className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Pilihan Paket" title="Paket & Kisaran Harga" />
        <TierCards base={base} d={d} alt={alt} onChoose={() => onWa()} />
      </section>
    );
  }

  if (id === "about") {
    return (
      <section data-kw-section="about" className={`${pad} ${bgAlt}`}>
        <div className={dm(d, "grid grid-cols-[1.2fr_1fr] gap-10 items-start", "space-y-5")}>
          <div>
            <SectionTitle d={d} eyebrow="Profil Perusahaan" title="Siapa Kami" />
            <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px]", "text-[13px]")}`}>{t(preset.about)}</p>
            <div className={`grid gap-3 mt-6 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
              <div className={`${alt ? "kw-bg" : "kw-surface"} kw-card border kw-border p-4`}>
                <p className="flex items-center gap-2 font-semibold text-sm">
                  <Eye className="w-4 h-4 kw-primary-text" /> Visi
                </p>
                <p className="kw-muted text-[13px] leading-relaxed mt-1.5">
                  Menjadi pilihan utama untuk {ctx.bidang} di {ctx.kota} dan sekitarnya.
                </p>
              </div>
              <div className={`${alt ? "kw-bg" : "kw-surface"} kw-card border kw-border p-4`}>
                <p className="flex items-center gap-2 font-semibold text-sm">
                  <Target className="w-4 h-4 kw-primary-text" /> Misi
                </p>
                <ul className="kw-muted text-[13px] leading-relaxed mt-1.5 list-disc pl-4">
                  <li>Mutu konsisten di setiap pesanan</li>
                  <li>Pelayanan cepat & ramah</li>
                  <li>Harga transparan sejak awal</li>
                </ul>
              </div>
            </div>
          </div>
          <div className={`kw-grad kw-card relative overflow-hidden flex items-end ${dm(d, "h-80", "h-44")}`}>
            <Icon className="absolute -right-6 -top-6 w-48 h-48 opacity-15" />
            <div className="p-5">
              <p className="text-xs opacity-85">Berdiri & berkembang di</p>
              <p className="kw-head font-bold text-xl">{ctx.kota}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (id === "advantages") {
    return (
      <>
        <StandardSection id="advantages" base={base} d={d} alt={alt} onWa={onWa} titles={{ advantages: ["Keunggulan", "3 Alasan Memilih Kami"] }} />
        <section className={`${pad} ${bgAlt}`}>
          <SectionTitle d={d} eyebrow="Nilai Kerja" title="Prinsip yang Kami Pegang" />
          <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
            {WORK_VALUES.map((v) => (
              <div key={v} className={`${alt ? "kw-bg" : "kw-surface"} kw-card border kw-border p-4 flex items-center gap-2`}>
                <BadgeCheck className="w-5 h-5 kw-primary-text shrink-0" />
                <span className="text-sm font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </section>
      </>
    );
  }

  if (id === "gallery") return <GallerySection base={base} d={d} alt={alt} />;
  if (id === "location") return <ContactInfoSection base={base} d={d} alt={alt} onWa={onWa} />;
  if (id === "form") return <ContactFormSection d={d} alt={alt} onNotify={onNotify} />;

  return (
    <StandardSection
      id={id}
      base={base}
      d={d}
      alt={alt}
      onWa={onWa}
      titles={{ steps: ["Alur Kerja", "Bagaimana Kami Bekerja"], testimonials: ["Kata Klien", "Dipercaya Pelanggan"] }}
    />
  );
}

function GallerySection({ base, d, alt }: { base: ShellBase; d: boolean; alt: boolean }) {
  const [tag, setTag] = useState("Semua");
  const photos = base.preset.gallery.flatMap((caption, i) => [
    { caption, tag: GALLERY_TAGS[i % GALLERY_TAGS.length], tone: i % 2 },
    { caption: `${caption} (dokumentasi 2)`, tag: GALLERY_TAGS[(i + 1) % GALLERY_TAGS.length], tone: (i + 1) % 2 },
  ]);
  const shown = photos.filter((p) => tag === "Semua" || p.tag === tag);
  return (
    <section data-kw-section="gallery" className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-5">
        {["Semua", ...GALLERY_TAGS].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setTag(g)}
            className={`shrink-0 kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${
              tag === g ? "kw-primary border-transparent" : "kw-border kw-surface"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
      <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
        {shown.map((p) => (
          <figure
            key={p.caption}
            className={`kw-card overflow-hidden relative flex flex-col justify-between ${p.tone ? "kw-grad-soft" : "kw-grad"} ${dm(d, "h-44", "h-32")}`}
          >
            <div className="flex items-start justify-between p-2.5">
              <span className="kw-surface kw-text kw-btn px-2 py-0.5 text-[10px] font-bold">{p.tag}</span>
              <ImageIcon className="w-4 h-4 opacity-50" />
            </div>
            <figcaption className={`text-xs font-semibold p-3 leading-snug ${p.tone ? "kw-text" : ""}`}>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function ContactInfoSection({ base, d, alt, onWa }: { base: ShellBase; d: boolean; alt: boolean; onWa: (who?: string) => void }) {
  const { preset, ctx } = base;
  const admins = base.multiAdmin ? preset.admins : [`Admin ${ctx.nama}`];
  const card = alt ? "kw-bg" : "kw-surface";
  return (
    <section data-kw-section="location" className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
      <SectionTitle d={d} eyebrow="Lokasi & Kontak" title="Alamat, Jam Layanan & Admin" />
      <div className={dm(d, "grid grid-cols-2 gap-8 items-start", "space-y-4")}>
        <MiniMap d={d} />
        <div className="space-y-4">
          <div className={`${card} kw-card border kw-border p-4 space-y-2.5 text-sm`}>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" /> {ctx.nama}, {ctx.kota}
            </p>
            <p className="flex items-start gap-2">
              <Clock className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" /> {preset.hours}
            </p>
            <p className="flex items-start gap-2 tabular-nums">
              <Phone className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" /> {base.wa}
            </p>
          </div>
          <div className="space-y-2">
            {admins.map((admin) => (
              <button
                key={admin}
                type="button"
                onClick={() => onWa(admin)}
                className={`w-full ${card} kw-card border kw-border flex items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="kw-primary rounded-full w-8 h-8 shrink-0 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-semibold truncate">{admin}</span>
                </span>
                <ArrowRight className="w-4 h-4 kw-primary-text shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactFormSection({ d, alt, onNotify }: { d: boolean; alt: boolean; onNotify: (message: string) => void }) {
  const [sent, setSent] = useState(false);
  return (
    <section data-kw-section="form" className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
      <form
        className={`${alt ? "kw-bg" : "kw-surface"} kw-card border kw-border p-5 space-y-3 ${dm(d, "max-w-xl mx-auto", "")}`}
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          onNotify("Simulasi: pesan terkirim. Di website asli, pesan masuk ke email/WhatsApp admin.");
        }}
      >
        <p className="kw-head font-bold text-lg">Kirim Pesan Singkat</p>
        {sent ? (
          <div className="kw-soft kw-card p-4 text-sm">
            <p className="font-semibold kw-primary-text">Terima kasih, pesan Anda sudah kami terima.</p>
            <p className="kw-muted text-[13px] mt-1">Admin akan membalas pada jam operasional.</p>
            <button type="button" onClick={() => setSent(false)} className="kw-primary-text text-xs font-semibold mt-2 cursor-pointer">
              Kirim pesan lain
            </button>
          </div>
        ) : (
          <>
            {[
              ["Nama Lengkap", "Nama Anda"],
              ["Nomor WhatsApp", "08xx-xxxx-xxxx"],
            ].map(([label, ph]) => (
              <label key={label} className="block">
                <span className="block text-xs font-semibold mb-1">{label}</span>
                <input placeholder={ph} className="kw-input kw-btn w-full h-10 px-3 text-sm outline-none" />
              </label>
            ))}
            <label className="block">
              <span className="block text-xs font-semibold mb-1">Pesan</span>
              <textarea
                rows={3}
                placeholder="Tuliskan kebutuhan Anda…"
                className="kw-input kw-btn w-full px-3 py-2 text-sm outline-none resize-none"
              />
            </label>
            <button type="submit" className="kw-primary kw-btn w-full h-11 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
              <Send className="w-4 h-4" /> Kirim Pesan
            </button>
          </>
        )}
      </form>
    </section>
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
    ["Harga", item.price],
    ["Lokasi", ctx.kota],
    ["Jam Layanan", preset.hours],
  ];
  return (
    <div>
      <div className={`kw-grad-soft relative flex items-center justify-center rounded-t-[inherit] ${dm(d, "h-40", "h-28")}`}>
        <Icon className="w-12 h-12 kw-primary-text opacity-70" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail"
          className="absolute top-3 right-3 kw-surface kw-text rounded-full w-8 h-8 flex items-center justify-center shadow cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5">
        <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(item.category)}</p>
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
