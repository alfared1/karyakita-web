"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Info, Layers, LayoutTemplate, Lock, MessageCircle, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { toDomainSlug } from "@/data/webConceptPresets";
import { activeAppModules, isDualPortal, shellModeLabel, type AppModuleId } from "@/data/webConceptShells";
import { activeSectionIds, type WebConceptState } from "@/lib/web-concept/recommendation";
import { previewLook } from "@/lib/web-concept/previewTokens";
import { SegmentedControl } from "@/components/sections/harga/shared";
import { LiveDashboardPreview } from "./LiveDashboardPreview";
import { CompanyProfileShell } from "./shells/CompanyProfileShell";
import { DashboardAppShell, type AppView } from "./shells/DashboardAppShell";
import { DualPortalHubShell, DualPortalPublicShell } from "./shells/DualPortalShell";
import { DualBlueprintPicker } from "./DualBlueprintPicker";
import type { DualBlueprintId } from "@/data/webConceptDualPortal";
import { EnterpriseCatalogShell } from "./shells/EnterpriseCatalogShell";
import { LandingPageShell } from "./shells/LandingPageShell";
import { PortalLembagaShell } from "./shells/PortalLembagaShell";
import { formatWa, previewContext, type ShellProps } from "./shells/previewKit";

export type PreviewDevice = "desktop" | "mobile";
export type PreviewView = "website" | "dashboard";
type ShellKind = "landing" | "company" | "portal" | "app" | "enterprise" | "cms" | "dualpublic" | "dualhub";

const DESKTOP_VIRTUAL_WIDTH = 1024;
const MOBILE_VIRTUAL_WIDTH = 375;
/** Tebal bingkai ponsel di kiri + kanan. */
const PHONE_BEZEL = 20;

interface PreviewCanvasProps {
  state: WebConceptState;
  logoUrl: string | null;
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  view: PreviewView;
  onViewChange: (view: PreviewView) => void;
  dashboardAvailable: boolean;
  onReset: () => void;
  /** Aktifkan kembali modul bawaan tipe saat ini (dari empty state). */
  onRestoreModules: () => void;
  /** Tinggi area pratinjau (nilai CSS). */
  height: string;
  /** Dual-Portal: ganti Blueprint alur kerja (null = otomatis dari bidang usaha). */
  onDualBlueprintChange?: (id: DualBlueprintId | null) => void;
}

const ADMIN_APP_MODULES: AppModuleId[] = ["ringkasan", "data", "laporan", "tim", "pengaturan"];

function initialPath(kind: ShellKind, appView: AppView, firstMenu: AppModuleId | undefined): string {
  if (kind === "app") return appView === "login" ? "/login" : firstMenu ? `/app/${firstMenu}` : "/app";
  if (kind === "enterprise") return "/katalog";
  if (kind === "cms") return "/admin";
  if (kind === "dualhub") return "/hub";
  return "/";
}

