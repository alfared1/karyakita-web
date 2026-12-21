"use client";

import React from "react";
import { CornerDownRight, X } from "lucide-react";
import { type SectionId } from "@/data/webConceptPresets";
import { SHELL_MODULE_IDS, appModules as APP_MODULES } from "@/data/webConceptShells";
import type { ConceptStudio } from "../useConceptStudio";
import { sectionLabel } from "./SelectableSection";

function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-block w-9 h-[22px] shrink-0 rounded-full transition-colors ${on ? "bg-[#0F4C3A]" : "bg-slate-300"}`}
    >
      <span className={`absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-[14px]" : ""}`} />
    </span>
  );
}

/** Daftar semua section sekaligus: lompat ke section atau nyalakan / matikan blok. */
export function SectionGridModal({
  studio,
  visibleIds,
  onJump,
  onClose,
}: {
  studio: ConceptStudio;
  /** Seksi yang sedang tampil di kanvas (urutan sebenarnya). */
  visibleIds: SectionId[];
  onJump: (id: SectionId) => void;
  onClose: () => void;
}) {
  const { state, panelProps } = studio;
  const isApp = state.archetypeId === "webapp";
  const available = SHELL_MODULE_IDS[state.archetypeId];
  const sections = state.sections.filter((s) => available.includes(s.id));

  return (
    <div className="fixed inset-0 z-[65] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Semua section">
      <button type="button" aria-label="Tutup daftar section" onClick={onClose} className="absolute inset-0 bg-[#0F2E24]/30 cursor-default" />
      <div className="relative max-h-[78%] flex flex-col bg-white rounded-t-[22px] shadow-[0_-12px_40px_rgba(15,76,58,0.18)] kw-sheet-up">
        <div className="shrink-0 px-4 pt-2 pb-2 border-b border-[#E2EAE6]">
          <span aria-hidden="true" className="block mx-auto w-9 h-1 rounded-full bg-[#D5E2DC]" />
          <div className="flex items-center justify-between gap-2 mt-2">
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold text-[#1D1D1F]">{isApp ? "Semua Modul Dashboard" : "Semua Section"}</p>
              <p className="text-[11px] text-[#52645E]">
                {isApp ? "Nyalakan atau matikan menu aplikasi." : "Ketuk kartu untuk melompat, geser sakelar untuk tampil / sembunyi."}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup"
              onClick={onClose}
              className="w-9 h-9 shrink-0 rounded-full bg-[#EEF2F0] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-2">
            {isApp
              ? state.appModules.map((m, i) => {
                  const meta = APP_MODULES.find((x) => x.id === m.id)!;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={m.enabled}
                      onClick={() => panelProps.onToggleAppModule(m.id)}
                      className={`text-left rounded-2xl border p-3 min-h-[92px] flex flex-col justify-between gap-2 transition-all apple-press cursor-pointer ${
                        m.enabled ? "border-[#0F4C3A]/40 bg-[#0F4C3A]/[0.04]" : "border-[#E2EAE6] bg-white opacity-70"
                      }`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#52645E] tabular-nums">{i + 1}</span>
                        <Switch on={m.enabled} />
                      </span>
                      <span className="text-xs font-semibold text-[#1D1D1F] leading-snug line-clamp-2">{meta.label}</span>
                    </button>
                  );
                })
              : sections.map((s) => {
                  const position = visibleIds.indexOf(s.id);
                  // Website multi-halaman: sebagian section aktif ada di halaman lain (bukan beranda).
                  const onPage = s.enabled && position >= 0;
                  const label = sectionLabel(state.archetypeId, s.id);
                  return (
                    <div
                      key={s.id}
                      data-kw-grid-item={s.id}
                      className={`rounded-2xl border p-3 min-h-[96px] flex flex-col justify-between gap-2 transition-all ${
                        s.enabled ? "border-[#0F4C3A]/40 bg-[#0F4C3A]/[0.04]" : "border-[#E2EAE6] bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#52645E] tabular-nums">
                          {onPage ? `#${position + 1}` : s.enabled ? "Di halaman lain" : "Disembunyikan"}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={s.enabled}
                          aria-label={`${s.enabled ? "Sembunyikan" : "Tampilkan"} ${label}`}
                          onClick={() => panelProps.onToggleSection(s.id)}
                          className="-m-1.5 p-1.5 cursor-pointer"
                        >
                          <Switch on={s.enabled} />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={!onPage}
                        onClick={() => onJump(s.id)}
                        className="text-left text-xs font-semibold text-[#1D1D1F] leading-snug disabled:text-[#52645E] cursor-pointer disabled:cursor-default"
                      >
                        <span className="line-clamp-2">{label}</span>
                        {onPage && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#0F4C3A]">
                            <CornerDownRight className="w-3 h-3" /> Lompat ke sini
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
          </div>
        </div>
      </div>
    </div>
  );
}
