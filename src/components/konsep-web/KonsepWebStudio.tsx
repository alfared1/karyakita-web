"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Eye, SlidersHorizontal } from "lucide-react";
import {
  ALL_SECTION_IDS,
  getPreset,
  type AddonId,
  type ArchetypeId,
  type SectionId,
} from "@/data/webConceptPresets";
import {
  SHELL_MODULE_IDS,
  defaultAppModules,
  defaultSectionIds,
  type AppModuleId,
} from "@/data/webConceptShells";
import {
  calculateWebRecommendation,
  type ConceptReference,
  type WebConceptState,
} from "@/lib/web-concept/recommendation";
import { ConceptActions } from "./ConceptActions";
import { ConfiguratorPanel, type ConfigStep } from "./ConfiguratorPanel";
import { PreviewCanvas, type PreviewDevice, type PreviewView } from "./PreviewCanvas";

const DEFAULT_PRESET_ID = "kuliner";
const PREVIEW_HEIGHT = "max(420px, calc(100svh - 300px))";

function sectionsFor(archetypeId: ArchetypeId, order: SectionId[] = ALL_SECTION_IDS) {
  const defaults = defaultSectionIds(archetypeId);
  return order.map((id) => ({ id, enabled: defaults.includes(id) }));
}

/** Tukar posisi dengan tetangga terdekat yang terlihat (modul yang tersedia untuk tipe ini). */
function moveAmong<T extends { id: string }>(list: T[], id: string, direction: -1 | 1, visible: (id: string) => boolean): T[] {
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return list;
  let j = i + direction;
  while (j >= 0 && j < list.length && !visible(list[j].id)) j += direction;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function initialState(presetId: string): WebConceptState {
  const preset = getPreset(presetId);
  return {
    presetId: preset.id,
    customField: "",
    businessName: "",
    tagline: "",
    city: "",
    waNumber: "",
    archetypeId: preset.archetype,
    themeId: preset.theme,
    customColor: null,
    heroLayout: "split",
    sections: sectionsFor(preset.archetype),
    addons: [],
    appModules: defaultAppModules(),
    references: [{ url: "", note: "" }],
    conceptNotes: "",
  };
}

// Layar lg (≥1024px) untuk memilih perangkat pratinjau awal tanpa hydration mismatch.
const LG_QUERY = "(min-width: 1024px)";
function subscribeLg(callback: () => void) {
  const mq = window.matchMedia(LG_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function KonsepWebStudio() {
  const [state, setState] = useState<WebConceptState>(() => initialState(DEFAULT_PRESET_ID));
  const [step, setStep] = useState<ConfigStep>(1);
  const [deviceChoice, setDeviceChoice] = useState<PreviewDevice | null>(null);
  const [view, setView] = useState<PreviewView>("website");
  const [mobileTab, setMobileTab] = useState<"config" | "preview">("config");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const logoRef = useRef<string | null>(null);
  const studioRef = useRef<HTMLDivElement>(null);

  const isLg = useSyncExternalStore(
    subscribeLg,
    () => window.matchMedia(LG_QUERY).matches,
    () => true
  );
  const device: PreviewDevice = deviceChoice ?? (isLg ? "desktop" : "mobile");

  const rec = useMemo(() => calculateWebRecommendation(state), [state]);
  const dashboardAvailable =
    state.archetypeId === "webapp" ||
    state.archetypeId === "enterprise" ||
    state.addons.includes("cms") ||
    state.addons.includes("login");

  // Lepas object URL logo saat halaman ditinggalkan.
  useEffect(
    () => () => {
      if (logoRef.current) URL.revokeObjectURL(logoRef.current);
    },
    []
  );

  const replaceLogo = useCallback((next: string | null) => {
    if (logoRef.current) URL.revokeObjectURL(logoRef.current);
    logoRef.current = next;
    setLogoUrl(next);
  }, []);

  const handleLogoChange = (file: File | null) => {
    if (!file) return replaceLogo(null);
    if (!file.type.startsWith("image/")) return;
    replaceLogo(URL.createObjectURL(file));
  };

  const handlePresetChange = (id: string) => {
    const preset = getPreset(id);
    setState((s) => ({
      ...s,
      presetId: preset.id,
      archetypeId: preset.archetype,
      themeId: preset.theme,
      customColor: null,
      sections: sectionsFor(preset.archetype, s.sections.map((x) => x.id)),
    }));
    setView("website");
  };

  const handleArchetypeChange = (id: ArchetypeId) => {
    setState((s) => ({ ...s, archetypeId: id, sections: sectionsFor(id, s.sections.map((x) => x.id)) }));
    setView("website");
  };

  const handleToggleAppModule = (id: AppModuleId) =>
    setState((s) => ({
      ...s,
      appModules: s.appModules.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));

  const handleMoveAppModule = (id: AppModuleId, direction: -1 | 1) =>
    setState((s) => ({ ...s, appModules: moveAmong(s.appModules, id, direction, () => true) }));

  /** Pilih Semua / Reset Bawaan untuk daftar modul tipe saat ini. */
  const handleModules = (action: "all" | "reset") =>
    setState((s) => {
      if (s.archetypeId === "webapp") {
        return {
          ...s,
          appModules: action === "all" ? s.appModules.map((m) => ({ ...m, enabled: true })) : defaultAppModules(),
        };
      }
      const available = SHELL_MODULE_IDS[s.archetypeId];
      return {
        ...s,
        sections:
          action === "all"
            ? s.sections.map((x) => (available.includes(x.id) ? { ...x, enabled: true } : x))
            : sectionsFor(s.archetypeId),
      };
    });

  const handleReferencesChange = (references: ConceptReference[]) => setState((s) => ({ ...s, references }));

  const handleToggleSection = (id: SectionId) =>
    setState((s) => ({
      ...s,
      sections: s.sections.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)),
    }));

  const handleMoveSection = (id: SectionId, direction: -1 | 1) =>
    setState((s) => {
      const available = SHELL_MODULE_IDS[s.archetypeId];
      return { ...s, sections: moveAmong(s.sections, id, direction, (x) => available.includes(x as SectionId)) };
    });

  const handleToggleAddon = (id: AddonId) =>
    setState((s) => ({
      ...s,
      addons: s.addons.includes(id) ? s.addons.filter((a) => a !== id) : [...s.addons, id],
    }));

  const handleReset = () => {
    setState((s) => initialState(s.presetId));
    replaceLogo(null);
    setView("website");
  };

  const switchMobileTab = (tab: "config" | "preview") => {
    setMobileTab(tab);
    const top = studioRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 80, behavior: "smooth" });
  };

  return (
    <div ref={studioRef} className="space-y-4">
      {/* Mobile: toggle lengket Atur Konsep | Lihat Prototype */}
      <div className="lg:hidden sticky top-[70px] z-30">
        <div
          role="tablist"
          aria-label="Tampilan studio"
          className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white/80 backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_6px_20px_rgba(15,76,58,0.10)]"
        >
          {(
            [
              { id: "config", label: "Atur Konsep", icon: SlidersHorizontal },
              { id: "preview", label: "Lihat Prototype Live", icon: Eye },
            ] as const
          ).map(({ id, label, icon: TabIcon }) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchMobileTab(id)}
                className={`min-h-[40px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all apple-press cursor-pointer whitespace-nowrap ${
                  active ? "bg-[#0F4C3A] text-white shadow-sm" : "text-[#5F6662]"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[420px_minmax(0,1fr)] xl:grid-cols-[460px_minmax(0,1fr)] lg:items-start">
        {/* Kolom kiri: konfigurator (scroll independen di desktop) */}
        <div
          className={`${mobileTab === "config" ? "block" : "hidden"} lg:block lg:sticky lg:top-[86px] lg:max-h-[calc(100vh-102px)] lg:overflow-y-auto soft-scroll lg:pr-1`}
        >
          <ConfiguratorPanel
            state={state}
            rec={rec}
            step={step}
            onStepChange={setStep}
            onPresetChange={handlePresetChange}
            onFieldChange={(field, value) => setState((s) => ({ ...s, [field]: value }))}
            onArchetypeChange={handleArchetypeChange}
            onThemeChange={(id) => setState((s) => ({ ...s, themeId: id, customColor: null }))}
            onCustomColorChange={(hex) => setState((s) => ({ ...s, customColor: hex }))}
            onHeroChange={(layout) => setState((s) => ({ ...s, heroLayout: layout }))}
            onToggleSection={handleToggleSection}
            onMoveSection={handleMoveSection}
            onToggleAddon={handleToggleAddon}
            onToggleAppModule={handleToggleAppModule}
            onMoveAppModule={handleMoveAppModule}
            onModulesAction={handleModules}
            onReferencesChange={handleReferencesChange}
            onNotesChange={(text) => setState((s) => ({ ...s, conceptNotes: text }))}
            logoUrl={logoUrl}
            onLogoChange={handleLogoChange}
          />
          <button
            type="button"
            onClick={() => switchMobileTab("preview")}
            className="lg:hidden mt-3 w-full min-h-[44px] rounded-full bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 apple-press cursor-pointer"
          >
            <Eye className="w-4 h-4" /> Lihat Prototype Live
          </button>
        </div>

        {/* Kolom kanan: live prototype */}
        <div className={`${mobileTab === "preview" ? "block" : "hidden"} lg:block lg:sticky lg:top-[86px] min-w-0 space-y-3`}>
          <PreviewCanvas
            state={state}
            logoUrl={logoUrl}
            device={device}
            onDeviceChange={setDeviceChoice}
            view={view}
            onViewChange={setView}
            dashboardAvailable={dashboardAvailable}
            onReset={handleReset}
            onRestoreModules={() => handleModules("reset")}
            height={PREVIEW_HEIGHT}
          />

          {/* Ringkasan & aksi di bawah pratinjau */}
          <div className="glass-card rounded-2xl p-3.5 flex flex-col xl:flex-row xl:items-center gap-3">
            <div className="min-w-0 xl:w-[220px] shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#5F6662]">Estimasi Paket</p>
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">{rec.packageName}</p>
              <p className="font-display text-base font-bold text-[#0F4C3A] tabular-nums leading-tight">{rec.priceLabel}</p>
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
