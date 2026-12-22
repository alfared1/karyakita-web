"use client";

// Seksi khusus bidang usaha. Dipakai Landing Page, Company Profile, dan Portal; seksi umum
// (statistik, keunggulan, testimoni, FAQ) diteruskan ke StandardSection.

import React, { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  Clock,
  Eye,
  Lock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  RefreshCw,
  Ruler,
  Send,
  Target,
  Truck,
} from "lucide-react";
import type { ConceptItem, FormKind, SectionId } from "@/data/webConceptPresets";
import { dm } from "../shared";
import { RangeField, rupiah } from "./HeroWidgets";
import {
  CatalogBlock,
  ItemVisual,
  MiniMap,
  PrimaryButton,
  SampleTag,
  SectionTitle,
  StandardSection,
  sectionPad,
  type SectionTitles,
  type ShellBase,
} from "./previewKit";
import { Photo, Portrait } from "./previewScenes";

export interface SectorActions {
  onWa: (who?: string) => void;
  onNotify: (message: string) => void;
  /** Buka detail produk (bila shell memilikinya). */
  onItem?: (item: ConceptItem) => void;
  /** Pilih program lalu buka formulir; tanpa ini tombol membuka WhatsApp. */
  onChoose?: (index: number) => void;
  chosen?: number;
}

interface BlockProps {
  id: SectionId;
  base: ShellBase;
  d: boolean;
  alt: boolean;
  act: SectorActions;
}

export function SectorBlock({
  titles,
  formKind,
  fullCatalog = false,
  hideTitle = false,
  ...props
}: BlockProps & {
  titles?: SectionTitles;
  /** Bentuk formulir bila bidang tidak menentukannya. */
  formKind?: FormKind;
  /** Katalog lengkap dengan pencarian & kategori (halaman Katalog). */
  fullCatalog?: boolean;
  hideTitle?: boolean;
}) {
  const { id, base, d, alt, act } = props;
  const { preset, t } = base;
  const [eyebrow, title] = preset.titles[id] ?? titles?.[id] ?? ["", ""];
  const heading = !hideTitle && title ? <SectionTitle d={d} eyebrow={eyebrow} title={t(title)} /> : null;
  const wrap = (children: React.ReactNode) => (
    <section data-kw-section={id} className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
      {heading}
      {children}
    </section>
  );

  switch (id) {
    case "topbar":
      return <Topbar {...props} />;
    case "trust":
      return wrap(<TrustBody {...props} />);
    case "categories":
      return wrap(<CategoriesBody {...props} />);
    case "catalog":
      return wrap(
        fullCatalog ? (
          <CatalogBlock base={base} d={d} alt={alt} onAsk={() => act.onWa()} onItemClick={act.onItem} />
        ) : (
          <CatalogBody {...props} />
        )
      );
    case "advantages":
      if (preset.problems) return wrap(<ProblemSolution {...props} />);
      if (preset.catalogView === "produk") return wrap(<Guarantee {...props} />);
      break;
    case "syllabus":
      return wrap(<SyllabusBody {...props} />);
    case "team":
      return wrap(<TeamBody {...props} />);
    case "records":
      return wrap(<RecordsBody {...props} />);
    case "simulation":
      return wrap(<LoanSimulation {...props} />);
    case "articles":
      return wrap(<ArticlesBody {...props} />);
    case "form":
      return wrap(<FormBody {...props} kind={preset.formKind ?? formKind ?? "pesan"} />);
    case "location":
      if (preset.branches) return wrap(<BranchesBody {...props} />);
      if (preset.catalogView === "menu") return wrap(<ReservationBody {...props} />);
      break;
    case "floatwa":
      return <Closing {...props} />;
  }
  return <StandardSection id={id} base={base} d={d} alt={alt} onWa={act.onWa} titles={titles} catalogItemClick={act.onItem} />;
}

const cardTone = (alt: boolean) => (alt ? "kw-bg" : "kw-surface");

// ── Bar atas & bukti kepercayaan ─────────────────────────────────────────────

function Topbar({ base, d, act }: BlockProps) {
  const { preset, ctx, wa } = base;
  const bar = preset.topbar;
  if (!bar) return null;
  if (bar.kind === "promo") {
    return (
      <div data-kw-section="topbar" className={`kw-primary text-center font-semibold ${dm(d, "px-12 py-2.5 text-[13px]", "px-4 py-2 text-xs")}`}>
        {bar.text}
      </div>
    );
  }
  return (
    <div data-kw-section="topbar" className={`kw-invert flex flex-wrap items-center gap-x-6 gap-y-1 text-xs ${dm(d, "px-12 py-2.5", "px-4 py-2")}`}>
      <span className="inline-flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 shrink-0" /> {bar.text} {ctx.kota}
      </span>
      {d && (
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 shrink-0" /> {preset.hours}
        </span>
      )}
      <button type="button" onClick={() => act.onWa()} className={`inline-flex items-center gap-1.5 font-semibold tabular-nums cursor-pointer ${dm(d, "ml-auto", "")}`}>
        <Phone className="w-3.5 h-3.5 shrink-0" /> {wa}
      </button>
    </div>
  );
}

