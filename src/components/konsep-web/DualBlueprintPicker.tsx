"use client";

import { RotateCcw, Workflow } from "lucide-react";
import {
  DUAL_BLUEPRINTS,
  activeDualBlueprint,
  autoDualBlueprint,
  dualBlueprintFlow,
  type DualBlueprintId,
} from "@/data/webConceptDualPortal";
import type { WebConceptState } from "@/lib/web-concept/recommendation";

interface DualBlueprintPickerProps {
  state: WebConceptState;
  onChange: (id: DualBlueprintId | null) => void;
  /** "mobile": chip bergulir horizontal satu baris; "desktop": chip terbungkus + alur kerja. */
  variant: "desktop" | "mobile";
}

/** Lapis 2 Dual-Portal: "Fokus Alur Kerja Hub" — pilih 1 dari 6 Blueprint, atau kembali ke otomatis. */
export function DualBlueprintPicker({ state, onChange, variant }: DualBlueprintPickerProps) {
  const auto = autoDualBlueprint(state.presetId, state.customField);
  const active = activeDualBlueprint(state);
  const manual = state.dualBlueprint !== null;
  const pick = (id: DualBlueprintId) => onChange(id === auto ? null : id);

  const chips = DUAL_BLUEPRINTS.map((bp) => {
    const on = bp.id === active.id;
    return (
      <button
        key={bp.id}
        type="button"
        role="radio"
        aria-checked={on}
        data-kw-blueprint={bp.id}
        onClick={() => pick(bp.id)}
        className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 rounded-full border text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          on
            ? "bg-[#0F4C3A] border-[#0F4C3A] text-white"
            : "bg-white border-slate-200 text-[#1D1D1F] hover:border-[#0F4C3A]/40"
        }`}
      >
        {bp.short}
        {bp.id === auto && (
          <span
            className={`rounded-full px-1.5 py-px text-[9.5px] font-bold uppercase tracking-[0.04em] ${
              on ? "bg-white/20 text-white" : "bg-[#B45309]/10 text-[#B45309]"
            }`}
          >
            Otomatis
          </span>
        )}
      </button>
    );
  });

  const status = manual ? (
    <button
      type="button"
      onClick={() => onChange(null)}
      className="inline-flex items-center gap-1 min-h-[32px] text-[11.5px] font-semibold text-[#0F4C3A] cursor-pointer"
    >
      <RotateCcw className="w-3 h-3" /> Kembali ke otomatis
    </button>
  ) : (
    <span className="text-[11.5px] text-[#6E6E73]">Dipilih otomatis dari bidang usaha</span>
  );

  if (variant === "mobile") {
    return (
      <div data-kw-blueprint-picker="mobile" className="min-w-0">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52645E]">Fokus Alur Kerja Hub</span>
          {status}
        </div>
        <div role="radiogroup" aria-label="Fokus Alur Kerja Hub" className="flex overflow-x-auto no-scrollbar gap-2 py-1 -mx-3 px-3">
          {chips}
        </div>
      </div>
    );
  }

  return (
    <section data-kw-blueprint-picker="desktop" className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]">
          <Workflow className="w-3.5 h-3.5" /> Fokus Alur Kerja Hub
        </h3>
        {status}
      </div>
      <div role="radiogroup" aria-label="Fokus Alur Kerja Hub" className="mt-2.5 flex flex-wrap gap-2">
        {chips}
      </div>
      <p data-kw-blueprint-flow className="mt-2.5 text-[12px] leading-relaxed text-[#52645E]">
        <span className="font-semibold text-[#1D1D1F]">{active.name}:</span> {dualBlueprintFlow(active)}
      </p>
    </section>
  );
}
