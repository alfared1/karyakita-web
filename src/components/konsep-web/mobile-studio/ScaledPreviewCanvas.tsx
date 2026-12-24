"use client";

import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Info, LayoutTemplate, Lock, MessageCircle } from "lucide-react";
import { toDomainSlug, type SectionId } from "@/data/webConceptPresets";
import { activeAppModules, isDualPortal, type AppModuleId } from "@/data/webConceptShells";
import { activeSectionIds, type WebConceptState } from "@/lib/web-concept/recommendation";
import { previewLook } from "@/lib/web-concept/previewTokens";
import { LiveDashboardPreview } from "../LiveDashboardPreview";
import type { PreviewView } from "../PreviewCanvas";
import { CompanyProfileShell } from "../shells/CompanyProfileShell";
import { DashboardAppShell, type AppView } from "../shells/DashboardAppShell";
import { DualPortalHubShell, DualPortalPublicShell } from "../shells/DualPortalShell";
import { EnterpriseCatalogShell } from "../shells/EnterpriseCatalogShell";
import { LandingPageShell } from "../shells/LandingPageShell";
import { PortalLembagaShell } from "../shells/PortalLembagaShell";
import { formatWa, previewContext, type ShellProps } from "../shells/previewKit";
import { SectionLabels, SelectableSection, type SectionRect } from "./SelectableSection";

export type MobilePreviewMode = "desktop" | "mobile";
export type CanvasZoom = "fit" | "actual";
type ShellKind = "landing" | "company" | "portal" | "app" | "enterprise" | "cms" | "dualpublic" | "dualhub";

/** Lebar laptop virtual untuk mode Laptop di HP. */
export const LAPTOP_WIDTH = 1280;
export const PHONE_WIDTH = 375;
/** Jarak tepi kanvas ke bingkai (kiri + kanan). */
const GUTTER = 24;
const ADMIN_APP_MODULES: AppModuleId[] = ["ringkasan", "data", "laporan", "tim", "pengaturan"];

export interface CanvasApi {
  /** Gulir kanvas ke seksi tertentu. */
  jumpTo: (id: SectionId) => void;
  /** Posisikan seksi terpilih di tengah ruang kanvas yang terlihat. */
  centerSelected: () => void;
}

interface ScaledPreviewCanvasProps {
  state: WebConceptState;
  logoUrl: string | null;
  view: PreviewView;
  dashboardAvailable: boolean;
  mode: MobilePreviewMode;
  zoom: CanvasZoom;
  /** Mode editor: ketukan memilih seksi (bukan menjalankan tombol prototype). */
  editing: boolean;
  selected: SectionId | null;
  onSelect: (id: SectionId | null) => void;
  showLabels: boolean;
  /** Tombol aksi melayang di atas seksi terpilih. */
  actionPill?: React.ReactNode;
  /** Urutan seksi yang tampil di kanvas + seksi yang sedang terlihat. */
  onSectionsChange: (ids: SectionId[]) => void;
  onActiveIndexChange: (index: number) => void;
  onRestoreModules: () => void;
  apiRef: React.Ref<CanvasApi>;
  /** Slot kontrol kecil di atas kanvas (zoom, jenis tampilan). */
  topControls?: React.ReactNode;
}

function resolveKind(state: WebConceptState, view: PreviewView, dashboardAvailable: boolean) {
  const isApp = state.archetypeId === "webapp";
  const effectiveView: PreviewView = !isApp && dashboardAvailable ? view : "website";
  const adminIsApp = state.archetypeId === "enterprise" || state.addons.includes("login");
  const kind: ShellKind = isDualPortal(state.archetypeId)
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
  return { isApp, kind };
}

