"use client";

import React, { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, ImagePlus, Palette, Search, X } from "lucide-react";
import {
  CUSTOM_PRESET_ID,
  PRESET_GROUPS,
  archetypes,
  conceptPresets,
  getPreset,
  getTheme,
  headingFonts,
  heroLayouts,
  visualThemes,
  type SectionId,
} from "@/data/webConceptPresets";
import { previewContext } from "../shells/previewKit";
import { fillText } from "@/data/webConceptPresets";
import { ConceptNotesField, ReferencesField } from "../ConceptExtras";
import { AddonsList, AppModulesList, WebsiteModulesList } from "../ConfiguratorPanel";
import { FALLBACK_ICON, PRESET_ICONS } from "../shared";
import type { ConceptStudio } from "../useConceptStudio";
import { sectionLabel } from "./SelectableSection";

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
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain soft-scroll px-4 pt-2 pb-[calc(14px+env(safe-area-inset-bottom))]">
        {children}
      </div>
    </section>
  );
}

const GROUP = "text-[10px] font-bold uppercase tracking-[0.08em] text-[#52645E] mb-2";
const INPUT =
  "w-full min-h-[44px] rounded-xl bg-white border border-[#E2EAE6] px-3.5 text-[16px] text-[#1D1D1F] placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15";

function Chip({ active, onClick, children, ariaLabel }: { active: boolean; onClick: () => void; children: React.ReactNode; ariaLabel?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-semibold border transition-all apple-press cursor-pointer whitespace-nowrap ${
        active ? "bg-[#0F4C3A] text-white border-[#0F4C3A]" : "bg-white text-[#1D1D1F] border-[#E2EAE6]"
      }`}
    >
      {children}
    </button>
  );
}

// ── Template: bidang usaha + tipe website ───────────────────────────────────

export function TemplatePanel({ studio }: { studio: ConceptStudio }) {
  const { state, panelProps } = studio;
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const matches = conceptPresets.filter(
    (p) => !q || `${p.label} ${p.keywords}`.toLowerCase().includes(q) || p.id === CUSTOM_PRESET_ID
  );
  return (
    <div className="space-y-4">
      <div>
        <p className={GROUP}>Tipe Website</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {archetypes.map((a) => (
            <Chip key={a.id} active={a.id === state.archetypeId} onClick={() => panelProps.onArchetypeChange(a.id)}>
              {a.name}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <p className={GROUP}>Bidang Usaha / Organisasi</p>
        <label className="flex items-center gap-2 min-h-[42px] rounded-xl bg-[#F8FAF9] border border-[#E2EAE6] px-3 mb-2.5">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari bidang, mis. klinik, sekolah…"
            aria-label="Cari bidang usaha"
            className="bg-transparent outline-none text-[16px] w-full min-w-0"
          />
          {search && (
            <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch("")} className="cursor-pointer">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </label>
        <div className="space-y-3">
          {PRESET_GROUPS.map((group) => {
            const items = matches.filter((p) => p.group === group.id);
            if (!items.length) return null;
            return (
              <div key={group.id}>
                <p className="text-[10px] font-semibold text-[#52645E] mb-1.5">{group.label}</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {items.map((p) => {
                    const Icon = PRESET_ICONS[p.icon] ?? FALLBACK_ICON;
                    const active = p.id === state.presetId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        title={p.label}
                        onClick={() => panelProps.onPresetChange(p.id)}
                        className={`flex flex-col items-center justify-center gap-1 text-center min-h-[72px] px-1.5 py-2 rounded-xl border transition-all apple-press cursor-pointer ${
                          active ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.06] ring-1 ring-[#0F4C3A]/25" : "border-[#E2EAE6] bg-white"
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            active ? "bg-[#0F4C3A] text-white" : "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[10.5px] font-semibold leading-tight text-[#1D1D1F] line-clamp-2">{p.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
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
    </div>
  );
}

// ── Warna ───────────────────────────────────────────────────────────────────

export function ColorPanel({ studio }: { studio: ConceptStudio }) {
  const { state, panelProps } = studio;
  const uid = useId();
  const activeTheme = getTheme(state.themeId);
  return (
    <div className="space-y-3">
      <p className={GROUP}>Tema & Palet Warna</p>
      <div className="grid grid-cols-2 gap-1.5">
        {visualThemes.map((th) => {
          const active = th.id === state.themeId && !state.customColor;
          return (
            <button
              key={th.id}
              type="button"
              aria-pressed={active}
              onClick={() => panelProps.onThemeChange(th.id)}
              className={`text-left rounded-xl border p-2 transition-all apple-press cursor-pointer ${
                active ? "border-[#0F4C3A] ring-1 ring-[#0F4C3A]/25 bg-white" : "border-[#E2EAE6] bg-white"
              }`}
            >
              <span className="flex h-6 rounded-md overflow-hidden border border-black/5" aria-hidden="true">
                <span className="w-1/2" style={{ background: th.bg }} />
                <span className="w-1/4" style={{ background: th.primary }} />
                <span className="w-1/4" style={{ background: th.accent }} />
              </span>
              <span className="block text-[11px] font-semibold text-[#1D1D1F] mt-1.5 leading-snug line-clamp-1">{th.name}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE6] px-3 py-2">
        <label htmlFor={`${uid}-color`} className="flex items-center gap-2 min-w-0 cursor-pointer">
          <Palette className="w-4 h-4 text-[#0F4C3A] shrink-0" />
          <span className="text-xs font-semibold text-[#1D1D1F]">Warna utama kustom</span>
        </label>
        <span className="flex items-center gap-2 shrink-0">
          {state.customColor && (
            <button
              type="button"
              onClick={() => panelProps.onCustomColorChange(null)}
              className="text-[11px] font-semibold text-[#52645E] cursor-pointer"
            >
              Pakai warna tema
            </button>
          )}
          <input
            id={`${uid}-color`}
            type="color"
            value={state.customColor ?? activeTheme.primary}
            onChange={(e) => panelProps.onCustomColorChange(e.target.value)}
            aria-label="Pilih warna utama kustom"
            className="w-10 h-10 rounded-lg border border-[#E2EAE6] bg-white p-0.5 cursor-pointer"
          />
        </span>
      </div>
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
  const themeFont = getTheme(state.themeId).font;
  const themeFontLabel = headingFonts.find((f) => f.id === themeFont)!.label;
  const options = [
    { id: null, label: `Ikuti Tema`, hint: `Saat ini: ${themeFontLabel}`, family: FONT_FAMILY[themeFont] },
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
              key={o.id ?? "tema"}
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

const HERO_ARCHETYPES = ["landing", "company", "portal"];

export function LayoutPanel({ studio, selected }: { studio: ConceptStudio; selected: SectionId | null }) {
  const { state, panelProps } = studio;
  const heroAvailable = HERO_ARCHETYPES.includes(state.archetypeId);
  return (
    <div className="space-y-4">
      {heroAvailable && (
        <div>
          <p className={GROUP}>Gaya Hero {selected !== "hero" && <span className="normal-case font-medium tracking-normal">· bagian paling atas</span>}</p>
          <div className="grid grid-cols-3 gap-1.5">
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
                  <span className="block text-[10.5px] text-[#52645E] truncate">{a.pages}</span>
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
  const heroAvailable = HERO_ARCHETYPES.includes(state.archetypeId);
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
            <span className="font-semibold text-[#1D1D1F]">{sectionLabel(state.archetypeId, selected)}</span>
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
              <span className="truncate">{sectionLabel(state.archetypeId, id)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
