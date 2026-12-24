"use client";

import React, { useState, useSyncExternalStore } from "react";
import "./preview.css";
import { ConceptActions } from "./ConceptActions";
import { ConfiguratorPanel, type ConfigStep } from "./ConfiguratorPanel";
import { PreviewCanvas, type PreviewDevice } from "./PreviewCanvas";
import { MobileConceptStudio } from "./mobile-studio/MobileConceptStudio";
import { StudioOnboarding } from "./StudioOnboarding";
import { useConceptStudio, type ConceptStudio } from "./useConceptStudio";

const PREVIEW_HEIGHT = "max(420px, calc(100svh - 300px))";

// Layar lg (≥1024px): tampilan desktop; di bawahnya editor visual HP.
const LG_QUERY = "(min-width: 1024px)";
function subscribeLg(callback: () => void) {
  const mq = window.matchMedia(LG_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function KonsepWebStudio() {
  // Satu sumber state untuk desktop & HP: pindah ukuran layar tidak menghilangkan rancangan.
  const studio = useConceptStudio();
  const isLg = useSyncExternalStore(
    subscribeLg,
    () => window.matchMedia(LG_QUERY).matches,
    () => true
  );

  return (
    // Satu pembungkus agar jarak antar-blok halaman induk tetap sama seperti sebelumnya.
    <div>
      <div className="hidden lg:block">{isLg && <DesktopStudio studio={studio} />}</div>
      <div className="lg:hidden">{isLg ? <MobileStudioPlaceholder /> : <MobileConceptStudio studio={studio} />}</div>
      <StudioOnboarding layout={isLg ? "desktop" : "mobile"} />
    </div>
  );
}

/** Kerangka editor HP sebelum skrip siap (mencegah tata letak desktop berkedip di HP). */
function MobileStudioPlaceholder() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-[55] flex flex-col bg-[#EEF2F0]">
      <div className="h-12 shrink-0 bg-white border-b border-[#E2EAE6]" />
      <div className="flex-1 flex items-start justify-center p-3 pt-12">
        <div className="w-full max-w-[420px] aspect-[16/10] rounded-xl bg-white border border-[#D8E2DD] animate-pulse" />
      </div>
      <div className="h-[76px] shrink-0 px-4 flex items-center">
        <span className="w-14 h-14 rounded-full bg-[#0F4C3A]/80" />
      </div>
    </div>
  );
}

/** Tampilan desktop (≥1024px) — tata letak dua kolom yang sudah ada. */
function DesktopStudio({ studio }: { studio: ConceptStudio }) {
  const { state, rec, logoUrl, view, setView, dashboardAvailable, panelProps } = studio;
  const [step, setStep] = useState<ConfigStep>(1);
  const [deviceChoice, setDeviceChoice] = useState<PreviewDevice | null>(null);
  const device: PreviewDevice = deviceChoice ?? "desktop";

  return (
    <div className="space-y-4">
      <div className="grid gap-5 lg:grid-cols-[420px_minmax(0,1fr)] xl:grid-cols-[460px_minmax(0,1fr)] lg:items-start">
        {/* Kolom kiri: konfigurator (scroll independen di desktop) */}
        <div
          data-onboarding="step-1"
          className="block lg:sticky lg:top-[86px] lg:max-h-[calc(100vh-102px)] lg:overflow-y-auto soft-scroll lg:pr-1"
        >
          <ConfiguratorPanel {...panelProps} step={step} onStepChange={setStep} />
        </div>

        {/* Kolom kanan: live prototype */}
        <div className="block lg:sticky lg:top-[86px] min-w-0 space-y-3">
          <div data-onboarding="step-2">
            <PreviewCanvas
              state={state}
              logoUrl={logoUrl}
              device={device}
              onDeviceChange={setDeviceChoice}
              view={view}
              onViewChange={setView}
              dashboardAvailable={dashboardAvailable}
              onReset={studio.reset}
              onRestoreModules={() => panelProps.onModulesAction("reset")}
              height={PREVIEW_HEIGHT}
              onDualBlueprintChange={studio.onDualBlueprintChange}
            />
          </div>

          {/* Ringkasan & aksi di bawah pratinjau */}
          <div
            data-onboarding="step-3"
            className="glass-card rounded-2xl p-3.5 flex flex-col xl:flex-row xl:items-center gap-3"
          >
            <div className="min-w-0 xl:w-[220px] shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#5F6662]">Estimasi Paket</p>
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">{rec.packageName}</p>
              <p className="font-display text-base font-bold text-[#0F4C3A] tabular-nums leading-tight">
                {rec.priceLabel}
              </p>
            </div>
            <div className="flex-1 min-w-0">
              <ConceptActions state={state} rec={rec} layout="row" logoUrl={logoUrl} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
