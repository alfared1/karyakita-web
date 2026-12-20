"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { formatRupiah } from "@/data/pricing";
import {
  CUSTOM_PRESET_ID,
  PRESET_GROUPS,
  archetypes,
  conceptAddons,
  conceptPresets,
  getSectionModule,
  getTheme,
  heroLayouts,
  visualThemes,
  type AddonId,
  type ArchetypeId,
  type HeroLayout,
  type SectionId,
  type ThemeId,
} from "@/data/webConceptPresets";
import {
  APP_SUMMARY_LABEL,
  LOCKED_SHELL_MODULES,
  SHELL_FIXED_SECTIONS,
  appModules,
  shellSectionLabel,
  type AppModuleId,
} from "@/data/webConceptShells";
import {
  conceptFieldLabel,
  conceptModuleList,
  type WebConceptState,
  type WebRecommendation,
} from "@/lib/web-concept/recommendation";
import { ConceptActions } from "./ConceptActions";
import { FALLBACK_ICON, PRESET_ICONS } from "./shared";

export type ConfigStep = 1 | 2 | 3 | 4;

export const CONFIG_STEPS: { id: ConfigStep; label: string; short: string }[] = [
  { id: 1, label: "1. Identitas & Bidang", short: "Identitas" },
  { id: 2, label: "2. Tipe & Tampilan", short: "Tampilan" },
  { id: 3, label: "3. Seksi & Fitur", short: "Seksi" },
  { id: 4, label: "4. Ringkasan & Estimasi", short: "Estimasi" },
];

type TextField = "businessName" | "tagline" | "city" | "waNumber" | "customField";

export interface ConfiguratorPanelProps {
  state: WebConceptState;
  rec: WebRecommendation;
  step: ConfigStep;
  onStepChange: (step: ConfigStep) => void;
  onPresetChange: (id: string) => void;
  onFieldChange: (field: TextField, value: string) => void;
  onArchetypeChange: (id: ArchetypeId) => void;
  onThemeChange: (id: ThemeId) => void;
  onCustomColorChange: (hex: string | null) => void;
  onHeroChange: (layout: HeroLayout) => void;
  onToggleSection: (id: SectionId) => void;
  onMoveSection: (id: SectionId, direction: -1 | 1) => void;
  onToggleAddon: (id: AddonId) => void;
  onToggleAppModule: (id: AppModuleId) => void;
  logoUrl: string | null;
  onLogoChange: (file: File | null) => void;
}

const inputClass =
  "w-full min-h-[44px] rounded-xl bg-white border border-slate-200 px-3.5 text-sm text-[#1D1D1F] placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15";

function Label({ htmlFor, children, hint }: { htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
      {children}
      {hint && <span className="font-normal text-[#5F6662]"> · {hint}</span>}
    </label>
  );
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">{children}</p>
  );
}

