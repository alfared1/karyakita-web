"use client";

import React, { useEffect } from "react";
import { Building2, ClipboardCheck, FileText, LayoutDashboard, Lock, MessageCircle, Package, Wallet, X } from "lucide-react";
import { OFFICIAL_WA } from "@/config/contacts";
import { CONFIG, MODULE_ORDER, type ModuleId, unitNeedsAttention } from "./data";
import { useDashboardEngine, useDemo } from "./store";
import { ICON_BTN } from "./ui";

const WA_MESSAGE =
  "Halo KaryaKita, saya baru melihat Demo Dashboard Real-Time dan ingin berdiskusi tentang pembuatan dashboard untuk instansi/usaha saya.";
export const DEMO_WA_URL = `https://wa.me/${OFFICIAL_WA.number}?text=${encodeURIComponent(WA_MESSAGE)}`;

function ModuleIcon({ id, isUsaha }: { id: ModuleId; isUsaha: boolean }) {
  const cls = "h-[18px] w-[18px] shrink-0";
  if (id === "ringkasan") return <LayoutDashboard className={cls} />;
  if (id === "keuangan") return <Wallet className={cls} />;
  if (id === "program") return <ClipboardCheck className={cls} />;
  if (id === "unit") return isUsaha ? <Package className={cls} /> : <Building2 className={cls} />;
  return <FileText className={cls} />;
}

function SidebarContent() {
  const { state, dispatch } = useDemo();
  const cfg = CONFIG[state.ctx];
  // Badge mengikuti cakupan peran: Kepala Unit & Staf hanya melihat jumlah di unitnya.
  const view = useDashboardEngine();
  const counts: Partial<Record<ModuleId, number>> = {
    program: view.programs.filter((p) => p.status === "menunggu").length,
    unit: view.units.filter((u) => unitNeedsAttention(state.ctx, u)).length,
  };
  const locked = (id: ModuleId) => state.role === "staf" && (id === "keuangan" || id === "laporan");

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto px-3 py-4">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-400">Modul</p>
      <nav aria-label="Modul dashboard" className="-mt-2 space-y-0.5">
        {MODULE_ORDER.map((id) => {
          const active = state.module === id;
          const count = counts[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: "module", module: id })}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
                active ? "bg-[#EEF5F2] font-semibold text-[#0F4C3A]" : "font-medium text-neutral-600 hover:bg-[#0F4C3A]/[0.04] hover:text-[#1D1D1F]"
              }`}
            >
              <ModuleIcon id={id} isUsaha={state.ctx === "usaha"} />
              <span className="min-w-0 flex-1 truncate">{cfg.modules[id].label}</span>
              {locked(id) ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-label="Akses terbatas" />
              ) : count ? (
                <span
                  className="min-w-5 rounded-full bg-[#B45309]/[0.12] px-1.5 py-0.5 text-center text-[11px] font-bold tabular-nums text-[#92400E]"
                  aria-label={`${count} perlu tindakan`}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-[#EEF5F2] p-4">
        <p className="text-[12.5px] leading-relaxed text-[#2E4A3F]">
          Simulasi interaktif menggunakan data contoh. Seluruh unsur, grafik, dan hak akses dapat dibangun 100% sesuai alur kerja Anda.
        </p>
        <a
          href={DEMO_WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-[#0F4C3A]/15 bg-white text-[13px] font-semibold text-[#0F4C3A] transition-colors hover:bg-[#0F4C3A] hover:text-white"
        >
          <MessageCircle className="h-4 w-4" />
          Konsultasi via WhatsApp
        </a>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { state, dispatch } = useDemo();
  const open = state.drawerOpen;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch({ type: "drawer", open: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  return (
    <>
      {/* Desktop: menempel di kiri, setinggi layar di bawah top bar */}
      <aside className="hidden w-64 shrink-0 border-r border-[rgba(15,76,58,0.08)] bg-white/60 lg:block print:hidden">
        <div className="sticky top-[var(--dd-top)] h-[calc(100dvh-var(--dd-top))]">
          <SidebarContent />
        </div>
      </aside>

      {/* HP & tablet: laci yang bisa dibuka-tutup */}
      <div className={`fixed inset-0 z-50 lg:hidden print:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-black/25 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => dispatch({ type: "drawer", open: false })}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu modul"
          inert={!open}
          className={`absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col bg-[#F8FAF9] shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-[rgba(15,76,58,0.08)] px-4">
            <span className="font-display text-[15px] font-bold text-[#1D1D1F]">Dashboard Monitoring</span>
            <button type="button" onClick={() => dispatch({ type: "drawer", open: false })} className={ICON_BTN} aria-label="Tutup menu">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <SidebarContent />
          </div>
        </aside>
      </div>
    </>
  );
}