function TrustBody({ base, d, alt }: BlockProps) {
  const trust = base.preset.trust;
  if (!trust) return null;
  if (trust.kind === "logo") {
    return (
      <div className={`flex flex-wrap items-center ${dm(d, "gap-x-12 gap-y-4", "gap-x-7 gap-y-3")}`}>
        {trust.names.map((name, i) => (
          <span key={name} className={`kw-muted font-bold ${dm(d, "text-xl", "text-base")} ${["tracking-tight", "tracking-wide", "italic", "", "tracking-widest"][i % 5]}`}>
            {name}
          </span>
        ))}
        <SampleTag>Contoh nama klien</SampleTag>
      </div>
    );
  }
  return (
    <ul className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
      {trust.items.map(([name, desc]) => (
        <li key={name} className={`${cardTone(alt)} kw-card border kw-border ${dm(d, "p-5", "p-3.5")}`}>
          <BadgeCheck className="w-5 h-5 kw-accent-text" />
          <p className="font-semibold text-sm mt-3 leading-snug">{name}</p>
          <p className="kw-muted text-xs leading-relaxed mt-1">{desc}</p>
        </li>
      ))}
    </ul>
  );
}

function CategoriesBody({ base, d, act }: BlockProps) {
  return (
    <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
      {(base.preset.categories ?? []).map((c) => (
        <button
          key={c.name}
          type="button"
          onClick={() => act.onNotify(`Di website asli, tombol ini menampilkan semua produk ${c.name}.`)}
          className="text-left cursor-pointer"
        >
          <Photo scene={c.scene} label={c.name} className={`kw-card ${dm(d, "h-36", "h-28")}`} />
          <span className="flex items-center justify-between gap-2 text-sm font-semibold mt-2">
            {c.name} <ArrowRight className="w-4 h-4 kw-primary-text" />
          </span>
        </button>
      ))}
    </div>
  );
}

// ── Katalog per bidang ───────────────────────────────────────────────────────

function SpecIcon({ spec }: { spec: string }) {
  const Icon = /^L[TB]/.test(spec) ? Ruler : /mandi/.test(spec) ? Bath : /kamar/.test(spec) ? BedDouble : Clock;
  return <Icon className="w-4 h-4 kw-primary-text shrink-0" />;
}

