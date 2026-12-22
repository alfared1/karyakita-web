"use client";

// Pemilih dua lapisan preset (Bidang Usaha → Gaya Tampilan), dipakai panel desktop dan laci HP.
// Bagian ini milik antarmuka studio: warna contoh hanya tampil di kotak kecil, tidak mengubah panel.

import React, { useId, useState } from "react";
import { Palette, Search, X } from "lucide-react";
import { CUSTOM_PRESET_ID, conceptPresets, getPreset } from "@/data/webConceptPresets";
import { getStyle, previewStyles, type StyleId } from "@/data/webConceptStyles";
import { activeTokens } from "@/lib/web-concept/previewTokens";
import type { WebConceptState } from "@/lib/web-concept/recommendation";
import { FALLBACK_ICON, PRESET_ICONS } from "./shared";

const cardClass = (active: boolean) =>
  `text-left rounded-xl border transition-colors apple-press cursor-pointer ${
    active ? "border-[#0F4C3A] bg-[#0F4C3A]/[0.06] ring-1 ring-[#0F4C3A]/25" : "border-[#E2EAE6] bg-white hover:border-[#0F4C3A]/30"
  }`;

/** Lapisan 1: 12 bidang usaha + 1 kustom. */
export function SectorPicker({
  state,
  onPresetChange,
  className = "",
}: {
  state: WebConceptState;
  onPresetChange: (id: string) => void;
  /** Kelas daftar, mis. batas tinggi agar bisa digulir. */
  className?: string;
}) {
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const matches = conceptPresets.filter(
    (p) => !q || `${p.label} ${p.short} ${p.target} ${p.keywords}`.toLowerCase().includes(q) || p.id === CUSTOM_PRESET_ID
  );
  const selected = getPreset(state.presetId);

  return (
    <div className="space-y-2.5">
      <label className="flex items-center gap-2 min-h-[44px] rounded-xl bg-white border border-[#E2EAE6] px-3">
        <Search className="w-4 h-4 text-[#5F6662] shrink-0" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari, mis. klinik, sekolah, bengkel"
          aria-label="Cari bidang usaha"
          className="bg-transparent outline-none text-[16px] lg:text-sm w-full min-w-0"
        />
        {search && (
          <button type="button" aria-label="Hapus pencarian" onClick={() => setSearch("")} className="p-1 cursor-pointer">
            <X className="w-4 h-4 text-[#5F6662]" />
          </button>
        )}
      </label>

      <div data-kw-sectors className={`grid grid-cols-2 gap-1.5 ${className}`}>
        {matches.map((p) => {
          const Icon = PRESET_ICONS[p.icon] ?? FALLBACK_ICON;
          const active = p.id === state.presetId;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              title={p.label}
              data-kw-sector={p.id}
              onClick={() => onPresetChange(p.id)}
              className={`flex items-center gap-2 min-h-[52px] px-2.5 py-2 ${cardClass(active)}`}
            >
              <span
                className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                  active ? "bg-[#0F4C3A] text-white" : "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]"
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-xs font-semibold leading-snug text-[#1D1D1F]">{p.short}</span>
            </button>
          );
        })}
      </div>
      {q && matches.length === 1 && (
        <p className="text-xs text-[#5F6662] leading-relaxed">
          Belum ada yang cocok. Pilih <strong>Industri Lainnya</strong>, lalu tulis bidang usaha Anda.
        </p>
      )}
      <p className="text-xs text-[#5F6662] leading-relaxed">
        <span className="font-semibold text-[#1D1D1F]">{selected.label}</span>
        {state.presetId === CUSTOM_PRESET_ID ? ": struktur fleksibel untuk usaha apa pun." : `: ${selected.target}.`}
      </p>
    </div>
  );
}