export function PreviewCanvas({
  state,
  logoUrl,
  device,
  onDeviceChange,
  view,
  onViewChange,
  dashboardAvailable,
  onReset,
  onRestoreModules,
  height,
  onDualBlueprintChange,
}: PreviewCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [appView, setAppView] = useState<AppView>("dashboard");

  const isApp = state.archetypeId === "webapp";
  const effectiveView: PreviewView = !isApp && dashboardAvailable ? view : "website";
  const adminIsApp = state.archetypeId === "enterprise" || state.addons.includes("login");
  const dual = isDualPortal(state.archetypeId);
  const kind: ShellKind = dual
    ? effectiveView === "dashboard"
      ? "dualhub"
      : "dualpublic"
    : state.archetypeId === "webapp"
      ? "app"
      : effectiveView === "dashboard"
        ? adminIsApp
          ? "app"
          : "cms"
        : (state.archetypeId as Exclude<ShellKind, "app" | "cms" | "dualpublic" | "dualhub">);
  const appModuleIds = isApp ? activeAppModules(state.appModules) : ADMIN_APP_MODULES;
  const firstMenu = appModuleIds.find((id) => id !== "login");
  const blocks = activeSectionIds(state);
  const loginAvailable = isApp && appModuleIds.includes("login");
  const effectiveAppView: AppView = loginAvailable ? appView : "dashboard";
  const isDesktop = device === "desktop";
  const shellKey = `${kind}-${state.archetypeId}-${state.presetId}`;

  // Path di bilah alamat; kembali ke halaman utama setiap kali shell berganti.
  const [path, setPath] = useState(() => initialPath(kind, effectiveAppView, firstMenu));
  const [pathKey, setPathKey] = useState(shellKey);
  if (pathKey !== shellKey) {
    setPathKey(shellKey);
    setPath(initialPath(kind, effectiveAppView, firstMenu));
  }

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(([entry]) => setAvailableWidth(Math.floor(entry.contentRect.width)));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const ro = new ResizeObserver(([entry]) => setContentHeight(Math.ceil(entry.contentRect.height)));
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  // Kembali ke atas saat perangkat, tampilan, bidang, atau tipe berganti.
  useEffect(() => {
    viewportRef.current?.scrollTo({ top: 0 });
  }, [device, effectiveView, state.presetId, state.archetypeId, effectiveAppView]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  const mobileWidth = Math.max(260, Math.min(MOBILE_VIRTUAL_WIDTH, availableWidth - PHONE_BEZEL));
  const virtualWidth = isDesktop ? DESKTOP_VIRTUAL_WIDTH : mobileWidth;
  const scale = isDesktop && availableWidth > 0 ? Math.min(1, availableWidth / DESKTOP_VIRTUAL_WIDTH) : 1;

  const scrollTo = useCallback(
    (id: string) => {
      const target =
        contentRef.current?.querySelector<HTMLElement>(`[data-kw-section="${id}"]`) ??
        contentRef.current?.querySelector<HTMLElement>(`[data-kw-anchor="${id}"]`);
      const viewport = viewportRef.current;
      if (!target || !viewport) return;
      viewport.scrollTo({ top: target.offsetTop * scale, behavior: "smooth" });
    },
    [scale]
  );
  const scrollTop = useCallback(() => viewportRef.current?.scrollTo({ top: 0 }), []);

  const notify = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3200);
  }, []);

  const changeAppView = (next: AppView) => {
    setAppView(next);
    setPath(initialPath("app", next, firstMenu));
  };

  const look = previewLook(state);
  const domain = `https://${toDomainSlug(previewContext(state).nama)}.id`;
  const modeLabel = shellModeLabel(state.archetypeId, blocks, state.presetId, !isApp && effectiveView === "dashboard");
  // Empty state: semua modul tipe ini dimatikan (tidak berlaku untuk panel admin).
  const noModules = isApp ? appModuleIds.length === 0 : kind !== "cms" && kind !== "app" && kind !== "dualhub" && blocks.length === 0;
  // Menu dashboard yang dimatikan tidak lagi tampil di bilah alamat.
  const appPathMenu = path.startsWith("/app/") ? (path.slice(5) as AppModuleId) : null;
  const displayPath =
    kind === "app" && appPathMenu && !appModuleIds.includes(appPathMenu) ? (firstMenu ? `/app/${firstMenu}` : "/app") : path;
  const showFloatingWa = kind === "landing" && blocks.includes("floatwa") && !noModules;

  const shellProps: ShellProps = {
    state,
    desktop: isDesktop,
    logoUrl,
    onNotify: notify,
    onScrollTo: scrollTo,
    onScrollTop: scrollTop,
    onPathChange: setPath,
  };

  return (
    <div className="space-y-3">
      {dual && onDualBlueprintChange && <DualBlueprintPicker state={state} onChange={onDualBlueprintChange} variant="desktop" />}
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<PreviewDevice>
            ariaLabel="Ukuran pratinjau"
            size="sm"
            value={device}
            onChange={onDeviceChange}
            options={[
              { value: "desktop", label: <><Monitor className="w-3.5 h-3.5" /> Desktop</> },
              { value: "mobile", label: <><Smartphone className="w-3.5 h-3.5" /> Mobile</> },
            ]}
          />
          {isApp
            ? loginAvailable && (
                <SegmentedControl<AppView>
                  ariaLabel="Layar aplikasi"
                  size="sm"
                  value={effectiveAppView}
                  onChange={changeAppView}
                  options={[
                    { value: "dashboard", label: "Dashboard Utama" },
                    { value: "login", label: "Halaman Login Staf" },
                  ]}
                />
              )
            : dashboardAvailable && (
                <SegmentedControl<PreviewView>
                  ariaLabel="Jenis tampilan"
                  size="sm"
                  value={effectiveView}
                  onChange={onViewChange}
                  options={
                    dual
                      ? [
                          { value: "website", label: "Tampilan Website Publik" },
                          { value: "dashboard", label: "Tampilan Panel Hub Internal" },
                        ]
                      : [
                          { value: "website", label: "Tampilan Website" },
                          { value: "dashboard", label: "Dashboard Admin" },
                        ]
                  }
                />
              )}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-white/80 hover:bg-white border border-slate-200/80 text-xs font-semibold text-[#1D1D1F] apple-press cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Contoh
        </button>
      </div>

      {/* Label mode pratinjau */}
      <p
        key={modeLabel}
        data-kw-mode-label
        className="kw-shell-enter inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F4C3A]/[0.07] text-[#0F4C3A] text-[11px] font-semibold"
      >
        <Layers className="w-3.5 h-3.5 shrink-0" />
        Mode Pratinjau: {modeLabel}
      </p>

      {/* Bingkai */}
      <div ref={wrapRef} className="w-full">
        <div
          className={
            isDesktop
              ? "rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-[0_18px_50px_rgba(15,76,58,0.12)]"
              : "mx-auto rounded-[34px] p-[10px] bg-[#1D1D1F] shadow-[0_18px_50px_rgba(15,76,58,0.18)]"
          }
          style={isDesktop ? undefined : { width: mobileWidth + PHONE_BEZEL }}
        >
          {/* Bilah alamat */}
          <div
            className={`flex items-center gap-2 ${
              isDesktop ? "h-10 px-3.5 bg-[#F5F5F7] border-b border-slate-200/90" : "h-9 px-3 bg-[#F5F5F7] rounded-t-[24px]"
            }`}
          >
            {isDesktop && (
              <span className="flex gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
              </span>
            )}
            <span className="flex-1 min-w-0 mx-auto max-w-md h-6 rounded-md bg-white border border-slate-200/80 flex items-center justify-center gap-1.5 px-2">
              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
              <span data-kw-address className="text-[11px] text-slate-600 truncate tabular-nums">
                {domain}
                {displayPath === "/" ? "" : displayPath}
              </span>
            </span>
          </div>

          {/* Viewport berskala */}
          <div className={`relative ${isDesktop ? "" : "rounded-b-[24px] overflow-hidden"}`}>
            <div
              ref={viewportRef}
              className="overflow-y-auto overflow-x-hidden overscroll-contain bg-white"
              style={{ height }}
              aria-label="Pratinjau prototype website"
            >
              <div className="relative" style={{ width: virtualWidth * scale, height: contentHeight * scale || undefined }}>
                <div
                  ref={contentRef}
                  {...look.attrs}
                  className="kw-canvas absolute top-0 left-0 origin-top-left flex flex-col"
                  style={{
                    width: virtualWidth,
                    // Isi minimal setinggi viewport agar halaman pendek tidak menyisakan area kosong.
                    minHeight: `calc(${height} / ${scale})`,
                    transform: `scale(${scale})`,
                    ...look.vars,
                  }}
                >
                  <div key={shellKey} data-kw-shell={kind} className="kw-shell-enter flex-1 flex flex-col">
                    {kind === "landing" && <LandingPageShell {...shellProps} />}
                    {kind === "company" && <CompanyProfileShell {...shellProps} />}
                    {kind === "portal" && <PortalLembagaShell {...shellProps} />}
                    {kind === "enterprise" && <EnterpriseCatalogShell {...shellProps} />}
                    {kind === "app" && (
                      <DashboardAppShell
                        {...shellProps}
                        appView={isApp ? effectiveAppView : "dashboard"}
                        onAppViewChange={changeAppView}
                        modules={appModuleIds}
                      />
                    )}
                    {kind === "cms" && <LiveDashboardPreview state={state} desktop={isDesktop} onNotify={notify} />}
                    {kind === "dualpublic" && <DualPortalPublicShell {...shellProps} />}
                    {kind === "dualhub" && <DualPortalHubShell {...shellProps} />}
                  </div>
                </div>
              </div>
            </div>

            {/* Tombol WhatsApp melayang (khusus Landing Page) */}
            {noModules && (
              <div
                data-kw-empty
                className="absolute inset-0 z-20 bg-[#F5F5F7] flex items-center justify-center p-5"
              >
                <div className="kw-shell-enter max-w-[340px] w-full rounded-3xl bg-white border border-slate-200/80 shadow-[0_12px_32px_rgba(15,76,58,0.08)] p-6 text-center">
                  <span className="mx-auto w-12 h-12 rounded-2xl bg-[#0F4C3A]/[0.07] text-[#0F4C3A] flex items-center justify-center">
                    <LayoutTemplate className="w-6 h-6" />
                  </span>
                  <p className="font-display text-[15px] font-bold text-[#1D1D1F] mt-4">Belum ada modul aktif</p>
                  <p className="text-xs text-[#5F6662] leading-relaxed mt-1.5">
                    Pilih modul di panel kiri untuk mulai merancang tampilan.
                  </p>
                  <button
                    type="button"
                    onClick={onRestoreModules}
                    className="mt-4 w-full min-h-[44px] rounded-full bg-[#0F4C3A] text-white text-xs font-semibold apple-press cursor-pointer"
                  >
                    Aktifkan Modul Bawaan
                  </button>
                </div>
              </div>
            )}

            {showFloatingWa && (
              <div className="absolute right-3 transition-[bottom] duration-200" {...look.attrs} style={{ ...look.vars, bottom: notice ? 76 : 14 }}>
                <button
                  type="button"
                  data-kw-floating-wa
                  onClick={() => notify(`Di website asli, tombol melayang ini membuka WhatsApp di nomor ${formatWa(state.waNumber)}.`)}
                  className="kw-primary kw-btn h-11 px-4 inline-flex items-center gap-1.5 text-[13px] font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.22)] cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Chat WhatsApp
                </button>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="absolute left-3 right-3 bottom-3 mx-auto max-w-sm rounded-2xl bg-[#1D1D1F]/90 backdrop-blur text-white text-xs leading-relaxed px-3.5 py-2.5 flex items-start gap-2 shadow-lg"
              >
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
                <span>{notice}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
