"use client";

import React, { useId, useRef } from "react";
import { ArrowDown, ArrowUp, Check, ImagePlus } from "lucide-react";
import {
  CUSTOM_PRESET_ID,
  archetypes,
  fillText,
  getPreset,
  headingFonts,
  heroLayouts,
  type SectionId,
} from "@/data/webConceptPresets";
import { archetypeUsesHero, moduleLabel } from "@/data/webConceptShells";
import { activeTokens } from "@/lib/web-concept/previewTokens";
import { previewContext } from "../shells/previewKit";
import { ConceptNotesField, ReferencesField } from "../ConceptExtras";
import { AddonsList, AppModulesList, WebsiteModulesList } from "../ConfiguratorPanel";
import { CustomColorField, SectorNotice, SectorPicker, StylePicker } from "../PresetPickers";
import type { ConceptStudio } from "../useConceptStudio";

// ── Kerangka laci bawah (non-blocking: tanpa latar gelap) ───────────────────

export function ToolSheet({
  title,
  onClose,
  heightClass,
  tabs,
  children,
  sheetKey,
}: {
  title: React.ReactNode;
  onClose: () => void;
  /** Tinggi relatif terhadap layar editor, mis. "h-[38%]". */
  heightClass: string;
  tabs?: React.ReactNode;
  children: React.ReactNode;
  sheetKey: string;
}) {
  return (
    <section
      data-kw-sheet={sheetKey}
      aria-label={typeof title === "string" ? title : undefined}
      className={`${heightClass} shrink-0 min-h-0 flex flex-col bg-white border-t border-[#E2EAE6] rounded-t-[20px] shadow-[0_-10px_30px_rgba(15,76,58,0.10)] kw-sheet-up z-30`}
    >
      <div className="shrink-0 pt-1.5">
        <span aria-hidden="true" className="block mx-auto w-9 h-1 rounded-full bg-[#D5E2DC]" />
        <div className="flex items-center justify-between gap-2 px-4 pt-1.5 pb-1">
          <p className="font-display text-[15px] font-bold text-[#1D1D1F] truncate">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3.5 rounded-full bg-[#0F4C3A] text-white text-xs font-semibold inline-flex items-center gap-1 apple-press cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" /> Selesai
          </button>
        </div>
        {tabs}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain soft-scroll px-4 pt-2 pb-[calc(14px+env(safe-area-inset-bottom))] md:pb-24">
        {children}
      </div>
    </section>
  );
}

const GROUP = "text-[10px] font-bold uppercase tracking-[0.08em] text-[#52645E] mb-2";
const INPUT =
  "w-full min-h-[44px] rounded-xl bg-white border border-[#E2EAE6] px-3.5 text-[16px] text-[#1D1D1F] placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15";

// ── Lapisan 1: Bidang Usaha (+ tipe website) ────────────────────────────────

export function SectorPanel({ studio }: { studio: ConceptStudio }) {
  const { state, panelProps } = studio;
  return (
    <div className="space-y-4">
      {panelProps.sectorNotice && <SectorNotice {...panelProps.sectorNotice} />}
      <SectorPicker state={state} onPresetChange={panelProps.onPresetChange} />
      {state.presetId === CUSTOM_PRESET_ID && (
        <label className="block">
          <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">Nama bidang usaha Anda</span>
          <input
            value={state.customField}
            onChange={(e) => panelProps.onFieldChange("customField", e.target.value)}
            placeholder="mis. Jasa Laundry Kiloan"
            maxLength={60}
            className={INPUT}
          />
        </label>
      )}
      <div>
        <p className={GROUP}>Tipe Website</p>
        <div data-kw-archetype-grid className="grid grid-cols-2 gap-2.5">
          {archetypes.map((a) => {
            const active = a.id === state.archetypeId;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                data-kw-archetype={a.id}
                onClick={() => panelProps.onArchetypeChange(a.id)}
                className={`min-h-[44px] min-w-0 text-left rounded-2xl border px-3 py-2 transition-all apple-press cursor-pointer ${
                  active ? "bg-[#0F4C3A] text-white border-[#0F4C3A]" : "bg-white text-[#1D1D1F] border-[#E2EAE6]"
                }`}
              >
                <span className="block text-[12px] font-semibold leading-snug">{a.short}</span>
                {a.badge && (
                  <span className={`block text-[10px] leading-snug mt-0.5 ${active ? "text-white/80" : "text-[#0F4C3A]"}`}>{a.badge}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Lapisan 2: Gaya Tampilan (+ warna kustom) ───────────────────────────────

export function StylePanel({ studio }: { studio: ConceptStudio }) {
  const { state, panelProps } = studio;
  return (
    <div className="space-y-3">
      <StylePicker state={state} onStyleChange={panelProps.onStyleChange} />
      <CustomColorField state={state} onChange={panelProps.onCustomColorChange} />
    </div>
  );
}

// ── Font ────────────────────────────────────────────────────────────────────

const FONT_FAMILY: Record<string, string> = {
  modern: "var(--font-display)",
  netral: "var(--font-sans)",
  klasik: "Georgia, 'Times New Roman', serif",
};

export function FontPanel({ studio }: { studio: ConceptStudio }) {
  const { state, onHeadingFontChange } = studio;
  const styleFont = activeTokens(state).fontHeading;
  const options = [
    { id: null, label: "Ikuti Gaya", hint: styleFont, family: styleFont === "Inter" ? FONT_FAMILY.netral : `'${styleFont}', var(--font-display)` },
    ...headingFonts.map((f) => ({ id: f.id, label: f.label, hint: f.hint, family: FONT_FAMILY[f.id] })),
  ];
  return (
    <div className="space-y-2">
      <p className={GROUP}>Gaya Huruf Judul</p>
      <div className="grid grid-cols-2 gap-1.5">
        {options.map((o) => {
          const active = state.headingFont === o.id;
          return (
            <button
              key={o.id ?? "gaya"}
              type="button"
              aria-pressed={active}
              onClick={() => onHeadingFontChange(o.id)}
              className={`text-left rounded-xl border px-3 py-2.5 transition-all apple-press cursor-pointer ${
                active ? "border-[#0F4C3A] ring-1 ring-[#0F4C3A]/25 bg-[#0F4C3A]/[0.04]" : "border-[#E2EAE6] bg-white"
              }`}
            >
              <span className="block text-[26px] leading-none font-bold text-[#1D1D1F]" style={{ fontFamily: o.family }}>
                Aa
              </span>
              <span className="block text-xs font-semibold text-[#1D1D1F] mt-1.5">{o.label}</span>
              <span className="block text-[10.5px] text-[#52645E]">{o.hint}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-[#52645E] leading-relaxed">Teks isi tetap memakai huruf yang nyaman dibaca di semua perangkat.</p>
    </div>
  );
}

// ── Section & fitur ─────────────────────────────────────────────────────────

export function SectionPanel({ studio }: { studio: ConceptStudio }) {
  const props = { ...studio.panelProps, step: 3 as const, onStepChange: () => {} };
  return (
    <div className="space-y-6">
      {studio.state.archetypeId === "webapp" ? <AppModulesList {...props} /> : <WebsiteModulesList {...props} />}
      <AddonsList {...props} />
    </div>
  );
}

// ── Info bisnis ─────────────────────────────────────────────────────────────

export function InfoPanel({ studio }: { studio: ConceptStudio }) {
  const { state, panelProps, logoUrl } = studio;
  const preset = getPreset(state.presetId);
  const fileRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <p className={GROUP}>Identitas</p>
        <label className="block">
          <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">Nama bisnis / instansi</span>
          <input
            value={state.businessName}
            onChange={(e) => panelProps.onFieldChange("businessName", e.target.value)}
            placeholder={preset.sampleName}
            maxLength={60}
            className={INPUT}
          />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">Tagline singkat</span>
          <input
            value={state.tagline}
            onChange={(e) => panelProps.onFieldChange("tagline", e.target.value)}
            placeholder={preset.sampleTagline}
            maxLength={70}
            className={INPUT}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block min-w-0">
            <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">Kota / wilayah</span>
            <input
              value={state.city}
              onChange={(e) => panelProps.onFieldChange("city", e.target.value)}
              placeholder={preset.sampleCity}
              maxLength={40}
              className={INPUT}
            />
          </label>
          <label className="block min-w-0">
            <span className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">Nomor WA contoh</span>
            <input
              value={state.waNumber}
              onChange={(e) => panelProps.onFieldChange("waNumber", e.target.value.replace(/[^\d+\-\s]/g, ""))}
              placeholder="0812-3456-7890"
              inputMode="tel"
              maxLength={18}
              className={`${INPUT} tabular-nums`}
            />
          </label>
        </div>
      </div>

      <div>
        <p className={GROUP}>Logo (Opsional)</p>
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="Pratinjau logo" className="w-full h-full object-contain" />
            ) : (
              <ImagePlus className="w-5 h-5 text-slate-400" />
            )}
          </span>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[40px] px-3.5 rounded-full bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold apple-press cursor-pointer"
          >
            {logoUrl ? "Ganti Logo" : "Pilih Logo"}
          </button>
          {logoUrl && (
            <button
              type="button"
              onClick={() => {
                panelProps.onLogoChange(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="min-h-[40px] px-2 text-xs font-semibold text-[#52645E] cursor-pointer"
            >
              Hapus
            </button>
          )}
          <input
            id={`${uid}-logo`}
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => panelProps.onLogoChange(e.target.files?.[0] ?? null)}
          />
        </div>
        <p className="text-[11px] text-[#52645E] leading-relaxed mt-1.5">Logo hanya tampil di perangkat Anda, tidak diunggah ke server.</p>
      </div>

      <ReferencesField references={state.references} onChange={panelProps.onReferencesChange} />
      <ConceptNotesField value={state.conceptNotes} onChange={panelProps.onNotesChange} />
    </div>
  );
}

// ── Alat kontekstual untuk seksi terpilih ───────────────────────────────────

export function LayoutPanel({ studio, selected }: { studio: ConceptStudio; selected: SectionId | null }) {
  const { state, panelProps } = studio;
  const heroAvailable = archetypeUsesHero(state.archetypeId);
  return (
    <div className="space-y-4">
      {heroAvailable && (
        <div>
          <p className={GROUP}>Gaya Hero {selected !== "hero" && <span className="normal-case font-medium tracking-normal">· bagian paling atas</span>}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {heroLayouts.map((h) => {
              const active = h.id === state.heroLayout;
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-pressed={active}
                  title={h.label}
                  onClick={() => panelProps.onHeroChange(h.id)}
                  className={`rounded-xl border p-2 transition-all apple-press cursor-pointer ${
                    active ? "border-[#0F4C3A] ring-1 ring-[#0F4C3A]/25 bg-[#0F4C3A]/[0.04]" : "border-[#E2EAE6] bg-white"
                  }`}
                >
                  <HeroThumb layout={h.id} active={active} />
                  <span className="block text-[11px] font-semibold text-[#1D1D1F] mt-1.5">{h.short}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div>
        <p className={GROUP}>Tipe Website · mengatur tata letak seluruh halaman</p>
        <div className="space-y-1.5">
          {archetypes.map((a) => {
            const active = a.id === state.archetypeId;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                onClick={() => panelProps.onArchetypeChange(a.id)}
                className={`w-full text-left rounded-xl border px-3 py-2 transition-all apple-press cursor-pointer flex items-center justify-between gap-2 ${
                  active ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.05]" : "border-[#E2EAE6] bg-white"
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold text-[#1D1D1F]">{a.name}</span>
                  <span className="block text-[10.5px] text-[#52645E] truncate">{a.badge ?? a.pages}</span>
                </span>
                {active && <Check className="w-4 h-4 text-[#0F4C3A] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function HeroThumb({ layout, active }: { layout: string; active: boolean }) {
  const bar = active ? "bg-[#0F4C3A]" : "bg-[#9FB3AA]";
  const soft = active ? "bg-[#0F4C3A]/25" : "bg-[#D5E2DC]";
  return (
    <span aria-hidden="true" className="block h-11 rounded-md bg-[#F1F5F3] p-1.5">
      {layout === "split" && (
        <span className="flex h-full gap-1">
          <span className="flex-1 flex flex-col justify-center gap-1">
            <span className={`h-1.5 w-4/5 rounded ${bar}`} />
            <span className={`h-1 w-3/5 rounded ${soft}`} />
          </span>
          <span className={`w-2/5 rounded ${soft}`} />
        </span>
      )}
      {layout === "centered" && (
        <span className="flex h-full flex-col items-center justify-center gap-1">
          <span className={`h-1.5 w-3/5 rounded ${bar}`} />
          <span className={`h-1 w-2/5 rounded ${soft}`} />
          <span className={`h-1.5 w-1/4 rounded-full ${bar}`} />
        </span>
      )}
      {layout === "photo" && (
        <span className={`flex h-full flex-col justify-end gap-1 rounded p-1 ${soft}`}>
          <span className={`h-1.5 w-3/5 rounded ${bar}`} />
          <span className={`h-1.5 w-1/4 rounded-full ${bar}`} />
        </span>
      )}
      {layout === "bento" && (
        <span className="grid h-full grid-cols-3 grid-rows-2 gap-0.5">
          <span className={`col-span-2 row-span-2 rounded ${soft}`} />
          <span className={`rounded ${bar}`} />
          <span className={`rounded ${soft}`} />
        </span>
      )}
    </span>
  );
}

/** Edit Teks ringkas: judul, subjudul, label tombol + identitas. Font 16px agar HP tidak memperbesar layar. */
export function TextPanel({ studio }: { studio: ConceptStudio }) {
  const { state, onFieldChange } = studio;
  const preset = getPreset(state.presetId);
  const ctx = previewContext(state);
  const heroAvailable = archetypeUsesHero(state.archetypeId);
  const fields = [
    ...(heroAvailable
      ? ([
          { field: "heroTitle", label: "Judul", placeholder: fillText(preset.heroTitle, ctx), max: 90 },
          { field: "heroSubtitle", label: "Subjudul", placeholder: fillText(preset.heroSubtitle, ctx), max: 160 },
          { field: "ctaLabel", label: "Label Tombol Utama", placeholder: "mis. Pesan Sekarang", max: 30 },
        ] as const)
      : []),
    { field: "businessName", label: "Nama Bisnis", placeholder: preset.sampleName, max: 60 },
    { field: "tagline", label: "Tagline", placeholder: preset.sampleTagline, max: 70 },
  ] as const;
  return (
    <div className="space-y-2.5">
      {!heroAvailable && (
        <p className="rounded-xl bg-[#F8FAF9] border border-[#E2EAE6] px-3 py-2 text-[11px] text-[#52645E] leading-relaxed">
          Tipe ini memakai banner tetap, jadi yang bisa diubah adalah nama & tagline bisnis.
        </p>
      )}
      {fields.map((f) => (
        <label key={f.field} className="block">
          <span className="flex items-center justify-between text-xs font-semibold text-[#1D1D1F] mb-1">
            {f.label}
            {state[f.field] && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onFieldChange(f.field, "");
                }}
                className="text-[11px] font-semibold text-[#52645E] cursor-pointer"
              >
                Pakai contoh
              </button>
            )}
          </span>
          <input
            data-kw-text-field={f.field}
            value={state[f.field]}
            onChange={(e) => onFieldChange(f.field, e.target.value)}
            placeholder={f.placeholder}
            maxLength={f.max}
            enterKeyHint="done"
            className={INPUT}
          />
        </label>
      ))}
    </div>
  );
}

/** Urutan: naik/turun + daftar urutan seksi yang tampil. */
export function OrderPanel({
  studio,
  selected,
  sectionIds,
  onSelect,
}: {
  studio: ConceptStudio;
  selected: SectionId | null;
  sectionIds: SectionId[];
  onSelect: (id: SectionId) => void;
}) {
  const { state, panelProps } = studio;
  const index = selected ? sectionIds.indexOf(selected) : -1;
  return (
    <div className="space-y-3">
      {selected && (
        <div className="flex items-center gap-2">
          <p className="flex-1 min-w-0 text-xs text-[#52645E]">
            <span className="font-semibold text-[#1D1D1F]">{moduleLabel(state, selected)}</span>
            <span className="tabular-nums"> · posisi {index + 1} dari {sectionIds.length}</span>
          </p>
          <button
            type="button"
            aria-label="Naikkan seksi"
            disabled={index <= 0}
            onClick={() => panelProps.onMoveSection(selected, -1)}
            className="w-11 h-11 rounded-full bg-[#0F4C3A] text-white inline-flex items-center justify-center disabled:opacity-30 apple-press cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Turunkan seksi"
            disabled={index < 0 || index >= sectionIds.length - 1}
            onClick={() => panelProps.onMoveSection(selected, 1)}
            className="w-11 h-11 rounded-full bg-[#0F4C3A] text-white inline-flex items-center justify-center disabled:opacity-30 apple-press cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      )}
      <ol className="space-y-1">
        {sectionIds.map((id, i) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              className={`w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-left text-xs border transition-colors cursor-pointer ${
                id === selected ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.06] font-semibold text-[#0F4C3A]" : "border-[#E2EAE6] bg-white text-[#1D1D1F]"
              }`}
            >
              <span className="w-5 text-center tabular-nums text-[#52645E]">{i + 1}</span>
              <span className="truncate">{moduleLabel(state, id)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