export function ConfiguratorPanel(props: ConfiguratorPanelProps) {
  const { state, rec, step, onStepChange } = props;

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5">
      {/* Langkah (iOS segmented) */}
      <div
        role="tablist"
        aria-label="Langkah konfigurasi"
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#0F4C3A]/[0.06] border border-[#0F4C3A]/10"
      >
        {CONFIG_STEPS.map((s) => {
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStepChange(s.id)}
              className={`min-h-[40px] rounded-xl px-1 text-[11px] font-semibold leading-tight transition-all apple-press cursor-pointer ${
                active ? "bg-white text-[#0F4C3A] shadow-sm" : "text-[#5F6662] hover:text-[#1D1D1F]"
              }`}
            >
              <span className="block tabular-nums">{s.id}</span>
              <span className="block">{s.short}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {step === 1 && <StepIdentity {...props} />}
        {step === 2 && <StepAppearance {...props} />}
        {step === 3 && <StepSections {...props} />}
        {step === 4 && <StepSummary state={state} rec={rec} />}
      </div>

      {/* Navigasi langkah */}
      <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => onStepChange((step - 1) as ConfigStep)}
          className="min-h-[40px] px-4 rounded-full text-xs font-semibold text-[#0F4C3A] inline-flex items-center gap-1.5 disabled:opacity-0 apple-press cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali
        </button>
        {step < 4 && (
          <button
            type="button"
            onClick={() => onStepChange((step + 1) as ConfigStep)}
            className="min-h-[40px] px-5 rounded-full btn-emerald-grad text-white text-xs font-semibold inline-flex items-center gap-1.5 apple-press cursor-pointer"
          >
            Lanjut: {CONFIG_STEPS[step].short}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Langkah 1 ────────────────────────────────────────────────────────────────

function StepIdentity({ state, onPresetChange, onFieldChange }: ConfiguratorPanelProps) {
  const [search, setSearch] = useState("");
  const uid = useId();
  const q = search.trim().toLowerCase();
  const matches = conceptPresets.filter(
    (p) => !q || `${p.label} ${p.keywords}`.toLowerCase().includes(q) || p.id === CUSTOM_PRESET_ID
  );
  const isCustom = state.presetId === CUSTOM_PRESET_ID;
  const selected = conceptPresets.find((p) => p.id === state.presetId)!;

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <GroupTitle>Bidang Usaha / Organisasi</GroupTitle>
        <label className="flex items-center gap-2 min-h-[42px] rounded-xl bg-white border border-slate-200 px-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari bidang, mis. klinik, sekolah, baja…"
            aria-label="Cari bidang usaha"
            className="bg-transparent outline-none text-sm w-full min-w-0"
          />
          {search && (
            <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch("")} className="cursor-pointer">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </label>

        <div className="space-y-3 max-h-[340px] overflow-y-auto soft-scroll pr-1 -mr-1">
          {PRESET_GROUPS.map((group) => {
            const items = matches.filter((p) => p.group === group.id);
            if (!items.length) return null;
            return (
              <div key={group.id} className="space-y-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6662]">{group.label}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {items.map((p) => {
                    const Icon = PRESET_ICONS[p.icon] ?? FALLBACK_ICON;
                    const active = p.id === state.presetId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        title={p.label}
                        onClick={() => onPresetChange(p.id)}
                        className={`flex items-center gap-2 text-left min-h-[48px] px-2.5 py-2 rounded-xl border transition-all apple-press cursor-pointer ${
                          active
                            ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.06] ring-1 ring-[#0F4C3A]/25"
                            : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                            active ? "bg-[#0F4C3A] text-white" : "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[11px] font-semibold leading-snug text-[#1D1D1F] line-clamp-2">
                          {p.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {matches.length === 1 && q && (
            <p className="text-xs text-[#5F6662]">
              Bidang tidak ditemukan. Pilih <strong>Bidang Lainnya</strong> lalu ketik bidang Anda sendiri.
            </p>
          )}
        </div>
        <p className="text-[11px] text-[#5F6662] leading-relaxed">
          Terpilih: <span className="font-semibold text-[#1D1D1F]">{selected.label}</span>. Tema & tipe website
          disesuaikan otomatis dan bisa diubah di langkah 2.
        </p>
      </div>

      {isCustom && (
        <div>
          <Label htmlFor={`${uid}-bidang`}>Nama bidang usaha Anda</Label>
          <input
            id={`${uid}-bidang`}
            value={state.customField}
            onChange={(e) => onFieldChange("customField", e.target.value)}
            placeholder="mis. Jasa Laundry Kiloan"
            maxLength={60}
            className={inputClass}
          />
        </div>
      )}

      <div className="space-y-3">
        <GroupTitle>Identitas</GroupTitle>
        <div>
          <Label htmlFor={`${uid}-nama`} hint="kosongkan untuk melihat contoh">
            Nama bisnis / instansi
          </Label>
          <input
            id={`${uid}-nama`}
            value={state.businessName}
            onChange={(e) => onFieldChange("businessName", e.target.value)}
            placeholder={selected.sampleName}
            maxLength={60}
            className={inputClass}
          />
        </div>
        <div>
          <Label htmlFor={`${uid}-tagline`}>Tagline singkat</Label>
          <input
            id={`${uid}-tagline`}
            value={state.tagline}
            onChange={(e) => onFieldChange("tagline", e.target.value)}
            placeholder={selected.sampleTagline}
            maxLength={70}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor={`${uid}-kota`}>Kota / wilayah</Label>
            <input
              id={`${uid}-kota`}
              value={state.city}
              onChange={(e) => onFieldChange("city", e.target.value)}
              placeholder={selected.sampleCity}
              maxLength={40}
              className={inputClass}
            />
          </div>
          <div>
            <Label htmlFor={`${uid}-wa`}>Nomor WA contoh</Label>
            <input
              id={`${uid}-wa`}
              value={state.waNumber}
              onChange={(e) => onFieldChange("waNumber", e.target.value.replace(/[^\d+\-\s]/g, ""))}
              placeholder="0812-3456-7890"
              inputMode="tel"
              maxLength={18}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Langkah 2 ────────────────────────────────────────────────────────────────

function StepAppearance({
  state,
  onArchetypeChange,
  onThemeChange,
  onCustomColorChange,
  onHeroChange,
  logoUrl,
  onLogoChange,
}: ConfiguratorPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const activeTheme = getTheme(state.themeId);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <GroupTitle>Tipe Website</GroupTitle>
        <div role="radiogroup" aria-label="Tipe website" className="space-y-1.5">
          {archetypes.map((a) => {
            const active = a.id === state.archetypeId;
            return (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onArchetypeChange(a.id)}
                className={`w-full text-left rounded-2xl border px-3.5 py-3 transition-all apple-press cursor-pointer ${
                  active
                    ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.05] ring-1 ring-[#0F4C3A]/25"
                    : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                }`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-[#1D1D1F]">{a.name}</span>
                    <span className="block text-[11px] text-[#5F6662] leading-relaxed mt-0.5">{a.description}</span>
                  </span>
                  <span
                    className={`w-4 h-4 mt-0.5 rounded-full border shrink-0 flex items-center justify-center ${
                      active ? "border-[#0F4C3A] bg-[#0F4C3A]" : "border-slate-300"
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                </span>
                <span className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#5F6662]">{a.pages}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#B45309]/10 text-[#B45309] tabular-nums">
                    Acuan {a.refPrice}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <GroupTitle>Tema Visual & Warna</GroupTitle>
        <div className="grid grid-cols-2 gap-1.5">
          {visualThemes.map((th) => {
            const active = th.id === state.themeId;
            return (
              <button
                key={th.id}
                type="button"
                aria-pressed={active}
                onClick={() => onThemeChange(th.id)}
                className={`text-left rounded-xl border p-2.5 transition-all apple-press cursor-pointer ${
                  active
                    ? "border-[#0F4C3A] ring-1 ring-[#0F4C3A]/25 bg-white"
                    : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                }`}
              >
                <span
                  className="flex h-7 rounded-lg overflow-hidden border border-black/5"
                  style={{ background: th.bg }}
                  aria-hidden="true"
                >
                  <span className="w-1/2" style={{ background: th.bg }} />
                  <span className="w-1/4" style={{ background: th.primary }} />
                  <span className="w-1/4" style={{ background: th.accent }} />
                </span>
                <span className="block text-[11px] font-semibold text-[#1D1D1F] mt-1.5 leading-snug">{th.name}</span>
                <span className="block text-[10px] text-[#5F6662] leading-snug line-clamp-2">{th.hint}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-white border border-slate-200/80 px-3 py-2.5">
          <label htmlFor={`${uid}-color`} className="flex items-center gap-2 min-w-0 cursor-pointer">
            <Palette className="w-4 h-4 text-[#0F4C3A] shrink-0" />
            <span className="text-xs font-semibold text-[#1D1D1F]">Warna utama kustom</span>
          </label>
          <span className="flex items-center gap-2 shrink-0">
            {state.customColor && (
              <button
                type="button"
                onClick={() => onCustomColorChange(null)}
                className="text-[11px] font-semibold text-[#5F6662] hover:text-[#1D1D1F] cursor-pointer"
              >
                Pakai warna tema
              </button>
            )}
            <input
              id={`${uid}-color`}
              type="color"
              value={state.customColor ?? activeTheme.primary}
              onChange={(e) => onCustomColorChange(e.target.value)}
              aria-label="Pilih warna utama kustom"
              className="w-9 h-9 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer"
            />
          </span>
        </div>
      </div>

      {["landing", "company", "portal"].includes(state.archetypeId) ? (
      <div className="space-y-2">
        <GroupTitle>Gaya Hero</GroupTitle>
        <div role="radiogroup" aria-label="Gaya hero" className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0F4C3A]/[0.06]">
          {heroLayouts.map((h) => {
            const active = h.id === state.heroLayout;
            return (
              <button
                key={h.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={h.label}
                onClick={() => onHeroChange(h.id)}
                className={`min-h-[38px] rounded-xl text-[11px] font-semibold transition-all apple-press cursor-pointer ${
                  active ? "bg-white text-[#0F4C3A] shadow-sm" : "text-[#5F6662]"
                }`}
              >
                {h.short}
              </button>
            );
          })}
        </div>
      </div>

      ) : (
        <p className="rounded-xl bg-[#0F4C3A]/[0.05] border border-[#0F4C3A]/10 px-3 py-2.5 text-[11px] text-[#5F6662] leading-relaxed">
          {state.archetypeId === "webapp"
            ? "Tipe Web App tampil sebagai aplikasi dashboard, jadi tidak memakai gaya hero halaman depan."
            : "Tipe Korporasi memakai header katalog dengan pencarian lebar, jadi tidak memakai gaya hero."}
        </p>
      )}

      <div className="space-y-2">
        <GroupTitle>Logo (Opsional)</GroupTitle>
        <div className="flex items-center gap-3">
          <span className="w-14 h-14 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="Pratinjau logo" className="w-full h-full object-contain" />
            ) : (
              <ImagePlus className="w-5 h-5 text-slate-400" />
            )}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[38px] px-3.5 rounded-full bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold apple-press cursor-pointer"
            >
              {logoUrl ? "Ganti Logo" : "Pilih Logo"}
            </button>
            {logoUrl && (
              <button
                type="button"
                onClick={() => {
                  onLogoChange(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
                className="min-h-[38px] px-3 rounded-full text-xs font-semibold text-[#5F6662] hover:text-[#1D1D1F] cursor-pointer"
              >
                Hapus
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => onLogoChange(e.target.files?.[0] ?? null)}
          />
        </div>
        <p className="text-[11px] text-[#5F6662] leading-relaxed">
          Logo hanya ditampilkan di perangkat Anda dan tidak diunggah ke server mana pun.
        </p>
      </div>
    </div>
  );
}

// ── Langkah 3 ────────────────────────────────────────────────────────────────

function StepSections(props: ConfiguratorPanelProps) {
  return props.state.archetypeId === "webapp" ? <AppModulesStep {...props} /> : <WebsiteSectionsStep {...props} />;
}

function WebsiteSectionsStep({ state, onToggleSection, onMoveSection, onToggleAddon }: ConfiguratorPanelProps) {
  const archetypeId = state.archetypeId === "webapp" ? "company" : state.archetypeId;
  const locked = LOCKED_SHELL_MODULES[archetypeId];
  const fixed = SHELL_FIXED_SECTIONS[state.archetypeId] ?? [];
  const movable = state.sections.filter((s) => !fixed.includes(s.id));
  const count = conceptModuleList(state).length;
  const total = locked.length + movable.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <GroupTitle>{state.archetypeId === "landing" ? "Blok Halaman" : "Modul Halaman"}</GroupTitle>
          <span className="text-[11px] text-[#5F6662] tabular-nums">
            {count} dari {total} aktif
          </span>
        </div>
        <ul className="space-y-1.5">
          {locked.map((label) => (
            <li
              key={label}
              className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/10"
            >
              <Lock className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0" />
              <span className="flex-1 text-xs font-semibold text-[#1D1D1F]">{label}</span>
              <span className="text-[10px] text-[#5F6662]">Selalu aktif</span>
            </li>
          ))}
          {movable.map((s, i) => {
            const mod = { label: shellSectionLabel(state.archetypeId, s.id, getSectionModule(s.id).label) };
            return (
              <li
                key={s.id}
                className={`flex items-center gap-2 min-h-[44px] pl-2 pr-1.5 rounded-xl border transition-colors ${
                  s.enabled ? "bg-white border-slate-200/80" : "bg-white/50 border-slate-200/60"
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={s.enabled}
                  onClick={() => onToggleSection(s.id)}
                  className="flex-1 flex items-center gap-2.5 text-left min-h-[44px] cursor-pointer min-w-0"
                >
                  <span
                    className={`w-4 h-4 rounded-[5px] shrink-0 flex items-center justify-center ${
                      s.enabled ? "bg-[#0F4C3A] text-white" : "border border-slate-300"
                    }`}
                  >
                    {s.enabled && <Check className="w-3 h-3" />}
                  </span>
                  <span className={`text-xs font-medium leading-snug ${s.enabled ? "text-[#1D1D1F]" : "text-[#5F6662]"}`}>
                    {mod.label}
                  </span>
                </button>
                <span className="flex shrink-0">
                  <button
                    type="button"
                    aria-label={`Naikkan ${mod.label}`}
                    disabled={i === 0}
                    onClick={() => onMoveSection(s.id, -1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0F4C3A] hover:bg-[#0F4C3A]/[0.06] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                  >
                    <ArrowDown className="w-3.5 h-3.5 rotate-180" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Turunkan ${mod.label}`}
                    disabled={i === movable.length - 1}
                    onClick={() => onMoveSection(s.id, 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0F4C3A] hover:bg-[#0F4C3A]/[0.06] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-2">
        <GroupTitle>Fitur Tambahan</GroupTitle>
        <ul className="space-y-1.5">
          {conceptAddons.map((a) => {
            const checked = state.addons.includes(a.id);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleAddon(a.id)}
                  className={`w-full flex items-start gap-2.5 text-left px-3 py-2.5 rounded-xl border transition-all apple-press cursor-pointer ${
                    checked
                      ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.05] ring-1 ring-[#0F4C3A]/20"
                      : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                  }`}
                >
                  <span
                    className={`w-4 h-4 mt-0.5 rounded-[5px] shrink-0 flex items-center justify-center ${
                      checked ? "bg-[#0F4C3A] text-white" : "border border-slate-300"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#1D1D1F] leading-snug">{a.label}</span>
                    <span
                      className={`block text-[11px] leading-snug mt-0.5 tabular-nums ${
                        a.bundlePackageId ? "text-[#B45309]" : "text-[#5F6662]"
                      }`}
                    >
                      {a.hint}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function AppModulesStep({ state, onToggleAppModule, onToggleAddon }: ConfiguratorPanelProps) {
  const count = state.appModules.length + 1;
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <GroupTitle>Modul Dashboard Aktif</GroupTitle>
          <span className="text-[11px] text-[#5F6662] tabular-nums">
            {count} dari {appModules.length + 1} aktif
          </span>
        </div>
        <p className="text-[11px] text-[#5F6662] leading-relaxed">
          Tipe Web App tampil sebagai aplikasi. Matikan modul yang belum dibutuhkan; menu di prototype ikut berubah.
        </p>
        <ul className="space-y-1.5">
            <li
              key={"ringkasan"}
              className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/10"
            >
              <Lock className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0" />
              <span className="flex-1 text-xs font-semibold text-[#1D1D1F]">{APP_SUMMARY_LABEL}</span>
              <span className="text-[10px] text-[#5F6662]">Selalu aktif</span>
            </li>
          {appModules.map((m) => {
            const checked = state.appModules.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleAppModule(m.id)}
                  className={`w-full flex items-start gap-2.5 text-left min-h-[44px] px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                    checked ? "bg-white border-slate-200/80" : "bg-white/50 border-slate-200/60"
                  }`}
                >
                  <span
                    className={`w-4 h-4 mt-0.5 rounded-[5px] shrink-0 flex items-center justify-center ${
                      checked ? "bg-[#0F4C3A] text-white" : "border border-slate-300"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-xs font-semibold leading-snug ${checked ? "text-[#1D1D1F]" : "text-[#5F6662]"}`}>
                      {m.label}
                    </span>
                    <span className="block text-[11px] text-[#5F6662] leading-snug mt-0.5">{m.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-2">
        <GroupTitle>Fitur Tambahan</GroupTitle>
        <ul className="space-y-1.5">
          {conceptAddons.map((a) => {
            const checked = state.addons.includes(a.id);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleAddon(a.id)}
                  className={`w-full flex items-start gap-2.5 text-left px-3 py-2.5 rounded-xl border transition-all apple-press cursor-pointer ${
                    checked
                      ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.05] ring-1 ring-[#0F4C3A]/20"
                      : "border-slate-200/80 bg-white hover:border-[#0F4C3A]/30"
                  }`}
                >
                  <span
                    className={`w-4 h-4 mt-0.5 rounded-[5px] shrink-0 flex items-center justify-center ${
                      checked ? "bg-[#0F4C3A] text-white" : "border border-slate-300"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#1D1D1F] leading-snug">{a.label}</span>
                    <span
                      className={`block text-[11px] leading-snug mt-0.5 tabular-nums ${
                        a.bundlePackageId ? "text-[#B45309]" : "text-[#5F6662]"
                      }`}
                    >
                      {a.hint}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

// ── Langkah 4 ────────────────────────────────────────────────────────────────

function StepSummary({ state, rec }: { state: WebConceptState; rec: WebRecommendation }) {
  const quote = rec.quote;
  const pct = quote ? Math.round(quote.discountRate * 100) : 0;
  const enabledCount = conceptModuleList(state).length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-[#0F4C3A] to-[#0A3629] text-white p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-200">Rekomendasi Paket WebTech</p>
        <p className="font-display text-lg font-bold leading-snug mt-1">{rec.packageName}</p>
        {rec.bundledAddonNames.length > 0 && (
          <p className="text-[11px] text-emerald-100/85 mt-0.5">+ {rec.bundledAddonNames.join(" + ")}</p>
        )}
        <p className="font-display text-[26px] font-extrabold tracking-tight tabular-nums mt-3 leading-tight">
          {rec.priceLabel}
        </p>
        {quote && pct > 0 && (
          <p className="text-[11px] text-emerald-100/90 tabular-nums mt-1">
            <span className="line-through opacity-75">{formatRupiah(quote.normalIdr)}</span> · hemat{" "}
            {formatRupiah(quote.savingsIdr)} ({pct}%)
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/12 border border-white/15">
            <ShieldCheck className="w-3 h-3" /> {rec.warranty}
          </span>
          <span className="px-2 py-1 rounded-full bg-white/12 border border-white/15">{rec.sla}</span>
        </div>
      </div>

      {rec.upgradeReason && (
        <p className="text-[11px] leading-relaxed rounded-xl bg-[#B45309]/[0.08] border border-[#B45309]/20 text-[#92400E] px-3 py-2.5">
          {rec.upgradeReason}
        </p>
      )}

      {quote && quote.items.length > 1 && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F6662]">Rincian Bundling</p>
          {quote.items.map((p) => (
            <div key={p.id} className="flex items-baseline justify-between gap-3 text-xs">
              <span className="text-[#1D1D1F]/85 min-w-0">{p.name}</span>
              <span className="text-[#5F6662] tabular-nums shrink-0">{formatRupiah(p.priceIdr ?? 0)}</span>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-3 text-xs pt-1.5 border-t border-slate-200/80">
            <span className="text-[#B45309] font-semibold">Diskon bundling {pct}%</span>
            <span className="text-[#B45309] font-semibold tabular-nums">−{formatRupiah(quote.savingsIdr)}</span>
          </div>
        </div>
      )}

      <dl className="rounded-2xl bg-white border border-slate-200/80 p-3.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
        <dt className="text-[#5F6662]">Bidang</dt>
        <dd className="text-[#1D1D1F] font-medium text-right">{conceptFieldLabel(state)}</dd>
        <dt className="text-[#5F6662]">Tipe</dt>
        <dd className="text-[#1D1D1F] font-medium text-right">{archetypes.find((a) => a.id === state.archetypeId)?.short}</dd>
        <dt className="text-[#5F6662]">Tema</dt>
        <dd className="text-[#1D1D1F] font-medium text-right">{getTheme(state.themeId).name}</dd>
        <dt className="text-[#5F6662]">{state.archetypeId === "webapp" ? "Modul" : "Seksi"}</dt>
        <dd className="text-[#1D1D1F] font-medium text-right tabular-nums">{enabledCount} modul aktif</dd>
        <dt className="text-[#5F6662]">Fitur</dt>
        <dd className="text-[#1D1D1F] font-medium text-right tabular-nums">{state.addons.length} fitur tambahan</dd>
      </dl>

      {rec.notes.length > 0 && (
        <ul className="space-y-1.5">
          {rec.notes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-[11px] text-[#5F6662] leading-relaxed">
              <Check className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0 mt-0.5" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      )}

      <ConceptActions state={state} rec={rec} />

      <Link
        href="/cara-kerja"
        prefetch={true}
        className="flex items-center justify-center gap-1.5 min-h-[36px] text-xs font-semibold text-[#0F4C3A] hover:underline"
      >
        Lihat alur kerja, DP 50% &amp; cara pembayaran
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>

      <p className="text-[10px] text-[#5F6662] leading-relaxed">
        Estimasi awal berdasarkan daftar harga resmi KaryaKita. Ruang lingkup dan harga final disepakati tertulis
        setelah konsultasi (Akad Ijarah bi al-&apos;Amal, DP 50%).
      </p>
    </div>
  );
}
