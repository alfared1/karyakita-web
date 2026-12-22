"use client";

// Perangkat bersama untuk 5 shell pratinjau: konteks teks, tombol, hero, dan seksi standar.

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  ChevronDown,
  CircleCheck,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  CUSTOM_PRESET_ID,
  fillText,
  getPreset,
  type ConceptItem,
  type ConceptPreset,
  type ConceptTextContext,
  type HeroLayout,
  type SectionId,
} from "@/data/webConceptPresets";
import { STRUCTURAL_SECTION_IDS } from "@/data/webConceptShells";
import { activeSectionIds, type WebConceptState } from "@/lib/web-concept/recommendation";
import { FALLBACK_ICON, PRESET_ICONS, dm } from "../shared";
import { HeroWidget, type HeroAction } from "./HeroWidgets";
import { Photo } from "./previewScenes";

// ── Kontrak shell ────────────────────────────────────────────────────────────

export interface ShellProps {
  state: WebConceptState;
  desktop: boolean;
  logoUrl: string | null;
  onNotify: (message: string) => void;
  /** Gulir viewport pratinjau ke elemen [data-kw-section="id"]. */
  onScrollTo: (id: string) => void;
  onScrollTop: () => void;
  /** Path yang tampil di bilah alamat pratinjau, mis. "/katalog". */
  onPathChange: (path: string) => void;
}

export function previewContext(state: WebConceptState): ConceptTextContext {
  const preset = getPreset(state.presetId);
  const bidang =
    state.presetId === CUSTOM_PRESET_ID ? state.customField.trim() || "usaha Anda" : preset.short.toLowerCase();
  return {
    nama: state.businessName.trim() || preset.sampleName,
    kota: state.city.trim() || preset.sampleCity,
    bidang,
  };
}

export function formatWa(raw: string): string {
  return raw.replace(/\D/g, "").length >= 9 ? raw.trim() : "0812-3456-7890";
}

export interface ShellBase {
  preset: ConceptPreset;
  ctx: ConceptTextContext;
  t: (text: string) => string;
  Icon: LucideIcon;
  tagline: string;
  /** Judul & subjudul hero (teks kustom klien atau contoh bidang). */
  heroTitle: string;
  heroSubtitle: string;
  /** Label tombol utama hero kustom (null = label bawaan shell). */
  ctaLabel: string | null;
  wa: string;
  multiAdmin: boolean;
  /** Seluruh modul aktif (termasuk header, hero, formulir), sesuai urutan pengguna. */
  blocks: SectionId[];
  /** Seksi konten yang aktif (tanpa modul kerangka), sesuai urutan pengguna. */
  enabled: SectionId[];
  has: (id: SectionId) => boolean;
}

export function shellBase(state: WebConceptState): ShellBase {
  const preset = getPreset(state.presetId);
  const ctx = previewContext(state);
  const blocks = activeSectionIds(state);
  const enabled = blocks.filter((id) => !STRUCTURAL_SECTION_IDS.includes(id));
  return {
    preset,
    ctx,
    t: (text: string) => fillText(text, ctx),
    Icon: PRESET_ICONS[preset.icon] ?? FALLBACK_ICON,
    tagline: state.tagline.trim() || preset.sampleTagline,
    heroTitle: state.heroTitle.trim() || fillText(preset.heroTitle, ctx),
    heroSubtitle: state.heroSubtitle.trim() || fillText(preset.heroSubtitle, ctx),
    ctaLabel: state.ctaLabel.trim() || null,
    wa: formatWa(state.waNumber),
    multiAdmin: state.addons.includes("multiwa"),
    blocks,
    enabled,
    has: (id) => blocks.includes(id),
  };
}

/** Pesan simulasi untuk tombol WhatsApp di dalam prototype. */
export function waNotice(base: ShellBase, who = "admin"): string {
  return `Di website asli, tombol ini membuka WhatsApp ${who} di nomor ${base.wa}.`;
}

// ── Elemen dasar ─────────────────────────────────────────────────────────────