function CatalogBody(props: BlockProps) {
  const { base, d, alt, act } = props;
  const { preset, t, Icon } = base;
  const items = preset.items;
  const card = `${cardTone(alt)} kw-card border kw-border`;
  const choose = (i: number) => (act.onChoose ? act.onChoose(i) : act.onWa());

  switch (preset.catalogView) {
    case "bento":
      return (
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {items.map((it, i) => {
            const wide = i % 4 === 0 || i % 4 === 3;
            return (
              <article key={it.name} className={`${i === 0 ? "kw-grad-soft kw-card border kw-border" : card} flex flex-col ${dm(d, `p-7 min-h-[210px] ${wide ? "col-span-2" : ""}`, "p-5")}`}>
                <p className={`kw-head font-bold ${dm(d, "text-xl", "text-lg")}`}>{t(it.name)}</p>
                <p className="kw-muted text-[13px] leading-relaxed mt-2 max-w-[46ch]">{t(it.desc ?? "")}</p>
                <p className="flex flex-wrap items-center gap-2 text-xs font-semibold mt-auto pt-5">
                  <span className="kw-accent-soft kw-btn px-2.5 py-1">{t(it.label)}</span>
                  <span className="kw-muted">{it.price}</span>
                </p>
              </article>
            );
          })}
        </div>
      );

    case "pilar":
      return (
        <div className={dm(d, "grid grid-cols-[1fr_1.15fr] gap-12", "space-y-7")}>
          <ol className="space-y-5">
            {(preset.pillars ?? []).map(([name, desc]) => (
              <li key={name} className="border-t kw-border pt-4">
                <p className="kw-head font-bold text-lg">{name}</p>
                <p className="kw-muted text-[13px] leading-relaxed mt-1">{t(desc)}</p>
              </li>
            ))}
          </ol>
          <div className={`${card} self-start`}>
            {items.map((it, i) => (
              <button
                key={it.name}
                type="button"
                onClick={() => (act.onItem ? act.onItem(it) : act.onWa())}
                className={`w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer ${i ? "border-t kw-border" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug">{t(it.name)}</span>
                  <span className="block kw-accent-text text-xs font-semibold mt-0.5">{t(it.label)}</span>
                </span>
                <span className="kw-primary-text text-[13px] font-bold tabular-nums text-right shrink-0">{it.price}</span>
              </button>
            ))}
          </div>
        </div>
      );

    case "menu":
      return (
        <div className={dm(d, "grid grid-cols-[1fr_1.1fr] gap-12 items-start", "space-y-7")}>
          <div className="grid grid-cols-2 gap-3">
            {items.slice(0, 3).map((it, i) => (
              <figure key={it.name} className={i === 0 ? "col-span-2" : ""}>
                <Photo scene={it.scene ?? preset.heroScene} label={t(it.name)} className={`kw-card ${i === 0 ? "aspect-[4/3]" : "aspect-square"}`} />
                <figcaption className="text-xs font-semibold mt-2">{t(it.name)}</figcaption>
              </figure>
            ))}
          </div>
          <div>
            {items.map((it) => (
              <div key={it.name} className="border-b kw-border py-3.5 first:pt-0">
                <div className="flex items-baseline gap-3">
                  <p className={`kw-head font-bold ${dm(d, "text-lg", "text-base")}`}>{t(it.name)}</p>
                  <span className="flex-1 border-b border-dotted kw-border" aria-hidden="true" />
                  <p className="text-sm font-semibold tabular-nums whitespace-nowrap">{it.price}</p>
                </div>
                {it.desc && <p className="kw-muted text-[13px] mt-1">{t(it.desc)}</p>}
              </div>
            ))}
            <div className="mt-6">
              <PrimaryButton d={d} onClick={() => act.onWa()}>
                <MessageCircle className="w-4 h-4" /> Pesan lewat WhatsApp
              </PrimaryButton>
            </div>
          </div>
        </div>
      );

    case "produk":
      return <ProductGrid {...props} />;

    case "listing":
      return (
        <div className={`grid gap-4 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {items.map((it) => (
            <article key={it.name} className={`${card} overflow-hidden flex flex-col`}>
              <ItemVisual item={it} Icon={Icon} className={dm(d, "h-48", "h-44")}>
                <span className="absolute top-3 left-3 kw-solid kw-btn px-2.5 py-1 text-[11px] font-semibold">{t(it.label)}</span>
              </ItemVisual>
              <div className="p-5 flex-1 flex flex-col">
                <p className="kw-muted text-xs">{t(it.category)}</p>
                <p className="kw-head font-bold text-xl mt-0.5">{t(it.name)}</p>
                <p className="kw-primary-text font-bold tabular-nums mt-1">{it.price}</p>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-2 mt-4 pt-4 border-t kw-border text-[13px] tabular-nums">
                  {(it.specs ?? []).map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <SpecIcon spec={s} /> {s}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => (act.onItem ? act.onItem(it) : act.onWa())}
                  className="kw-outline kw-btn h-10 text-[13px] font-semibold mt-5 cursor-pointer"
                >
                  Lihat Detail
                </button>
              </div>
            </article>
          ))}
        </div>
      );

    case "kelas":
      return (
        <div className={`grid gap-4 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {items.map((it, i) => (
            <article key={it.name} className={`${card} kw-topline p-5 flex flex-col`}>
              <p className="kw-accent-text text-xs font-semibold">
                {t(it.category)}, {t(it.label)}
              </p>
              <p className="kw-head font-bold text-lg leading-snug mt-1.5">{t(it.name)}</p>
              <p className="kw-muted text-[13px] leading-relaxed mt-1.5">{t(it.desc ?? "")}</p>
              <p className="text-[13px] font-medium mt-3">{(it.specs ?? []).join(", ")}</p>
              {it.pct !== undefined && <Meter pct={it.pct} label={`Kursi terisi ${it.pct}%`} />}
              <div className="flex items-center justify-between gap-3 mt-auto pt-5">
                <span className="kw-primary-text font-bold tabular-nums">{it.price}</span>
                <button type="button" onClick={() => choose(i)} className="kw-primary kw-btn h-9 px-4 text-xs font-semibold cursor-pointer">
                  Daftar
                </button>
              </div>
            </article>
          ))}
        </div>
      );

    case "praktik":
      return (
        <div className={`grid ${dm(d, "grid-cols-2 gap-x-12", "grid-cols-1")}`}>
          {items.map((it) => (
            <button key={it.name} type="button" onClick={() => act.onWa()} className="border-t kw-border py-6 text-left cursor-pointer">
              <span className={`kw-head block font-bold leading-snug ${dm(d, "text-xl", "text-lg")}`}>{t(it.name)}</span>
              <span className="kw-muted block text-sm leading-relaxed mt-2">{t(it.desc ?? "")}</span>
              <span className="kw-primary-text inline-flex items-center gap-1.5 text-[13px] font-semibold mt-3">
                {it.price} <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      );

    case "unit":
      return (
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {items.map((it) => (
            <article key={it.name} className={`${card} overflow-hidden flex flex-col`}>
              <ItemVisual item={it} Icon={Icon} className={dm(d, "h-44", "h-40")} />
              <div className="p-5 flex-1 flex flex-col">
                <p className="kw-head font-bold text-xl">{t(it.name)}</p>
                <p className="kw-accent-text text-xs font-semibold mt-1">{t(it.label)}</p>
                <ul className="mt-3 space-y-1.5 text-[13px]">
                  {(it.specs ?? []).map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <Check className="w-4 h-4 kw-primary-text shrink-0" /> {s}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-3 mt-auto pt-5">
                  <span className="font-bold tabular-nums text-sm">{it.price}</span>
                  <button type="button" onClick={() => act.onWa()} className="kw-primary kw-btn h-9 px-4 text-xs font-semibold cursor-pointer">
                    Booking
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      );

    case "program":
      return (
        <div className={`grid gap-4 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {items.map((it, i) => (
            <article key={it.name} className={`${card} overflow-hidden flex flex-col`}>
              <ItemVisual item={it} Icon={Icon} className={dm(d, "h-40", "h-36")} />
              <div className="p-5 flex-1 flex flex-col">
                <p className="kw-accent-text text-xs font-semibold">{t(it.category)}</p>
                <p className="kw-head font-bold text-lg leading-snug mt-1">{t(it.name)}</p>
                {it.pct !== undefined && <Meter pct={it.pct} label={`Terkumpul ${it.pct}%`} aside={it.price} />}
                <button type="button" onClick={() => choose(i)} className="kw-primary kw-btn h-10 text-[13px] font-semibold mt-5 cursor-pointer">
                  Dukung Program
                </button>
              </div>
            </article>
          ))}
        </div>
      );

    default:
      return (
        <div className={`grid gap-3 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
          {items.map((it) => (
            <article key={it.name} className={`${card} flex flex-col ${dm(d, "p-6", "p-4")}`}>
              <div className="flex items-start justify-between gap-4">
                <p className="kw-head font-bold text-lg leading-snug">{t(it.name)}</p>
                <span className="kw-accent-soft kw-btn px-2.5 py-1 text-[11px] font-semibold shrink-0">{t(it.label)}</span>
              </div>
              <p className="kw-muted text-[13px] leading-relaxed mt-2">{t(it.desc ?? "")}</p>
              <div className="flex items-center justify-between gap-3 mt-auto pt-4">
                <span className="text-sm font-semibold tabular-nums">{it.price}</span>
                <button type="button" onClick={() => act.onWa()} className="kw-primary-text text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer">
                  Tanya <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      );
  }
}

function Meter({ pct, label, aside }: { pct: number; label: string; aside?: string }) {
  return (
    <div className="mt-4">
      <div className="h-2 rounded-full overflow-hidden kw-bar" aria-hidden="true">
        <div className="h-full rounded-full kw-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="flex justify-between gap-3 text-xs mt-1.5 tabular-nums">
        <span className="font-semibold">{label}</span>
        {aside && <span className="kw-muted">{aside}</span>}
      </p>
    </div>
  );
}

function ProductGrid({ base, d, alt, act }: BlockProps) {
  const { preset, t, Icon } = base;
  const [cart, setCart] = useState(0);
  return (
    <>
      <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
        {preset.items.map((it) => (
          <article key={it.name} className={`${cardTone(alt)} kw-card border kw-border overflow-hidden flex flex-col`}>
            <button type="button" onClick={() => (act.onItem ? act.onItem(it) : act.onWa())} className="text-left cursor-pointer" aria-label={`Lihat ${t(it.name)}`}>
              <ItemVisual item={it} Icon={Icon} className={`w-full ${dm(d, "h-48", "h-36")}`}>
                {it.off && <span className="absolute top-2 left-2 kw-primary kw-btn px-2 py-0.5 text-xs font-bold tabular-nums">{it.off}</span>}
              </ItemVisual>
            </button>
            <div className={`flex-1 flex flex-col ${dm(d, "p-4", "p-3")}`}>
              <p className="text-[13px] font-semibold leading-snug">{t(it.name)}</p>
              <p className="mt-1.5 tabular-nums">
                <span className="kw-primary-text font-bold">{it.price}</span>{" "}
                {it.was && <s className="kw-muted text-xs whitespace-nowrap">{it.was}</s>}
              </p>
              <div className="flex gap-1.5 mt-auto pt-3">
                <button
                  type="button"
                  onClick={() => act.onWa()}
                  className="kw-primary kw-btn flex-1 h-9 px-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Pesan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCart((c) => c + 1);
                    act.onNotify(`${t(it.name)} masuk keranjang (simulasi).`);
                  }}
                  aria-label={`Tambah ${t(it.name)} ke keranjang`}
                  className="kw-outline kw-btn w-9 h-9 shrink-0 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {cart > 0 && <p className="kw-muted text-[13px] mt-4 tabular-nums">{cart} barang di keranjang. Pesanan dikirim sekaligus lewat WhatsApp.</p>}
    </>
  );
}

// ── Keunggulan ───────────────────────────────────────────────────────────────

function ProblemSolution({ base, d, alt }: BlockProps) {
  const { preset, t } = base;
  return (
    <div className={`grid gap-3 ${dm(d, "grid-cols-[0.8fr_1.2fr]", "grid-cols-1")}`}>
      <div className={`${cardTone(alt)} kw-card border kw-border ${dm(d, "p-7", "p-5")}`}>
        <p className="kw-head font-bold text-lg">Yang sering terjadi</p>
        <ul className="mt-4 space-y-3">
          {(preset.problems ?? []).map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-sm leading-snug">
              <CircleX className="w-4 h-4 shrink-0 mt-0.5 kw-accent-text" /> {p}
            </li>
          ))}
        </ul>
      </div>
      <div className={`kw-grad kw-card ${dm(d, "p-7", "p-5")}`}>
        <p className="kw-head font-bold text-lg">Cara kami mengerjakannya</p>
        <ul className="mt-4 space-y-3">
          {preset.advantages.map(([title, desc]) => (
            <li key={title} className="flex items-start gap-2.5 text-sm leading-snug">
              <CircleCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <span className="font-bold">{title}.</span> {t(desc)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const GUARANTEE_ICONS = [Truck, RefreshCw, PackageCheck];

function Guarantee({ base, d }: BlockProps) {
  return (
    <ul className={`grid ${dm(d, "grid-cols-3 gap-8", "grid-cols-1 gap-5")}`}>
      {base.preset.advantages.map(([title, desc], i) => {
        const GuaranteeIcon = GUARANTEE_ICONS[i % GUARANTEE_ICONS.length];
        return (
          <li key={title} className="flex items-start gap-3.5">
            <GuaranteeIcon className="w-6 h-6 kw-primary-text shrink-0" />
            <span>
              <span className="block font-semibold text-sm">{title}</span>
              <span className="block kw-muted text-[13px] leading-relaxed mt-0.5">{base.t(desc)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Profil lengkap dengan visi & misi (halaman Tentang / Profil). */
export function AboutVision({ base, d, alt, org }: { base: ShellBase; d: boolean; alt: boolean; org: boolean }) {
  const { preset, ctx, t } = base;
  const card = `${cardTone(alt)} kw-card border kw-border p-5`;
  const missions = org
    ? ["Program berkualitas dan terukur", "Pengelolaan yang transparan", "Pelayanan ramah untuk semua"]
    : ["Mutu konsisten di setiap pesanan", "Pelayanan cepat dan ramah", "Harga transparan sejak awal"];
  return (
    <section data-kw-section="about" className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
      <div className={dm(d, "grid grid-cols-[1.2fr_1fr] gap-10 items-start", "space-y-5")}>
        <div>
          <SectionTitle d={d} eyebrow="Profil" title={`Mengenal ${ctx.nama}`} />
          <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px]", "text-[13px]")}`}>{t(preset.about)}</p>
          <div className={`grid gap-3 mt-6 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
            <div className={card}>
              <p className="flex items-center gap-2 font-semibold text-sm">
                <Eye className="w-4 h-4 kw-primary-text" /> Visi
              </p>
              <p className="kw-muted text-[13px] leading-relaxed mt-1.5">
                {org
                  ? `Menjadi lembaga yang amanah dan bermanfaat bagi masyarakat ${ctx.kota}.`
                  : `Menjadi pilihan utama untuk ${ctx.bidang} di ${ctx.kota} dan sekitarnya.`}
              </p>
            </div>
            <div className={card}>
              <p className="flex items-center gap-2 font-semibold text-sm">
                <Target className="w-4 h-4 kw-primary-text" /> Misi
              </p>
              <ul className="kw-muted text-[13px] leading-relaxed mt-1.5 list-disc pl-4">
                {missions.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Photo scene={preset.gallery[0].scene} label={preset.gallery[0].caption} className={`kw-card ${dm(d, "h-96", "h-52")}`} />
      </div>
    </section>
  );
}

// ── Silabus, tim, rekam jejak, artikel ───────────────────────────────────────

function SyllabusBody({ base, d, alt }: BlockProps) {
  const [open, setOpen] = useState(0);
  return (
    <div className={dm(d, "max-w-3xl", "")}>
      {(base.preset.syllabus ?? []).map((unit, i) => {
        const isOpen = open === i;
        return (
          <div key={unit.title} className={`${cardTone(alt)} kw-card border kw-border overflow-hidden mb-2`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold cursor-pointer"
            >
              {unit.title}
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
              <ul className="px-5 pb-5 space-y-2">
                {unit.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-[13px]">
                    <Check className="w-4 h-4 kw-primary-text shrink-0" /> {p}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TeamBody({ base, d }: BlockProps) {
  return (
    <>
      <ul className={`grid ${dm(d, "grid-cols-3 gap-5", "grid-cols-1 gap-4")}`}>
        {(base.preset.team ?? []).map((m, i) => (
          <li key={m.name} className={dm(d, "", "flex items-center gap-4")}>
            <Portrait index={i} hair={m.portrait} className={`kw-card shrink-0 ${dm(d, "aspect-[4/3]", "w-24 h-24")}`} />
            <div className={dm(d, "mt-3", "")}>
              <p className="kw-head font-bold leading-snug">{m.name}</p>
              <p className="kw-primary-text text-[13px] font-semibold mt-0.5">{m.role}</p>
              <p className="kw-muted text-[13px] mt-0.5">{m.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5">
        <SampleTag>Contoh profil, diganti data tim Anda</SampleTag>
      </p>
    </>
  );
}

function RecordsBody({ base, d, alt }: BlockProps) {
  const { records = [], allocation } = base.preset;
  return (
    <>
      <div className={dm(d, allocation ? "grid grid-cols-2 gap-12" : "", "space-y-7")}>
        <ul className={allocation ? "" : `grid ${dm(d, "grid-cols-3 gap-8", "grid-cols-1 gap-5")}`}>
          {records.map((r) => (
            <li key={r.title} className={`border-t kw-border ${allocation ? "py-4" : "pt-4"}`}>
              <p className={`kw-head kw-primary-text font-bold tabular-nums ${dm(d, "text-2xl", "text-xl")}`}>{r.value}</p>
              <p className="font-semibold text-sm mt-1">{r.title}</p>
              <p className="kw-muted text-[13px] leading-relaxed mt-0.5">{r.desc}</p>
            </li>
          ))}
        </ul>
        {allocation && (
          <div className={`${cardTone(alt)} kw-card border kw-border self-start ${dm(d, "p-6", "p-4")}`}>
            <p className="font-semibold text-sm">Porsi penyaluran</p>
            {allocation.map(([name, pct]) => (
              <Meter key={name} pct={pct} label={name} aside={`${pct}%`} />
            ))}
          </div>
        )}
      </div>
      <p className="mt-5">
        <SampleTag>Contoh data, diganti catatan asli Anda</SampleTag>
      </p>
    </>
  );
}

function ArticlesBody({ base, d, act }: BlockProps) {
  return (
    <div className={`grid ${dm(d, "grid-cols-3 gap-5", "grid-cols-1 gap-5")}`}>
      {(base.preset.articles ?? []).map((a) => (
        <button
          key={a.title}
          type="button"
          onClick={() => act.onNotify("Di website asli, tombol ini membuka artikel lengkap.")}
          className={`text-left cursor-pointer ${dm(d, "self-start", "flex gap-4 items-start")}`}
        >
          <Photo scene={a.scene} label={a.title} className={`kw-card shrink-0 ${dm(d, "h-40", "w-28 h-24")}`} />
          <span className={`block ${dm(d, "mt-3", "")}`}>
            <span className="kw-muted block text-xs">
              {a.tag}, {a.meta}
            </span>
            <span className={`kw-head block font-bold leading-snug mt-1 ${dm(d, "text-lg", "text-base")}`}>{a.title}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

// ── Simulasi KPR ─────────────────────────────────────────────────────────────

function LoanSimulation({ d, alt, act }: BlockProps) {
  const [price, setPrice] = useState(985);
  const [down, setDown] = useState(20);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(9);
  const loan = price * 1_000_000 * (1 - down / 100);
  const monthly = rate / 100 / 12;
  const installment = (loan * monthly) / (1 - (1 + monthly) ** (-years * 12));
  return (
    <div className={dm(d, "grid grid-cols-[1.2fr_1fr] gap-6 items-stretch", "space-y-4")}>
      <div className={`${cardTone(alt)} kw-card border kw-border space-y-5 ${dm(d, "p-7", "p-5")}`}>
        <RangeField label="Harga unit" value={price} display={rupiah(price * 1_000_000)} min={400} max={2000} step={5} onChange={setPrice} />
        <RangeField label="Uang muka" value={down} display={`${down}%`} min={10} max={50} step={5} onChange={setDown} />
        <RangeField label="Tenor" value={years} display={`${years} tahun`} min={5} max={25} step={1} onChange={setYears} />
        <RangeField label="Bunga per tahun" value={rate} display={`${rate.toLocaleString("id-ID")}%`} min={4} max={14} step={0.5} onChange={setRate} />
      </div>
      <div className={`kw-grad kw-card flex flex-col ${dm(d, "p-7", "p-5")}`}>
        <p className="text-sm">Perkiraan angsuran per bulan</p>
        <p className={`kw-head font-bold tabular-nums mt-1 ${dm(d, "text-[34px]", "text-2xl")}`}>{rupiah(installment)}</p>
        <p className="text-[13px] leading-relaxed mt-3">
          Pokok pinjaman {rupiah(loan)}. Angka ini simulasi; bunga dan persetujuan mengikuti ketentuan bank.
        </p>
        <button type="button" onClick={() => act.onWa("konsultan KPR")} className="kw-solid kw-btn h-11 px-5 text-[13px] font-semibold mt-auto self-start cursor-pointer">
          Konsultasi KPR
        </button>
      </div>
    </div>
  );
}

// ── Formulir ─────────────────────────────────────────────────────────────────

const FIELD = "kw-input kw-btn w-full h-11 px-3 text-sm outline-none";
const DONATION_CHIPS = ["Rp50.000", "Rp100.000", "Rp250.000", "Rp500.000"];

const FORM_COPY: Record<FormKind, { title: string; message: string; placeholder: string; submit: string; sent: string; aside: string; asideText: string }> = {
  pesan: {
    title: "Kirim pesan singkat",
    message: "Pesan",
    placeholder: "Tuliskan kebutuhan Anda",
    submit: "Kirim Pesan",
    sent: "Pesan Anda sudah kami terima.",
    aside: "Butuh jawaban cepat?",
    asideText: "Admin membalas pesan WhatsApp pada jam layanan.",
  },
  penawaran: {
    title: "Formulir permintaan penawaran (RFQ)",
    message: "Daftar kebutuhan",
    placeholder: "Contoh: besi beton 10 mm 200 batang, semen 100 sak",
    submit: "Minta Penawaran",
    sent: "Permintaan penawaran sudah tercatat.",
    aside: "Langsung bicara dengan tim penjualan",
    asideText: "Kirim daftar material atau gambar kerja lewat WhatsApp, penawaran tertulis menyusul.",
  },
  daftar: {
    title: "Formulir pendaftaran",
    message: "Catatan",
    placeholder: "Tujuan belajar atau pertanyaan Anda",
    submit: "Kirim Pendaftaran",
    sent: "Pendaftaran Anda sudah tercatat.",
    aside: "Bingung memilih program?",
    asideText: "Ceritakan kebutuhan Anda, admin membantu mencocokkan program dan jadwalnya.",
  },
  rahasia: {
    title: "Formulir konsultasi",
    message: "Gambaran perkara",
    placeholder: "Ceritakan singkat tanpa menyebut nama pihak lain",
    submit: "Kirim Secara Rahasia",
    sent: "Permintaan konsultasi sudah kami terima.",
    aside: "Kerahasiaan terjaga",
    asideText: "Isi formulir hanya dibaca advokat penanggung jawab dan tidak dibagikan kepada pihak lain.",
  },
  donasi: {
    title: "Formulir donasi",
    message: "Doa atau pesan",
    placeholder: "Boleh dikosongkan",
    submit: "Konfirmasi Donasi",
    sent: "Konfirmasi donasi sudah tercatat.",
    aside: "Rekening donasi",
    asideText: "Nomor rekening resmi lembaga Anda tampil di sini.",
  },
};

function FormBody({ base, d, alt, act, kind }: BlockProps & { kind: FormKind }) {
  const { preset, t, wa } = base;
  const copy = FORM_COPY[kind];
  const [name, setName] = useState("");
  const [local, setLocal] = useState(0);
  const [amount, setAmount] = useState(DONATION_CHIPS[1]);
  const [done, setDone] = useState(false);
  const chosen = act.chosen ?? local;
  const card = `${cardTone(alt)} kw-card border kw-border ${dm(d, "p-6", "p-5")}`;

  return (
    <div className={dm(d, "grid grid-cols-[1.25fr_1fr] gap-6 items-start", "space-y-4")}>
      <form
        className={`${card} space-y-4`}
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
          act.onNotify("Simulasi: formulir terkirim. Di website asli, data masuk ke admin dan notifikasi WhatsApp.");
        }}
      >
        <p className="kw-head font-bold text-lg flex items-center gap-2">
          {kind === "rahasia" && <Lock className="w-4 h-4 kw-primary-text" />} {copy.title}
        </p>
        {done ? (
          <div className="kw-soft kw-card p-4">
            <p className="kw-primary-text font-semibold text-sm">
              Terima kasih{name.trim() ? `, ${name.trim()}` : ""}. {copy.sent}
            </p>
            <button type="button" onClick={() => setDone(false)} className="kw-primary-text text-xs font-semibold underline underline-offset-2 mt-2 cursor-pointer">
              Isi lagi
            </button>
          </div>
        ) : (
          <>
            <div className={`grid gap-4 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
              <label className="block">
                <span className="block text-xs font-semibold mb-1">{kind === "penawaran" ? "Nama & perusahaan" : "Nama lengkap"}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" className={FIELD} />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold mb-1">Nomor WhatsApp</span>
                <input placeholder="08xx-xxxx-xxxx" className={FIELD} />
              </label>
            </div>
            {kind !== "pesan" && (
              <label className="block">
                <span className="block text-xs font-semibold mb-1">
                  {{ penawaran: "Kelompok barang", daftar: "Pilihan program", rahasia: "Bidang perkara", donasi: "Program", pesan: "" }[kind]}
                </span>
                <select
                  value={chosen}
                  onChange={(e) => (act.onChoose ? act.onChoose(Number(e.target.value)) : setLocal(Number(e.target.value)))}
                  className={`${FIELD} cursor-pointer`}
                >
                  {preset.items.map((it, i) => (
                    <option key={it.name} value={i}>
                      {t(it.name)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {kind === "donasi" ? (
              <div>
                <span className="block text-xs font-semibold mb-1.5">Nominal</span>
                <div className={`grid gap-1.5 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
                  {DONATION_CHIPS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={amount === c}
                      onClick={() => setAmount(c)}
                      className={`kw-btn h-10 text-xs font-semibold border tabular-nums cursor-pointer ${amount === c ? "kw-primary border-transparent" : "kw-border"}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <label className="block">
                <span className="block text-xs font-semibold mb-1">{copy.message}</span>
                <textarea rows={3} placeholder={copy.placeholder} className="kw-input kw-btn w-full px-3 py-2.5 text-sm outline-none resize-none" />
              </label>
            )}
            <button type="submit" className="kw-primary kw-btn w-full h-11 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
              <Send className="w-4 h-4" /> {copy.submit}
            </button>
          </>
        )}
      </form>

      <div className="space-y-4">
        <div className={card}>
          <p className="kw-head font-bold">{copy.aside}</p>
          <p className="kw-muted text-[13px] leading-relaxed mt-1.5">{copy.asideText}</p>
          {kind === "donasi" && (
            <p className="mt-3 text-sm">
              <span className="block font-semibold tabular-nums">Bank Contoh 000-000-0000</span>
              <span className="block kw-muted text-[13px]">a.n. {base.ctx.nama}</span>
            </p>
          )}
          <p className="kw-muted text-[13px] flex items-start gap-2 mt-3">
            <Clock className="w-4 h-4 shrink-0 mt-0.5" /> {preset.hours}
          </p>
          <button
            type="button"
            onClick={() => act.onWa()}
            className="kw-outline kw-btn w-full h-11 mt-4 text-[13px] font-semibold tabular-nums inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp {wa}
          </button>
        </div>
        {kind === "donasi" && preset.schedule && (
          <div className={card}>
            <p className="kw-head font-bold">Jadwal rutin</p>
            <dl className="mt-2 text-[13px]">
              {preset.schedule.map(([time, what]) => (
                <div key={time} className="flex justify-between gap-4 py-2 border-t kw-border first:border-t-0">
                  <dt className="kw-muted">{time}</dt>
                  <dd className="font-semibold text-right">{what}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Lokasi ───────────────────────────────────────────────────────────────────

function ReservationBody({ base, d, alt, act }: BlockProps) {
  const { preset, ctx } = base;
  const [people, setPeople] = useState("4 orang");
  const [hour, setHour] = useState("12.00");
  return (
    <div className={dm(d, "grid grid-cols-2 gap-6 items-stretch", "space-y-4")}>
      <MiniMap d={d} className={dm(d, "h-full min-h-[300px]", "")} />
      <div className={`${cardTone(alt)} kw-card border kw-border ${dm(d, "p-7", "p-5")}`}>
        <p className="flex items-start gap-2 text-sm">
          <MapPin className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" /> {ctx.nama}, {ctx.kota}
        </p>
        <p className="flex items-start gap-2 text-sm mt-2">
          <Clock className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" /> {preset.hours}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-5">
          <label className="block">
            <span className="block text-xs font-semibold mb-1">Jumlah tamu</span>
            <select value={people} onChange={(e) => setPeople(e.target.value)} className={`${FIELD} cursor-pointer`}>
              {["2 orang", "4 orang", "6 orang", "10 orang"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-semibold mb-1">Jam datang</span>
            <select value={hour} onChange={(e) => setHour(e.target.value)} className={`${FIELD} cursor-pointer`}>
              {["10.00", "12.00", "16.00", "19.00"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </div>
        <PrimaryButton d={d} onClick={() => act.onWa("admin reservasi")} className="w-full mt-4">
          <MessageCircle className="w-4 h-4" /> Reservasi {people}, {hour}
        </PrimaryButton>
        {base.multiAdmin && (
          <div className="flex flex-wrap gap-2 mt-3">
            {preset.admins.map((a) => (
              <button key={a} type="button" onClick={() => act.onWa(a)} className="kw-primary-text text-xs font-semibold underline underline-offset-2 cursor-pointer">
                {a}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BranchesBody({ base, d, alt, act }: BlockProps) {
  const { preset, ctx } = base;
  return (
    <div className={dm(d, "grid grid-cols-[1fr_1.1fr] gap-6 items-stretch", "space-y-4")}>
      <MiniMap d={d} className={dm(d, "h-full min-h-[280px]", "")} />
      <ul className="space-y-3">
        {(preset.branches ?? []).map((b, i) => (
          <li key={b.name} className={`${cardTone(alt)} kw-card border kw-border flex items-center justify-between gap-4 ${dm(d, "p-5", "p-4")}`}>
            <div>
              <p className="kw-head font-bold">{b.name}</p>
              <p className="kw-muted text-[13px] mt-0.5">
                {b.address}, {ctx.kota}
              </p>
            </div>
            <button
              type="button"
              onClick={() => act.onWa(base.multiAdmin ? preset.admins[i % preset.admins.length] : b.name)}
              className="kw-outline kw-btn h-10 px-4 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Hubungi
            </button>
          </li>
        ))}
        <li className="kw-muted text-[13px] flex items-center gap-2 pt-1">
          <Clock className="w-4 h-4 shrink-0" /> {preset.hours}
        </li>
      </ul>
    </div>
  );
}

// ── Ajakan penutup ───────────────────────────────────────────────────────────

function Closing({ base, d, act }: BlockProps) {
  const { preset, ctx, t } = base;
  return (
    <section data-kw-section="floatwa" className={`kw-grad ${dm(d, "px-12 py-14 flex items-center justify-between gap-10", "px-5 py-10")}`}>
      <div>
        <h2 className={`kw-head font-bold ${dm(d, "text-[30px] leading-tight", "text-xl leading-snug")}`}>Mulai dari obrolan singkat</h2>
        <p className={`mt-2 ${dm(d, "text-[15px]", "text-[13px]")}`}>
          Tim {ctx.nama} membalas lewat WhatsApp. {preset.hours}.
        </p>
      </div>
      <button
        type="button"
        onClick={() => act.onWa()}
        className={`kw-solid kw-btn font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${dm(d, "px-6 h-12 text-sm", "px-5 h-11 text-[13px] mt-5")}`}
      >
        <MessageCircle className="w-4 h-4" /> {base.ctaLabel ?? t(preset.primaryCta)}
      </button>
    </section>
  );
}
