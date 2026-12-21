"use client";

import React from "react";
import { StudioHelpPill } from "../StudioOnboarding";
import { ArrowUpDown, EyeOff, LayoutGrid, LayoutTemplate, Palette, PenLine, Plus, Type, X } from "lucide-react";

export type ContextTool = "layout" | "color" | "font" | "text" | "order";

export const CONTEXT_TOOLS: { id: ContextTool | "hide"; label: string; Icon: typeof Palette }[] = [
  { id: "layout", label: "Gaya Layout", Icon: LayoutTemplate },
  { id: "color", label: "Warna", Icon: Palette },
  { id: "font", label: "Font", Icon: Type },
  { id: "text", label: "Edit Teks", Icon: PenLine },
  { id: "order", label: "Urutan", Icon: ArrowUpDown },
  { id: "hide", label: "Sembunyikan", Icon: EyeOff },
];

/** Kondisi idle: tombol + (kiri) dan indikator posisi + tampilan grid (kanan). */
export function IdleDock({
  onAdd,
  onGrid,
  position,
  total,
}: {
  onAdd: () => void;
  onGrid: () => void;
  position: number;
  total: number;
}) {
  return (
    <div
      data-kw-dock="idle"
      className="shrink-0 h-[76px] px-4 flex items-center justify-between bg-[#EEF2F0] pb-[env(safe-area-inset-bottom)] box-content z-30"
    >
      <button
        type="button"
        aria-label="Tambah & atur desain"
        data-onboarding="step-1"
        onClick={onAdd}
        className="w-14 h-14 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-white shadow-lg shadow-[#0F4C3A]/25 flex items-center justify-center apple-press cursor-pointer"
      >
        <Plus className="w-7 h-7" strokeWidth={2.2} />
      </button>
      <StudioHelpPill className="inline-flex" />
      <div className="flex items-center gap-2">
        {total > 0 && (
          <span
            data-kw-position
            aria-label={`Section ${position} dari ${total}`}
            className="min-w-[48px] h-10 px-2.5 rounded-xl bg-white border border-[#E2EAE6] text-[13px] font-semibold text-[#1D1D1F] inline-flex items-center justify-center tabular-nums shadow-sm"
          >
            {position}/{total}
          </span>
        )}
        <button
          type="button"
          aria-label="Lihat semua section"
          onClick={onGrid}
          className="w-10 h-10 rounded-xl bg-white border border-[#E2EAE6] text-[#0F4C3A] inline-flex items-center justify-center shadow-sm apple-press cursor-pointer"
        >
          <LayoutGrid className="w-[18px] h-[18px]" />
        </button>
      </div>
    </div>
  );
}

/** Kondisi aktif: deretan alat untuk section terpilih (bisa digeser kiri-kanan). */
export function ContextToolbar({
  label,
  activeTool,
  onTool,
  onHide,
  onClose,
}: {
  label: string;
  activeTool: ContextTool | null;
  onTool: (tool: ContextTool) => void;
  onHide: () => void;
  onClose: () => void;
}) {
  return (
    <div
      data-kw-dock="context"
      className="shrink-0 w-full bg-white border-t border-[#E2EAE6] pb-[env(safe-area-inset-bottom)] z-30"
    >
      <div className="flex items-center gap-2 px-3 pt-2">
        <button
          type="button"
          aria-label="Batalkan pilihan"
          onClick={onClose}
          className="w-7 h-7 shrink-0 rounded-full bg-[#EEF2F0] inline-flex items-center justify-center cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <p className="min-w-0 truncate text-[11px] font-semibold text-[#0F4C3A]">{label}</p>
      </div>
      <div role="toolbar" aria-label="Alat section" className="flex gap-1 overflow-x-auto no-scrollbar px-2 py-1.5">
        {CONTEXT_TOOLS.map(({ id, label: toolLabel, Icon }) => {
          const active = id === activeTool;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === "hide" ? undefined : active}
              onClick={() => (id === "hide" ? onHide() : onTool(id))}
              className={`shrink-0 min-w-[66px] h-[54px] px-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active ? "bg-[#0F4C3A]/[0.08] text-[#0F4C3A]" : "text-[#1D1D1F] active:bg-[#0F4C3A]/[0.06]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">{toolLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
