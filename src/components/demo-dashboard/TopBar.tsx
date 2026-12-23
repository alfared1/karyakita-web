"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Crown, Maximize2, Menu, Minimize2, Plus, RotateCcw, Store, UserCog } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { CONFIG, type Ctx, type Role, formatClock } from "./data";
import { useClock, useDemo, useDemoActions } from "./store";
import { ICON_BTN, PRIMARY_BTN, Segmented, Switch } from "./ui";

function Clock({ className = "" }: { className?: string }) {
  const now = useClock();
  return (
    <span className={`tabular-nums text-xs font-medium text-neutral-500 ${className}`} aria-label="Jam WIB">
      {now ? `${formatClock(now)} WIB` : "--.--.-- WIB"}
    </span>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C3A]/[0.07] px-2 py-0.5 text-[10.5px] font-bold tracking-[0.08em] text-[#0F4C3A]">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 motion-safe:animate-ping [animation-duration:2s]" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      LIVE
    </span>
  );
}

export function ContextSwitcher({ className = "" }: { className?: string }) {
  const { state, dispatch } = useDemo();
  return (
    <Segmented<Ctx>
      ariaLabel="Jenis organisasi"
      value={state.ctx}
      onChange={(ctx) => dispatch({ type: "ctx", ctx })}
      className={className}
      options={[
        { value: "lembaga", label: CONFIG.lembaga.switchLabel, icon: <Building2 className="h-3.5 w-3.5" /> },
        { value: "usaha", label: CONFIG.usaha.switchLabel, icon: <Store className="h-3.5 w-3.5" /> },
      ]}
    />
  );
}

export function RoleSwitcher({ className = "" }: { className?: string }) {
  const { state, dispatch } = useDemo();
  return (
    <div className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      <span className="hidden text-[11px] font-medium text-neutral-500 2xl:inline">Hak akses</span>
      <Segmented<Role>
        ariaLabel="Simulasi hak akses"
        size="sm"
        value={state.role}
        onChange={(role) => dispatch({ type: "role", role })}
        options={[
          { value: "pimpinan", label: "Pimpinan", icon: <Crown className="hidden h-3.5 w-3.5 sm:block" /> },
          { value: "staf", label: "Staf Admin", icon: <UserCog className="hidden h-3.5 w-3.5 sm:block" /> },
        ]}
      />
    </div>
  );
}

export function AutoLiveSwitch() {
  const { state, dispatch } = useDemo();
  return <Switch label="Auto-Live" checked={state.autoLive} onChange={(on) => dispatch({ type: "autoLive", on })} />;
}

const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};
const fullscreenSnapshot = () => Boolean(document.fullscreenElement);
const fullscreenServer = () => false;

export function FullscreenButton({ className = "" }: { className?: string }) {
  const active = useSyncExternalStore(subscribeFullscreen, fullscreenSnapshot, fullscreenServer);
  const { showToast } = useToast();
  const toggle = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    if (!document.fullscreenEnabled) {
      showToast("Browser ini belum mendukung mode layar penuh", "error");
      return;
    }
    document.documentElement.requestFullscreen().catch(() => showToast("Mode layar penuh tidak dapat dibuka", "error"));
  };
  const label = active ? "Keluar dari mode layar penuh" : "Mode Layar Penuh / TV";
  return (
    <button type="button" onClick={toggle} className={`${ICON_BTN} ${className}`} aria-label={label} title={label}>
      {active ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
    </button>
  );
}

export function ResetButton({ className = "" }: { className?: string }) {
  const { reset } = useDemoActions();
  return (
    <button type="button" onClick={reset} className={`${ICON_BTN} ${className}`} aria-label="Reset Demo" title="Reset Demo">
      <RotateCcw className="h-4 w-4" />
    </button>
  );
}

function InputButton() {
  const { dispatch } = useDemo();
  return (
    <button
      type="button"
      onClick={() => dispatch({ type: "input", open: true })}
      className={`${PRIMARY_BTN} h-9 w-9 text-[13px] md:w-auto md:px-3.5`}
      aria-label="Input Data"
    >
      <Plus className="h-4 w-4" />
      <span className="hidden md:inline">Input Data</span>
    </button>
  );
}

export function TopBar({ headerRef }: { headerRef: React.Ref<HTMLElement> }) {
  const { dispatch } = useDemo();
  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-[rgba(15,76,58,0.08)] bg-[#F8FAF9]/85 backdrop-blur-md print:hidden"
    >
      <div className="flex h-14 items-center gap-2 px-3 sm:px-5 md:gap-3">
        <Link
          href="/"
          aria-label="Kembali ke KaryaKita"
          title="Kembali ke KaryaKita"
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-1.5 text-[13px] font-medium text-neutral-500 transition-colors hover:bg-[#0F4C3A]/[0.06] hover:text-[#0F4C3A] sm:px-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Beranda</span>
        </Link>
        <span aria-hidden="true" className="hidden h-5 w-px bg-neutral-200 sm:block" />
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#0F4C3A] font-display text-[15px] font-extrabold text-white"
          >
            K
          </span>
          <div className="min-w-0 leading-tight md:flex md:items-center md:gap-3">
            <p className="truncate font-display text-[14.5px] font-bold tracking-tight text-[#1D1D1F]">Dashboard Monitoring</p>
            <div className="flex items-center gap-2">
              <LiveBadge />
              <Clock className="text-[11px] md:text-xs" />
            </div>
          </div>
        </div>

        <div className="hidden flex-1 justify-center min-[1400px]:flex">
          <ContextSwitcher />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <div className="hidden items-center gap-2 min-[1400px]:flex">
            <RoleSwitcher />
            <AutoLiveSwitch />
          </div>
          <InputButton />
          <div className="hidden items-center gap-1.5 md:flex">
            <FullscreenButton />
            <ResetButton />
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: "drawer", open: true })}
            className={`${ICON_BTN} lg:hidden`}
            aria-label="Buka menu modul"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 px-3 pb-2.5 sm:px-5 min-[1400px]:hidden">
        <ContextSwitcher className="w-full md:w-auto" />
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <RoleSwitcher />
          <AutoLiveSwitch />
        </div>
      </div>
    </header>
  );
}

/** Baris kontrol untuk HP: hak akses, Auto-Live, layar penuh, reset. Tidak ikut menempel di atas. */
export function MobileControls() {
  return (
    <div className="flex items-center gap-1.5 md:hidden print:hidden">
      <RoleSwitcher />
      <AutoLiveSwitch />
      <div className="ml-auto flex items-center">
        <div className="hidden min-[400px]:flex">
          <FullscreenButton />
        </div>
        <ResetButton />
      </div>
    </div>
  );
}