export function ScaledPreviewCanvas({
  state,
  logoUrl,
  view,
  dashboardAvailable,
  mode,
  zoom,
  editing,
  selected,
  onSelect,
  showLabels,
  actionPill,
  onSectionsChange,
  onActiveIndexChange,
  onRestoreModules,
  apiRef,
  topControls,
}: ScaledPreviewCanvasProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rectsRef = useRef<SectionRect[]>([]);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [rects, setRects] = useState<SectionRect[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [appView, setAppView] = useState<AppView>("dashboard");
  const [path, setPath] = useState("/");

  const { isApp, kind } = resolveKind(state, view, dashboardAvailable);
  const appModuleIds = isApp ? activeAppModules(state.appModules) : ADMIN_APP_MODULES;
  const loginAvailable = isApp && appModuleIds.includes("login");
  const effectiveAppView: AppView = loginAvailable ? appView : "dashboard";
  const blocks = activeSectionIds(state);
  const desktop = mode === "desktop";
  const selectable = kind !== "app" && kind !== "cms" && kind !== "dualhub";
  const noModules = isApp ? appModuleIds.length === 0 : selectable && blocks.length === 0;

  const virtualWidth = desktop ? LAPTOP_WIDTH : PHONE_WIDTH;
  const fitScale = containerWidth > 0 ? Math.min((containerWidth - GUTTER) / virtualWidth, 1) : 0;
  const scale = zoom === "actual" ? 1 : fitScale;
  const frameWidth = Math.round(virtualWidth * scale);
  const look = previewLook(state);
  const domain = `${toDomainSlug(previewContext(state).nama)}.id`;

  // Lebar ruang kerja → skala otomatis.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setContainerWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Ukur posisi setiap seksi (dalam piksel layar, sudah terskala). */
  const measure = useCallback(() => {
    const box = boxRef.current;
    const content = contentRef.current;
    const scroller = scrollRef.current;
    if (!box || !content || !scroller) return;
    const boxRect = box.getBoundingClientRect();
    const docOffset = boxRect.top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    const seen = new Set<string>();
    const next: SectionRect[] = [];
    content.querySelectorAll<HTMLElement>("[data-kw-section]").forEach((el) => {
      const id = el.dataset.kwSection as SectionId;
      if (!id || seen.has(id)) return;
      const r = el.getBoundingClientRect();
      if (r.height < 2) return;
      seen.add(id);
      const top = r.top - boxRect.top;
      next.push({
        id,
        top,
        left: r.left - boxRect.left,
        width: r.width,
        height: r.height,
        docTop: docOffset + top,
      });
    });
    next.sort((a, b) => a.top - b.top);
    rectsRef.current = next;
    setRects(next);
    onSectionsChange(next.map((r) => r.id));
  }, [onSectionsChange]);

  // Tinggi konten (untuk wadah gulir) + ukur ulang saat konten berubah ukuran.
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const ro = new ResizeObserver(([entry]) => {
      setContentHeight(Math.ceil(entry.contentRect.height));
      requestAnimationFrame(measure);
    });
    ro.observe(content);
    return () => ro.disconnect();
  }, [measure]);

  // Ukur ulang setelah perubahan konsep / skala / mode.
  useEffect(() => {
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [measure, state, scale, mode, kind, effectiveAppView]);

  // Kembali ke atas saat bidang, tipe, atau mode berganti.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [state.presetId, state.archetypeId, mode, kind]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  const updateActive = useCallback(() => {
    const scroller = scrollRef.current;
    const list = rectsRef.current;
    if (!scroller || !list.length) return;
    // Seksi aktif = seksi yang berada di bagian atas area terlihat; di dasar gulir = seksi terakhir.
    const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2 && scroller.scrollTop > 0;
    const probe = scroller.scrollTop + 84;
    let index = 0;
    list.forEach((r, i) => {
      if (r.docTop <= probe) index = i;
    });
    if (atBottom) index = list.length - 1;
    onActiveIndexChange(index);
  }, [onActiveIndexChange]);

  useEffect(() => {
    updateActive();
  }, [rects, updateActive]);

  const jumpTo = useCallback(
    (id: SectionId) => {
      const scroller = scrollRef.current;
      const index = rectsRef.current.findIndex((r) => r.id === id);
      if (scroller && index < 0) {
        // Penanda gulir di luar modul (mis. artikel & QRIS Dual-Portal).
        const anchor = contentRef.current?.querySelector<HTMLElement>(`[data-kw-anchor="${id}"]`);
        const box = boxRef.current;
        if (anchor && box) {
          const top = anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
          scroller.scrollTo({ top: Math.max(0, top - 12), behavior: "smooth" });
        }
        return;
      }
      if (!scroller || index < 0) return;
      // Halaman pendek yang tidak perlu digulir tetap menunjukkan seksi tujuan.
      onActiveIndexChange(index);
      scroller.scrollTo({
        top: Math.max(0, rectsRef.current[index].docTop - 12),
        behavior: "smooth",
      });
    },
    [onActiveIndexChange]
  );

  const centerSelected = useCallback(() => {
    const scroller = scrollRef.current;
    const target = rectsRef.current.find((r) => r.id === selected);
    if (!scroller || !target) return;
    const room = scroller.clientHeight;
    // Sisakan ruang untuk tombol aksi melayang di atas seksi.
    const top = target.height + 56 > room ? target.docTop - 52 : target.docTop + target.height / 2 - room / 2 - 20;
    const left = Math.max(0, target.left + target.width / 2 - scroller.clientWidth / 2);
    scroller.scrollTo({
      top: Math.max(0, top),
      left: zoom === "actual" ? left : 0,
      behavior: "smooth",
    });
  }, [selected, zoom]);

  useImperativeHandle(apiRef, () => ({ jumpTo, centerSelected }), [jumpTo, centerSelected]);

  const notify = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3200);
  }, []);

  const shellProps: ShellProps = {
    state,
    desktop,
    logoUrl,
    onNotify: notify,
    onScrollTo: (id: string) => jumpTo(id as SectionId),
    onScrollTop: () => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }),
    onPathChange: setPath,
  };

  /** Mode editor: ketukan memilih seksi, tidak menjalankan tombol di dalam prototype. */
  const handleTapCapture = (e: React.MouseEvent) => {
    if (!editing || !selectable) return;
    e.preventDefault();
    e.stopPropagation();
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-kw-section]");
    onSelect(el ? ((el.dataset.kwSection as SectionId) ?? null) : null);
  };

  const selectedRect = selected ? (rects.find((r) => r.id === selected) ?? null) : null;
  const showFloatingWa = !editing && kind === "landing" && blocks.includes("floatwa") && !noModules;
  const shellKey = `${kind}-${state.archetypeId}-${state.presetId}`;
  const addressPath =
    kind === "app" ? (effectiveAppView === "login" ? "/login" : "/app") : kind === "cms" ? "/admin" : kind === "dualhub" ? "/hub" : path;

  return (
    <div className="relative h-full w-full">
      <div
        ref={scrollRef}
        data-kw-mobile-canvas
        data-onboarding="step-2"
        onScroll={updateActive}
        onClick={(e) => {
          // Ketuk ruang kerja abu-abu di luar bingkai → batalkan pilihan.
          if (editing && !(e.target as HTMLElement).closest("[data-kw-frame]")) onSelect(null);
        }}
        className="absolute inset-0 overflow-auto overscroll-contain soft-scroll"
      >
        <div
          className="flex justify-center px-3 pt-12 pb-6"
          style={{ minWidth: frameWidth + GUTTER, minHeight: "100%" }}
        >
          <div
            data-kw-frame
            className={
              desktop
                ? "shrink-0 self-start rounded-xl overflow-hidden bg-white border border-[#D8E2DD] shadow-[0_14px_40px_rgba(15,76,58,0.12)]"
                : "shrink-0 self-start rounded-[28px] overflow-hidden border border-[#D8E2DD] bg-white shadow-xl"
            }
            // Disembunyikan sampai lebar ruang kerja terukur (elemen tetap ada agar tinggi konten terukur).
            style={{
              width: frameWidth + 2,
              visibility: fitScale > 0 ? "visible" : "hidden",
            }}
          >
            {/* Bilah browser bergaya macOS / bilah atas ponsel */}
            <div
              className={`flex items-center gap-2 bg-[#F1F5F3] border-b border-[#E2EAE6] ${
                desktop ? "h-7 px-2.5" : "h-8 px-4 justify-center"
              }`}
            >
              {desktop && (
                <span className="flex gap-1 shrink-0" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
                  <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
                  <span className="w-2 h-2 rounded-full bg-[#28C840]" />
                </span>
              )}
              <span className="flex-1 min-w-0 max-w-[260px] mx-auto h-[18px] rounded-md bg-white border border-[#E2EAE6] flex items-center justify-center gap-1 px-1.5">
                <Lock className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                <span data-kw-address className="text-[10px] text-slate-600 truncate tabular-nums">
                  {domain}
                  {addressPath === "/" ? "" : addressPath}
                </span>
              </span>
            </div>

            {/* Kotak berskala: isi prototype + lapisan pilihan */}
            <div
              ref={boxRef}
              className="relative overflow-hidden"
              style={{
                width: frameWidth,
                height: Math.max(contentHeight * scale, 120),
              }}
            >
              <div
                ref={contentRef}
                {...look.attrs}
                onClickCapture={handleTapCapture}
                className="kw-canvas absolute top-0 left-0 flex flex-col"
                style={{
                  width: virtualWidth,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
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
                      onAppViewChange={setAppView}
                      modules={appModuleIds}
                    />
                  )}
                  {kind === "cms" && <LiveDashboardPreview state={state} desktop={desktop} onNotify={notify} />}
                  {kind === "dualpublic" && <DualPortalPublicShell {...shellProps} />}
                  {kind === "dualhub" && <DualPortalHubShell {...shellProps} />}
                </div>
              </div>

              {editing && showLabels && selectable && (
                <SectionLabels rects={rects} scope={state} selected={selected} />
              )}
              {editing && selectedRect && <SelectableSection rect={selectedRect} boxWidth={frameWidth} />}

              {noModules && (
                <div data-kw-empty className="absolute inset-0 z-20 bg-[#F5F5F7] flex items-start justify-center p-4">
                  <div className="max-w-[300px] w-full rounded-3xl bg-white border border-slate-200/80 p-5 text-center mt-4">
                    <span className="mx-auto w-11 h-11 rounded-2xl bg-[#0F4C3A]/[0.07] text-[#0F4C3A] flex items-center justify-center">
                      <LayoutTemplate className="w-5 h-5" />
                    </span>
                    <p className="font-display text-sm font-bold text-[#1D1D1F] mt-3">Belum ada modul aktif</p>
                    <button
                      type="button"
                      onClick={onRestoreModules}
                      className="mt-3 w-full min-h-[44px] rounded-full bg-[#0F4C3A] text-white text-xs font-semibold apple-press cursor-pointer"
                    >
                      Aktifkan Modul Bawaan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tombol aksi melayang ikut bergulir bersama seksi terpilih */}
        {editing && selectedRect && actionPill && (
          <ActionPillAnchor rect={selectedRect} boxRef={boxRef} scrollRef={scrollRef}>
            {actionPill}
          </ActionPillAnchor>
        )}
      </div>

      {topControls && (
        <div className="pointer-events-none absolute top-2 inset-x-2 z-20 flex items-start justify-between gap-2">
          {topControls}
        </div>
      )}

      {showFloatingWa && (
        <div className="absolute right-3 bottom-3 z-20" {...look.attrs} style={look.vars}>
          <button
            type="button"
            data-kw-floating-wa
            onClick={() =>
              notify(`Di website asli, tombol melayang ini membuka WhatsApp di nomor ${formatWa(state.waNumber)}.`)
            }
            className="kw-primary kw-btn h-10 px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.22)] cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> Chat WhatsApp
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="absolute left-3 right-3 bottom-16 z-30 mx-auto max-w-sm rounded-2xl bg-[#1D1D1F]/90 backdrop-blur text-white text-xs leading-relaxed px-3.5 py-2.5 flex items-start gap-2 shadow-lg"
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}

/** Menempatkan tombol aksi tepat di atas seksi terpilih (koordinat gulir kanvas). */
function ActionPillAnchor({
  rect,
  boxRef,
  scrollRef,
  children,
}: {
  rect: SectionRect;
  boxRef: React.RefObject<HTMLDivElement | null>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const scroller = scrollRef.current;
    if (!box || !scroller) return;
    const place = () => {
      const b = box.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      const boxLeft = b.left - s.left + scroller.scrollLeft;
      const center = boxLeft + rect.left + rect.width / 2;
      // Tetap di area yang terlihat secara horizontal.
      const minX = scroller.scrollLeft + 110;
      const maxX = scroller.scrollLeft + scroller.clientWidth - 110;
      setPos({
        top: Math.max(6, rect.docTop - 50),
        left: Math.min(Math.max(center, minX), Math.max(minX, maxX)),
      });
    };
    const id = requestAnimationFrame(place);
    scroller.addEventListener("scroll", place, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      scroller.removeEventListener("scroll", place);
    };
  }, [rect, boxRef, scrollRef]);

  if (!pos) return null;
  return (
    <div className="absolute z-20 -translate-x-1/2" style={{ top: pos.top, left: pos.left }}>
      {children}
    </div>
  );
}