export function PreviewLogo({ url, name, size }: { url: string | null; name: string; size: number }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`Logo ${name}`}
        width={size}
        height={size}
        className="kw-btn object-contain bg-white shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="kw-primary kw-btn shrink-0 flex items-center justify-center font-bold"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase() || "K"}
    </span>
  );
}

export function PrimaryButton({
  d,
  onClick,
  children,
  className = "",
}: {
  d: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`kw-primary kw-btn font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${dm(
        d,
        "px-5 h-11 text-sm",
        "px-4 h-10 text-[13px]"
      )} ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  d,
  onClick,
  children,
  solid = false,
}: {
  d: boolean;
  onClick: () => void;
  children: React.ReactNode;
  /** Isian padat, dipakai di atas foto. */
  solid?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${solid ? "kw-solid" : "kw-outline"} kw-btn font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${dm(
        d,
        "px-5 h-11 text-sm",
        "px-4 h-10 text-[13px]"
      )}`}
    >
      {children}
    </button>
  );
}

export function SectionTitle({
  d,
  eyebrow,
  title,
  center = false,
}: {
  d: boolean;
  eyebrow: string;
  title: string;
  center?: boolean;
}) {
  return (
    <div className={`${dm(d, "mb-6", "mb-4")} ${center ? "text-center" : ""}`}>
      <p className="kw-eyebrow kw-accent-text text-[11px] font-bold uppercase tracking-[0.12em]">{eyebrow}</p>
      <h2 className={`kw-head font-bold mt-1 ${dm(d, "text-[28px] leading-tight", "text-xl leading-snug")}`}>{title}</h2>
    </div>
  );
}

export function sectionPad(d: boolean): string {
  return dm(d, "px-12 py-14", "px-5 py-9");
}

/** Judul halaman dalam (Tentang, Katalog, dst.) pada shell multi-halaman. */
export function PageBanner({ d, eyebrow, title, subtitle }: { d: boolean; eyebrow: string; title: string; subtitle: string }) {
  return (
    <section className={`kw-grad-soft border-b kw-border ${dm(d, "px-12 py-12", "px-5 py-8")}`}>
      <p className="kw-eyebrow kw-accent-text text-[11px] font-bold uppercase tracking-[0.12em]">{eyebrow}</p>
      <h1 className={`kw-head font-bold mt-1.5 ${dm(d, "text-[36px] leading-tight", "text-[24px] leading-snug")}`}>{title}</h1>
      <p className={`kw-muted leading-relaxed mt-2 ${dm(d, "text-[15px] max-w-2xl", "text-[13px]")}`}>{subtitle}</p>
    </section>
  );
}

// ── Hero (mengikuti Gaya Hero pilihan) ───────────────────────────────────────

