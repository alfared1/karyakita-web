"use client";

import React from "react";
import { getSectionModule, type ArchetypeId, type SectionId } from "@/data/webConceptPresets";
import { shellSectionLabel } from "@/data/webConceptShells";

/** Posisi satu seksi di kanvas (piksel layar, sudah terskala). */
export interface SectionRect {
  id: SectionId;
  /** Relatif terhadap kotak pratinjau. */
  top: number;
  left: number;
  width: number;
  height: number;
  /** Relatif terhadap konten gulir kanvas. */
  docTop: number;
}

export function sectionLabel(archetypeId: ArchetypeId, id: SectionId): string {
  return shellSectionLabel(archetypeId, id, getSectionModule(id).label);
}

const HANDLE = "absolute w-2 h-2 rounded-[2px] bg-white border-2 border-[#0F4C3A] shadow-sm";

/**
 * Bingkai pilihan ala editor visual: garis 2px emerald + 4 titik sudut.
 * Seksi asli tidak diubah bentuknya (tanpa putar/potong bebas) agar tata letak tetap rapi.
 */
export function SelectableSection({ rect, boxWidth }: { rect: SectionRect; boxWidth: number }) {
  const left = Math.max(0, rect.left);
  const width = Math.min(rect.width, boxWidth - left);
  return (
    <div
      data-kw-selection={rect.id}
      aria-hidden="true"
      className="pointer-events-none absolute z-10 transition-[top,height] duration-150"
      style={{ top: rect.top, left, width, height: rect.height }}
    >
      <div className="absolute inset-0 border-2 border-[#0F4C3A] rounded-[3px] shadow-[0_0_0_9999px_rgba(15,76,58,0.06)]" />
      <span className={`${HANDLE} -top-[3px] -left-[3px]`} />
      <span className={`${HANDLE} -top-[3px] -right-[3px]`} />
      <span className={`${HANDLE} -bottom-[3px] -left-[3px]`} />
      <span className={`${HANDLE} -bottom-[3px] -right-[3px]`} />
    </div>
  );
}

/** Label nama seksi di sudut kiri atas setiap seksi (opsi "Tampilkan Label Section"). */
export function SectionLabels({
  rects,
  archetypeId,
  selected,
}: {
  rects: SectionRect[];
  archetypeId: ArchetypeId;
  selected: SectionId | null;
}) {
  return (
    <>
      {rects.map((r, i) => (
        <span
          key={r.id}
          data-kw-section-label={r.id}
          className={`pointer-events-none absolute z-10 max-w-[70%] truncate rounded-br-lg px-1.5 py-0.5 text-[9px] font-semibold leading-tight tabular-nums ${
            r.id === selected ? "bg-[#0F4C3A] text-white" : "bg-white/90 text-[#0F4C3A] border-r border-b border-[#E2EAE6]"
          }`}
          style={{ top: r.top, left: Math.max(0, r.left) }}
        >
          {i + 1}. {sectionLabel(archetypeId, r.id)}
        </span>
      ))}
    </>
  );
}