/** Contoh kecil satu gaya: latar, kartu, teks, dan aksen. */
function StyleSwatch({ state, styleId }: { state: WebConceptState; styleId: StyleId }) {
  const tk = activeTokens({ presetId: state.presetId, styleId, customColor: null, headingFont: null });
  const extra = getStyle(styleId).extra;
  const line = tk.borderWidth === "2px" ? `1.5px solid ${tk.border}` : `1px ${tk.borderStyle ?? "solid"} ${tk.border}`;
  return (
    <span
      aria-hidden="true"
      className="flex items-center h-12 rounded-lg overflow-hidden border border-black/10 px-2"
      style={{
        background:
          styleId === "glass" ? "linear-gradient(120deg,#C9D8FF,#D9CCFA 45%,#C4ECE4 75%,#FAD6E4)" : tk.bg,
      }}
    >
      <span
        className="flex-1 h-8 flex items-center gap-1.5 px-2"
        style={{
          background: styleId === "glass" ? "rgba(255,255,255,0.45)" : tk.surface,
          border: line,
          borderRadius: Math.min(tk.radius, 12),
          boxShadow: styleId === "neubrutal" ? "2px 2px 0 #000" : undefined,
        }}
      >
        <span className="h-1.5 w-1/2 rounded-full" style={{ background: tk.text }} />
        <span className="h-3 w-6 ml-auto" style={{ background: tk.accent, borderRadius: Math.min(tk.radius, 6) }} />
        <span className="h-3 w-3" style={{ background: extra?.chip ?? tk.accent2, borderRadius: Math.min(tk.radius, 6) }} />
      </span>
    </span>
  );
}

/** Lapisan 2: bawaan bidang + 6 gaya visual. */
export function StylePicker({ state, onStyleChange }: { state: WebConceptState; onStyleChange: (id: StyleId) => void }) {
  return (
    <div className="space-y-2.5">
      <div data-kw-styles className="grid grid-cols-2 gap-1.5">
        {previewStyles.map((s) => {
          const active = s.id === state.styleId;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              title={s.name}
              data-kw-style={s.id}
              onClick={() => onStyleChange(s.id)}
              className={`p-2 ${cardClass(active)} ${s.id === "bawaan" ? "col-span-2" : ""}`}
            >
              <StyleSwatch state={state} styleId={s.id} />
              <span className="block text-xs font-semibold text-[#1D1D1F] mt-2 leading-snug">
                {s.id === "bawaan" ? `${s.name}: ${getPreset(state.presetId).styleName}` : s.short}
              </span>
              <span className="block text-[11px] text-[#5F6662] leading-snug mt-0.5">{s.hint}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-[#5F6662] leading-relaxed">Mengganti gaya hanya mengubah tampilan. Teks dan susunan seksi Anda tetap.</p>
    </div>
  );
}

/** Warna aksen milik klien, menimpa warna dari dua lapisan di atas. */
export function CustomColorField({ state, onChange }: { state: WebConceptState; onChange: (hex: string | null) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#E2EAE6] px-3 py-2">
      <label htmlFor={id} className="flex items-center gap-2 min-w-0 cursor-pointer">
        <Palette className="w-4 h-4 text-[#0F4C3A] shrink-0" />
        <span className="text-xs font-semibold text-[#1D1D1F]">Warna utama kustom</span>
      </label>
      <span className="flex items-center gap-2 shrink-0">
        {state.customColor && (
          <button type="button" onClick={() => onChange(null)} className="min-h-[36px] text-xs font-semibold text-[#5F6662] hover:text-[#1D1D1F] cursor-pointer">
            Pakai warna gaya
          </button>
        )}
        <input
          id={id}
          type="color"
          value={activeTokens(state).accent.toLowerCase()}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-[#E2EAE6] bg-white p-0.5 cursor-pointer"
        />
      </span>
    </div>
  );
}

/** Konfirmasi ringan setelah bidang diganti sementara judul hero sudah diketik klien. */
export function SectorNotice({ onUseSample, onUndo, onDismiss }: { onUseSample: () => void; onUndo: () => void; onDismiss: () => void }) {
  const action = "min-h-[36px] px-3 rounded-full text-xs font-semibold apple-press cursor-pointer";
  return (
    <div role="status" data-kw-sector-notice className="rounded-xl bg-[#B45309]/[0.07] border border-[#B45309]/25 p-3">
      <p className="text-xs text-[#1D1D1F] leading-relaxed">Bidang sudah diganti. Judul dan teks yang Anda ketik tetap dipakai.</p>
      <div className="flex flex-wrap gap-1.5 mt-2">
        <button type="button" onClick={onUseSample} className={`${action} bg-white border border-[#E2EAE6] text-[#0F4C3A]`}>
          Pakai teks contoh
        </button>
        <button type="button" onClick={onUndo} className={`${action} bg-white border border-[#E2EAE6] text-[#0F4C3A]`}>
          Urungkan
        </button>
        <button type="button" onClick={onDismiss} className={`${action} text-[#5F6662]`}>
          Biarkan
        </button>
      </div>
    </div>
  );
}