export function ShellHero({
  base,
  d,
  layout,
  badge,
  primary,
  secondary,
  onAction,
  widget = true,
  sectionId = "hero",
}: {
  base: ShellBase;
  d: boolean;
  layout: HeroLayout;
  badge?: React.ReactNode;
  primary: { label: string; onClick: () => void };
  secondary: { label: string; onClick: () => void };
  /** Tombol di kartu interaktif hero (simulasi). */
  onAction?: HeroAction;
  /** Tampilkan kartu interaktif milik bidang usaha. */
  widget?: boolean;
  sectionId?: string;
}) {
  const { preset, t, Icon, tagline, heroTitle: titleText, heroSubtitle: subtitleText, ctaLabel } = base;
  const featured = preset.items[0];
  const photo = layout === "photo";
  const widgetId = widget ? preset.heroWidget : undefined;
  const widgetEl = (wide: boolean) =>
    widgetId && <HeroWidget id={widgetId} base={base} d={d} wide={wide} overPhoto={photo} onAction={onAction ?? (() => primary.onClick())} />;

  const heroBadge = photo ? (
    <p className="kw-eyebrow text-xs font-semibold">{tagline}</p>
  ) : (
    badge ?? (
      <span className="kw-accent-soft inline-flex items-center gap-1.5 px-3 py-1 kw-btn text-[11px] font-semibold">
        <Icon className="w-3.5 h-3.5 shrink-0" />
        {tagline}
      </span>
    )
  );
  const heroTitle = (
    <h1 className={`kw-head font-bold text-balance ${dm(d, "text-[44px] leading-[1.1]", "text-[26px] leading-[1.18]")}`}>{titleText}</h1>
  );
  const heroSub = (
    <p className={`leading-relaxed ${photo ? "" : "kw-muted"} ${dm(d, "text-base mt-4 max-w-[60ch]", "text-[13px] mt-3")} ${layout === "centered" ? "mx-auto" : ""}`}>
      {subtitleText}
    </p>
  );
  const heroCtas = (
    <div className={`flex flex-wrap gap-2.5 ${dm(d, "mt-7", "mt-5")} ${layout === "centered" ? "justify-center" : ""}`}>
      <PrimaryButton d={d} onClick={primary.onClick}>
        <MessageCircle className="w-4 h-4" />
        {ctaLabel ?? primary.label}
      </PrimaryButton>
      <SecondaryButton d={d} solid={photo} onClick={secondary.onClick}>
        {secondary.label}
      </SecondaryButton>
    </div>
  );
  const heroText = (
    <div>
      {heroBadge}
      <div className={dm(d, "mt-5", "mt-4")}>{heroTitle}</div>
      {heroSub}
      {heroCtas}
    </div>
  );

  if (photo) {
    const wide = widgetId === "cari";
    return (
      <section data-kw-section={sectionId}>
        <Photo scene={preset.heroScene} label={`Ilustrasi ${preset.short}`} className={`flex ${dm(d, "min-h-[560px]", "min-h-[420px]")}`}>
          <div className={`kw-scrim relative w-full flex flex-col justify-end ${dm(d, "kw-scrim-side px-12 py-14 gap-9", "px-5 py-8 gap-6")}`}>
            {widgetId && !wide ? (
              <div className={dm(d, "grid grid-cols-[1.15fr_0.85fr] gap-12 items-end", "space-y-6")}>
                {heroText}
                {widgetEl(false)}
              </div>
            ) : (
              <>
                <div className={dm(d, "max-w-[620px]", "")}>{heroText}</div>
                {widgetEl(true)}
              </>
            )}
          </div>
        </Photo>
      </section>
    );
  }

  if (layout === "centered") {
    return (
      <section data-kw-section={sectionId} className={`kw-hero text-center ${dm(d, "px-16 pt-16 pb-14", "px-5 py-10")}`}>
        <div className={dm(d, "max-w-3xl mx-auto", "")}>{heroText}</div>
        <div className={dm(d, "mt-12 max-w-4xl mx-auto", "mt-8")}>
          {widgetEl(true) ?? (
            <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
              {preset.items.slice(0, d ? 3 : 2).map((it) => (
                <div key={it.name} className="kw-surface kw-card border kw-border p-4 text-left">
                  <p className="kw-eyebrow kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(it.category)}</p>
                  <p className="font-semibold text-sm mt-1">{t(it.name)}</p>
                  <p className="kw-primary-text text-sm font-bold tabular-nums mt-1">{it.price}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (layout === "bento") {
    return (
      <section data-kw-section={sectionId} className={dm(d, "px-12 pt-10 pb-12", "px-4 pt-5 pb-8")}>
        <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
          <div className={`kw-surface kw-card border kw-border col-span-2 ${dm(d, "row-span-2 p-9", "p-5")}`}>{heroText}</div>
          {widgetId ? (
            <div className={`col-span-2 ${dm(d, "row-span-2", "")}`}>{widgetEl(false)}</div>
          ) : (
            <>
              {preset.stats.slice(0, 2).map(([value, label]) => (
                <div key={label} className="kw-grad kw-card p-5 flex flex-col justify-end min-h-[120px]">
                  <p className={`kw-head font-bold tabular-nums ${dm(d, "text-3xl", "text-xl")}`}>{value}</p>
                  <p className="text-xs mt-1">{label}</p>
                </div>
              ))}
              <Photo scene={preset.heroScene} className={`kw-card col-span-2 ${dm(d, "min-h-[180px]", "min-h-[130px]")}`} />
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section data-kw-section={sectionId} className={`kw-hero ${dm(d, "px-12 py-16", "px-5 py-9")}`}>
      <div className={dm(d, "grid grid-cols-2 gap-12 items-center", "space-y-6")}>
        {heroText}
        {widgetEl(false) ?? (
          <Photo scene={preset.heroScene} label={`Ilustrasi ${preset.short}`} className={`kw-card ${dm(d, "h-[380px]", "h-[230px]")}`}>
            <div
              className={`absolute kw-solid kw-card border kw-border ${dm(d, "left-6 bottom-6 max-w-[300px] p-5", "left-4 bottom-4 max-w-[230px] p-3.5")}`}
            >
              <p className="kw-eyebrow kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(featured.label)}</p>
              <p className={`font-semibold ${dm(d, "text-base mt-1", "text-[13px] mt-0.5")}`}>{t(featured.name)}</p>
              <p className={`kw-primary-text font-bold tabular-nums ${dm(d, "text-lg mt-1", "text-sm mt-0.5")}`}>{featured.price}</p>
            </div>
          </Photo>
        )}
      </div>
    </section>
  );
}

/** Gambar produk: ilustrasi bila tersedia, selain itu ikon bidang usaha. */
export function ItemVisual({
  item,
  Icon,
  className = "",
  children,
}: {
  item: ConceptItem;
  Icon: LucideIcon;
  className?: string;
  children?: React.ReactNode;
}) {
  if (item.scene) {
    return (
      <Photo scene={item.scene} label={item.name} className={className}>
        {children}
      </Photo>
    );
  }
  return (
    <div className={`kw-grad-soft relative flex items-center justify-center ${className}`}>
      <Icon className="kw-primary-text w-8 h-8" />
      {children}
    </div>
  );
}

/** Penanda isi contoh yang wajib diganti data asli klien. */
export function SampleTag({ children = "Contoh Tampilan" }: { children?: React.ReactNode }) {
  return <span className="kw-accent-soft kw-btn inline-block px-2 py-0.5 text-[10px] font-semibold">{children}</span>;
}

// ── Blok katalog (cari + kategori + grid) ────────────────────────────────────

export function CatalogBlock({
  base,
  d,
  alt,
  onAsk,
  onItemClick,
  columns,
}: {
  base: ShellBase;
  d: boolean;
  alt: boolean;
  onAsk: () => void;
  /** Bila diisi, kartu dapat diklik untuk membuka detail. */
  onItemClick?: (item: ConceptItem) => void;
  columns?: string;
}) {
  const { preset, t, Icon } = base;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const categories = ["Semua", ...Array.from(new Set(preset.items.map((i) => t(i.category))))];
  const active = categories.includes(category) ? category : "Semua";
  const items = preset.items.filter((i) => {
    const q = query.trim().toLowerCase();
    return (!q || t(i.name).toLowerCase().includes(q)) && (active === "Semua" || t(i.category) === active);
  });

  return (
    <div>
      <div className={`flex gap-2.5 ${dm(d, "items-center justify-between", "flex-col")}`}>
        <label className={`kw-input kw-btn flex items-center gap-2 px-3 h-10 ${dm(d, "w-72", "w-full")}`}>
          <Search className="w-4 h-4 kw-muted shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari di katalog…"
            aria-label="Cari di katalog prototype"
            className="bg-transparent outline-none text-sm w-full min-w-0"
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`shrink-0 kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${
                active === c ? "kw-primary border-transparent" : "kw-border kw-surface"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className={`grid gap-3 mt-5 ${columns ?? dm(d, "grid-cols-4", "grid-cols-2")}`}>
        {items.map((it) => (
          <article
            key={it.name}
            className={`kw-card border kw-border overflow-hidden flex flex-col ${alt ? "kw-bg" : "kw-surface"}`}
          >
            <button
              type="button"
              disabled={!onItemClick}
              onClick={() => onItemClick?.(it)}
              className={`text-left flex-1 flex flex-col ${onItemClick ? "cursor-pointer" : "cursor-default"}`}
              aria-label={onItemClick ? `Lihat detail ${t(it.name)}` : undefined}
            >
              <ItemVisual item={it} Icon={Icon} className={`w-full ${dm(d, "h-32", "h-24")}`}>
                <span className="absolute top-2 left-2 kw-primary kw-btn px-2 py-0.5 text-[10px] font-bold">{t(it.label)}</span>
              </ItemVisual>
              <div className={`flex-1 flex flex-col ${dm(d, "px-4 pt-4", "px-2.5 pt-2.5")}`}>
                <p className="kw-muted text-[10px] uppercase tracking-wider font-semibold">{t(it.category)}</p>
                <p className={`font-semibold leading-snug mt-0.5 ${dm(d, "text-sm", "text-xs")}`}>{t(it.name)}</p>
                <p className={`kw-primary-text font-bold tabular-nums mt-auto pt-2 ${dm(d, "text-sm", "text-xs")}`}>{it.price}</p>
              </div>
            </button>
            <div className={dm(d, "px-4 pb-4", "px-2.5 pb-2.5")}>
              <button
                type="button"
                onClick={onItemClick ? () => onItemClick(it) : onAsk}
                className={`w-full kw-soft kw-primary-text kw-btn font-semibold mt-2 cursor-pointer ${dm(d, "h-9 text-xs", "h-8 text-[11px]")}`}
              >
                {onItemClick ? "Lihat Detail" : "Tanya via WA"}
              </button>
            </div>
          </article>
        ))}
      </div>
      {items.length === 0 && (
        <p className="kw-muted text-sm text-center py-8">Tidak ada hasil untuk &ldquo;{query}&rdquo;. Coba kata kunci lain.</p>
      )}
    </div>
  );
}

// ── FAQ accordion ────────────────────────────────────────────────────────────

export function FaqList({ base, d, alt }: { base: ShellBase; d: boolean; alt: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={`space-y-2 ${dm(d, "max-w-3xl", "")}`}>
      {base.preset.faqs.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <div key={q} className={`kw-card border kw-border overflow-hidden ${alt ? "kw-bg" : "kw-surface"}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="w-full flex items-center justify-between gap-3 text-left px-4 py-3.5 cursor-pointer"
            >
              <span className={`font-semibold ${dm(d, "text-sm", "text-[13px]")}`}>{base.t(q)}</span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && <p className="kw-muted text-[13px] leading-relaxed px-4 pb-4">{base.t(a)}</p>}
          </div>
        );
      })}
    </div>
  );
}

// ── Seksi standar (dipakai ulang oleh shell) ─────────────────────────────────

const ADVANTAGE_ICONS = [ShieldCheck, Zap, Award];

export type SectionTitles = Partial<Record<SectionId, [string, string]>>;

export function StandardSection({
  id,
  base,
  d,
  alt,
  onWa,
  titles = {},
  catalogItemClick,
}: {
  id: SectionId;
  base: ShellBase;
  d: boolean;
  alt: boolean;
  onWa: (who?: string) => void;
  titles?: SectionTitles;
  catalogItemClick?: (item: ConceptItem) => void;
}) {
  const { preset, ctx, t, wa } = base;
  const pad = sectionPad(d);
  const bgAlt = alt ? "kw-surface" : "";
  const card = alt ? "kw-bg" : "kw-surface";
  const title = (fallbackEyebrow: string, fallbackTitle: string) => {
    const [eyebrow, text] = preset.titles[id] ?? titles[id] ?? [fallbackEyebrow, fallbackTitle];
    return <SectionTitle d={d} eyebrow={eyebrow} title={t(text)} />;
  };

  switch (id) {
    case "stats":
      return (
        <section data-kw-section={id} className={`${dm(d, "px-12 py-10", "px-5 py-7")} ${bgAlt}`}>
          <div className="grid gap-3 grid-cols-3">
            {preset.stats.map(([value, label]) => (
              <div key={label} className={`kw-card border kw-border text-center ${dm(d, "p-6", "p-2.5")} ${card}`}>
                <p className={`kw-head kw-primary-text font-bold tabular-nums ${dm(d, "text-3xl", "text-base")}`}>{value}</p>
                <p className={`kw-muted mt-1 ${dm(d, "text-sm", "text-[10px] leading-tight")}`}>{label}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case "about":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          <div className={dm(d, "grid grid-cols-2 gap-12 items-center", "")}>
            <Photo
              scene={preset.gallery[1]?.scene ?? preset.heroScene}
              label={preset.gallery[1]?.caption}
              className={`kw-card ${dm(d, "h-80", "h-44 mb-5")}`}
            />
            <div>
              {title("Tentang Kami", `Mengenal ${ctx.nama}`)}
              <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px]", "text-[13px]")}`}>{t(preset.about)}</p>
              <ul className="mt-4 space-y-2">
                {preset.advantages.map(([adv]) => (
                  <li key={adv} className="flex items-center gap-2 text-sm font-medium">
                    <CircleCheck className="w-4 h-4 kw-primary-text shrink-0" /> {adv}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      );

    case "catalog":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Pilihan Kami", t(preset.catalogTitle))}
          <CatalogBlock base={base} d={d} alt={alt} onAsk={() => onWa()} onItemClick={catalogItemClick} />
        </section>
      );

    case "advantages":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Kenapa Memilih Kami", `Keunggulan ${ctx.nama}`)}
          <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
            {preset.advantages.map(([advTitle, desc], i) => {
              const AdvIcon = ADVANTAGE_ICONS[i % ADVANTAGE_ICONS.length];
              return (
                <div key={advTitle} className={`kw-card border kw-border ${dm(d, "p-6", "p-4")} ${card}`}>
                  <span className="kw-soft kw-primary-text kw-btn w-10 h-10 flex items-center justify-center">
                    <AdvIcon className="w-5 h-5" />
                  </span>
                  <p className="font-semibold mt-3">{advTitle}</p>
                  <p className="kw-muted text-[13px] leading-relaxed mt-1">{t(desc)}</p>
                </div>
              );
            })}
          </div>
        </section>
      );

    case "steps":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Mudah & Cepat", `Cara Pesan dalam ${preset.steps.length} Langkah`)}
          <ol className={`grid gap-3 ${dm(d, preset.steps.length === 4 ? "grid-cols-4" : "grid-cols-3", "grid-cols-1")}`}>
            {preset.steps.map(([stepTitle, desc], i) => (
              <li key={stepTitle} className={`kw-card border kw-border flex gap-3 ${dm(d, "p-6 flex-col", "p-4")} ${card}`}>
                <span className="kw-primary kw-btn w-9 h-9 shrink-0 flex items-center justify-center font-bold text-sm tabular-nums">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{stepTitle}</p>
                  <p className="kw-muted text-[13px] leading-relaxed mt-1">{t(desc)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      );

    case "gallery":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Dokumentasi", "Galeri Kegiatan & Proyek")}
          <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
            {preset.gallery.map((g) => (
              <figure key={g.caption}>
                <Photo scene={g.scene} label={g.caption} className="kw-card aspect-[4/5]" />
                <figcaption className="text-xs font-semibold mt-2">{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      );

    case "pricing":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Pilihan Paket", "Daftar Paket & Kisaran Harga")}
          <TierCards base={base} d={d} alt={alt} onChoose={() => onWa()} />
        </section>
      );

    case "testimonials":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Kata Mereka", "Testimoni Pelanggan")}
          <div className={`grid gap-3 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
            {preset.testimonials.map(([name, role, quote]) => (
              <blockquote key={name} className={`kw-card border kw-border ${dm(d, "p-6", "p-4")} ${card}`}>
                <SampleTag />
                <p className={`leading-relaxed mt-3 ${dm(d, "text-[15px]", "text-[13px]")}`}>&ldquo;{t(quote)}&rdquo;</p>
                <footer className="mt-3 flex items-center gap-2.5">
                  <span className="kw-soft kw-primary-text w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                    {name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{name}</span>
                    <span className="block kw-muted text-xs">{role}</span>
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      );

    case "faq":
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Pertanyaan Umum", "Yang Sering Ditanyakan")}
          <FaqList base={base} d={d} alt={alt} />
        </section>
      );

    case "location": {
      const admins = base.multiAdmin || preset.id === "properti" ? preset.admins : [`Admin ${ctx.nama}`];
      return (
        <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
          {title("Kunjungi & Hubungi", "Lokasi & Jam Operasional")}
          <div className={dm(d, "grid grid-cols-2 gap-6", "space-y-4")}>
            <MiniMap d={d} />
            <div className="space-y-3">
              <p className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" />
                <span>
                  {ctx.nama}, {ctx.kota}
                </span>
              </p>
              <p className="flex items-start gap-2 text-sm">
                <Clock className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" />
                <span>{preset.hours}</span>
              </p>
              <div className="space-y-2 pt-1">
                {admins.map((admin) => (
                  <button
                    key={admin}
                    type="button"
                    onClick={() => onWa(admin)}
                    className={`w-full kw-card border kw-border flex items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer ${card}`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="kw-primary rounded-full w-8 h-8 shrink-0 flex items-center justify-center">
                        <MessageCircle className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate">{admin}</span>
                        <span className="block kw-muted text-xs tabular-nums">{wa}</span>
                      </span>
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

    default:
      return null;
  }
}

export function TierCards({
  base,
  d,
  alt,
  onChoose,
  cta = "Pilih Paket",
}: {
  base: ShellBase;
  d: boolean;
  alt: boolean;
  onChoose: () => void;
  cta?: string;
}) {
  return (
    <div className={`grid gap-3 ${dm(d, "grid-cols-3 items-stretch", "grid-cols-1")}`}>
      {base.preset.tiers.map((tierItem) => (
        <div
          key={tierItem.name}
          className={`kw-card border flex flex-col ${dm(d, "p-6", "p-4")} ${
            tierItem.highlight ? "kw-ring border-transparent" : "kw-border"
          } ${alt ? "kw-bg" : "kw-surface"}`}
        >
          {tierItem.highlight && (
            <span className="kw-accent-soft kw-btn self-start px-2.5 py-0.5 text-[10px] font-bold mb-2">Populer</span>
          )}
          <p className="font-semibold">{tierItem.name}</p>
          <p className={`kw-head kw-primary-text font-bold tabular-nums mt-1 ${dm(d, "text-2xl", "text-lg")}`}>{tierItem.price}</p>
          <ul className="mt-3 space-y-1.5 flex-1">
            {tierItem.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[13px]">
                <CircleCheck className="w-4 h-4 kw-primary-text shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onChoose}
            className={`kw-btn font-semibold h-10 text-[13px] mt-4 cursor-pointer ${tierItem.highlight ? "kw-primary" : "kw-outline"}`}
          >
            {cta}
          </button>
        </div>
      ))}
    </div>
  );
}

export function MiniMap({ d, className = "" }: { d: boolean; className?: string }) {
  return (
    <div className={`kw-map kw-card relative ${dm(d, "h-64", "h-36")} ${className}`}>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full kw-primary rounded-full p-2 shadow-lg">
        <MapPin className="w-5 h-5" />
      </span>
    </div>
  );
}

export function PreviewFooter<T extends string = string>({
  base,
  d,
  logoUrl,
  pages,
  onSelect,
}: {
  base: ShellBase;
  d: boolean;
  logoUrl: string | null;
  /** Tautan halaman di footer (shell multi-halaman), tetap bisa dipakai saat header dimatikan. */
  pages?: { id: T; label: string }[];
  onSelect?: (id: T) => void;
}) {
  return (
    <footer className={`kw-surface border-t kw-border mt-auto ${dm(d, "px-12 py-8", "px-5 py-6")}`}>
      {pages && pages.length > 1 && onSelect && (
        <nav aria-label="Tautan halaman footer" className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4 pb-4 border-b kw-border">
          {pages.map((p) => (
            <button key={p.id} type="button" onClick={() => onSelect(p.id)} className="kw-muted text-xs font-semibold cursor-pointer hover:underline">
              {p.label}
            </button>
          ))}
        </nav>
      )}
      <div className={dm(d, "flex items-center justify-between gap-6", "space-y-3")}>
        <div className="flex items-center gap-2.5 min-w-0">
          <PreviewLogo url={logoUrl} name={base.ctx.nama} size={28} />
          <div className="min-w-0">
            <p className="kw-head font-bold text-sm truncate">{base.ctx.nama}</p>
            <p className="kw-muted text-xs">{base.tagline}</p>
          </div>
        </div>
        <p className="kw-muted text-[11px]">
          © {new Date().getFullYear()} {base.ctx.nama} · Prototype konsep dari Studio Konsep Web KaryaKita
        </p>
      </div>
    </footer>
  );
}

/** Tab navigasi halaman (desktop) yang dipakai shell multi-halaman. */
export function PageTabs<T extends string>({
  pages,
  active,
  onSelect,
  variant = "underline",
}: {
  pages: { id: T; label: string }[];
  active: T;
  onSelect: (id: T) => void;
  variant?: "underline" | "pill";
}) {
  return (
    <nav className="flex items-center gap-1" aria-label="Halaman prototype">
      {pages.map((p) => {
        const isActive = p.id === active;
        return (
          <button
            key={p.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelect(p.id)}
            className={
              variant === "pill"
                ? `px-3.5 h-9 kw-btn text-[13px] font-semibold cursor-pointer ${isActive ? "kw-primary" : "kw-muted"}`
                : `relative px-3 h-16 text-[13px] font-semibold cursor-pointer ${isActive ? "kw-primary-text" : "kw-muted"}`
            }
          >
            {p.label}
            {variant === "underline" && isActive && (
              <span className="absolute left-3 right-3 bottom-0 h-[3px] rounded-t-full" style={{ background: "var(--pv-accent-ink)" }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}

// ── Dialog & laci di dalam bingkai pratinjau ─────────────────────────────────
// Konten pratinjau diskalakan (transform) dan digulir di dalam viewport, sehingga
// position: fixed tidak bisa dipakai. Posisi dihitung dari area yang sedang terlihat.

export interface FrameWindow {
  /** Jarak dari atas akar shell ke tepi atas area terlihat (satuan tata letak). */
  top: number;
  /** Tinggi area terlihat (satuan tata letak). */
  height: number;
}

export function measureFrameWindow(root: HTMLElement | null): FrameWindow {
  if (!root) return { top: 0, height: 600 };
  let scroller: HTMLElement | null = root.parentElement;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  const rootRect = root.getBoundingClientRect();
  const scale = root.offsetWidth ? rootRect.width / root.offsetWidth : 1;
  if (!scroller) return { top: 0, height: 600 };
  const scRect = scroller.getBoundingClientRect();
  return {
    top: Math.max(0, (scRect.top - rootRect.top) / scale),
    height: scroller.clientHeight / scale,
  };
}

export function FrameDialog({
  frame,
  onClose,
  label,
  children,
  placement = "center",
  d,
}: {
  frame: FrameWindow;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  placement?: "center" | "right" | "left";
  d: boolean;
}) {
  const panelStyle: React.CSSProperties =
    placement === "center"
      ? { top: frame.top + (d ? 48 : 24) }
      : { top: frame.top, height: frame.height };
  return (
    <div className="absolute inset-0 z-40" role="dialog" aria-modal="true" aria-label={label}>
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-black/35 cursor-default kw-fade"
      />
      <div
        style={panelStyle}
        className={
          placement === "center"
            ? `absolute left-1/2 -translate-x-1/2 kw-solid kw-card shadow-2xl kw-pop ${dm(d, "w-[520px]", "w-[calc(100%-32px)]")}`
            : `absolute ${placement === "right" ? "right-0 kw-slide-right" : "left-0 kw-slide-left"} kw-solid shadow-2xl flex flex-col ${dm(d, "w-[380px]", "w-[86%]")}`
        }
      >
        {children}
      </div>
    </div>
  );
}
