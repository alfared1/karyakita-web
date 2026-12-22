"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { onboarding } from "../onboardingStore";
import { HelpCircle, Home, Info, Laptop, Menu, Play, Redo2, RotateCcw, Share, Smartphone, Tag, Undo2 } from "lucide-react";
import type { WebConceptState, WebRecommendation } from "@/lib/web-concept/recommendation";
import { BlueprintPdfButton } from "../BlueprintPdfButton";
import type { MobilePreviewMode } from "./ScaledPreviewCanvas";

const ICON_BTN =
  "w-9 h-9 shrink-0 rounded-full inline-flex items-center justify-center text-[#1D1D1F] hover:bg-[#0F4C3A]/[0.06] active:bg-[#0F4C3A]/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer";

interface MobileHeaderBarProps {
  state: WebConceptState;
  rec: WebRecommendation;
  logoUrl: string | null;
  mode: MobilePreviewMode;
  onModeChange: (mode: MobilePreviewMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  showLabels: boolean;
  onShowLabelsChange: (value: boolean) => void;
  onPlay: () => void;
  onShare: () => void;
}

export function MobileHeaderBar({
  state,
  rec,
  logoUrl,
  mode,
  onModeChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  showLabels,
  onShowLabelsChange,
  onPlay,
  onShare,
}: MobileHeaderBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Tutup popover saat mengetuk di luar.
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen]);

  return (
    <header
      data-kw-mobile-header
      className="relative h-12 shrink-0 bg-white border-b border-[#E2EAE6] px-1.5 flex items-center justify-between gap-1 z-30"
    >
      <div className="flex items-center gap-0.5 min-w-0">
        <Link href="/" aria-label="Kembali ke Beranda" className={ICON_BTN}>
          <Home className="w-[18px] h-[18px]" />
        </Link>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="Menu studio"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={`${ICON_BTN} ${menuOpen ? "bg-[#0F4C3A]/10" : ""}`}
          >
            <Menu className="w-[18px] h-[18px]" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute left-0 top-11 w-[268px] rounded-2xl bg-white border border-[#E2EAE6] shadow-[0_16px_40px_rgba(15,76,58,0.16)] p-1.5 kw-shell-enter"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onReset();
                  setMenuOpen(false);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#0F4C3A]/[0.05] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#0F4C3A]" /> Reset ke Default
              </button>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={showLabels}
                onClick={() => onShowLabelsChange(!showLabels)}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-2.5 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#0F4C3A]/[0.05] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Tag className="w-4 h-4 text-[#0F4C3A]" /> Tampilkan Label Section
                </span>
                <span
                  aria-hidden="true"
                  className={`relative inline-block w-9 h-[22px] rounded-full transition-colors ${showLabels ? "bg-[#0F4C3A]" : "bg-slate-300"}`}
                >
                  <span
                    className={`absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      showLabels ? "translate-x-[14px]" : ""
                    }`}
                  />
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onboarding.openWelcome();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#0F4C3A]/[0.05] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-[#0F4C3A]" strokeWidth={1.75} /> Panduan & Tur Singkat
              </button>
              <button
                type="button"
                role="menuitem"
                aria-expanded={helpOpen}
                onClick={() => setHelpOpen((v) => !v)}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-[13px] font-medium text-[#1D1D1F] hover:bg-[#0F4C3A]/[0.05] cursor-pointer"
              >
                <Info className="w-4 h-4 text-[#0F4C3A]" /> Info Singkat Cara Pakai
              </button>
              {helpOpen && (
                <ol className="mx-2 mb-2 mt-0.5 space-y-1.5 rounded-xl bg-[#F8FAF9] border border-[#E2EAE6] p-3 text-[11.5px] leading-relaxed text-[#3A403D] list-decimal list-inside">
                  <li>Ketuk tombol <strong>+</strong> untuk memilih bidang usaha, gaya tampilan, font, section, dan info bisnis.</li>
                  <li>Ketuk bagian website di kanvas untuk mengeditnya langsung.</li>
                  <li>Pakai <strong>Laptop / HP</strong> untuk melihat tampilan di tiap perangkat, dan ▶ untuk pratinjau penuh.</li>
                  <li>Selesai? Unduh Blueprint PDF atau kirim konsep ke WhatsApp kami.</li>
                </ol>
              )}
            </div>
          )}
        </div>
        <button type="button" aria-label="Urungkan" title="Urungkan" disabled={!canUndo} onClick={onUndo} className={ICON_BTN}>
          <Undo2 className="w-[18px] h-[18px]" />
        </button>
        <button type="button" aria-label="Ulangi" title="Ulangi" disabled={!canRedo} onClick={onRedo} className={ICON_BTN}>
          <Redo2 className="w-[18px] h-[18px]" />
        </button>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <div
          role="radiogroup"
          aria-label="Tampilan perangkat"
          className="flex items-center p-0.5 rounded-full bg-[#EEF2F0] border border-[#E2EAE6] mr-0.5"
        >
          {(
            [
              { id: "desktop", label: "Laptop", Icon: Laptop },
              { id: "mobile", label: "HP", Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`Tampilan ${label}`}
                onClick={() => onModeChange(id)}
                className={`h-8 min-w-[34px] px-2 rounded-full inline-flex items-center justify-center gap-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  active ? "bg-[#0F4C3A] text-white shadow-sm" : "text-[#52645E]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden min-[420px]:inline">{label}</span>
              </button>
            );
          })}
        </div>
        <button type="button" aria-label="Pratinjau penuh" title="Pratinjau penuh" onClick={onPlay} className={ICON_BTN}>
          <Play className="w-[18px] h-[18px]" />
        </button>
        <span data-onboarding="step-3" className="flex items-center gap-0.5 rounded-full">
          <BlueprintPdfButton state={state} rec={rec} logoUrl={logoUrl} variant="icon" className={ICON_BTN} />
          <button type="button" aria-label="Bagikan konsep" title="Bagikan konsep" onClick={onShare} className={ICON_BTN}>
            <Share className="w-[18px] h-[18px]" />
          </button>
        </span>
      </div>
    </header>
  );
}
