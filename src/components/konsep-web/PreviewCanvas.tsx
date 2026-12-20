"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Info, Lock, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { getTheme, toDomainSlug, type SectionId } from "@/data/webConceptPresets";
import type { WebConceptState } from "@/lib/web-concept/recommendation";
import { SegmentedControl } from "@/components/sections/harga/shared";
import { LiveWebsitePreview, previewContext } from "./LiveWebsitePreview";
import { LiveDashboardPreview } from "./LiveDashboardPreview";
import { themeStyle } from "./shared";

export type PreviewDevice = "desktop" | "mobile";
export type PreviewView = "website" | "dashboard";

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
  /** Tinggi area pratinjau (nilai CSS). */
  height: string;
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
  height,
}: PreviewCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const effectiveView: PreviewView = dashboardAvailable ? view : "website";
  const isDesktop = device === "desktop";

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

  // Kembali ke atas saat perangkat, tampilan, atau bidang berganti.
  useEffect(() => {
    viewportRef.current?.scrollTo({ top: 0 });
  }, [device, effectiveView, state.presetId]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  const mobileWidth = Math.max(260, Math.min(MOBILE_VIRTUAL_WIDTH, availableWidth - PHONE_BEZEL));
  const virtualWidth = isDesktop ? DESKTOP_VIRTUAL_WIDTH : mobileWidth;
  const scale = isDesktop && availableWidth > 0 ? Math.min(1, availableWidth / DESKTOP_VIRTUAL_WIDTH) : 1;

  const navigate = useCallback(
    (id: SectionId) => {
      const target = contentRef.current?.querySelector<HTMLElement>(`[data-kw-section="${id}"]`);
      const viewport = viewportRef.current;
      if (!target || !viewport) return;
      viewport.scrollTo({ top: target.offsetTop * scale, behavior: "smooth" });
    },
    [scale]
  );

  const notify = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3200);
  }, []);

  const theme = getTheme(state.themeId);
  const domain = `https://${toDomainSlug(previewContext(state).nama)}.id`;

  return (
    <div className="space-y-3">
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
          {dashboardAvailable && (
            <SegmentedControl<PreviewView>
              ariaLabel="Jenis tampilan"
              size="sm"
              value={effectiveView}
              onChange={onViewChange}
              options={[
                { value: "website", label: "Tampilan Website" },
                { value: "dashboard", label: "Dashboard Admin" },
              ]}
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
              isDesktop
                ? "h-10 px-3.5 bg-[#F5F5F7] border-b border-slate-200/90"
                : "h-9 px-3 bg-[#F5F5F7] rounded-t-[24px]"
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
              <span className="text-[11px] text-slate-600 truncate tabular-nums">
                {effectiveView === "dashboard" ? `${domain}/admin` : domain}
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
              <div
                className="relative"
                style={{ width: virtualWidth * scale, height: contentHeight * scale || undefined }}
              >
                <div
                  ref={contentRef}
                  className="kw-bg absolute top-0 left-0 origin-top-left flex flex-col"
                  style={{
                    width: virtualWidth,
                    // Isi minimal setinggi viewport agar halaman pendek tidak menyisakan area kosong.
                    minHeight: `calc(${height} / ${scale})`,
                    transform: `scale(${scale})`,
                    ...themeStyle(theme, state.customColor),
                  }}
                >
                  {effectiveView === "dashboard" ? (
                    <LiveDashboardPreview key={state.presetId} state={state} desktop={isDesktop} onNotify={notify} />
                  ) : (
                    <LiveWebsitePreview
                      key={state.presetId}
                      state={state}
                      desktop={isDesktop}
                      logoUrl={logoUrl}
                      onNavigate={navigate}
                      onNotify={notify}
                    />
                  )}
                </div>
              </div>
            </div>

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
