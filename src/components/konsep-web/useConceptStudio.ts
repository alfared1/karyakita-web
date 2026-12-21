"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_SECTION_IDS,
  getPreset,
  type AddonId,
  type ArchetypeId,
  type HeadingFont,
  type HeroLayout,
  type SectionId,
  type ThemeId,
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
import type { ConfiguratorPanelProps } from "./ConfiguratorPanel";
import type { PreviewView } from "./PreviewCanvas";

export const DEFAULT_PRESET_ID = "kuliner";
/** Batas langkah Undo / Redo. */
const HISTORY_LIMIT = 30;
/** Ketikan beruntun pada kolom yang sama dalam jeda ini dihitung satu langkah. */
const COALESCE_MS = 1000;

export type ConceptTextField =
  | "businessName"
  | "tagline"
  | "city"
  | "waNumber"
  | "customField"
  | "heroTitle"
  | "heroSubtitle"
  | "ctaLabel";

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

export function initialConceptState(presetId: string = DEFAULT_PRESET_ID): WebConceptState {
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
    headingFont: null,
    heroTitle: "",
    heroSubtitle: "",
    ctaLabel: "",
    sections: sectionsFor(preset.archetype),
    addons: [],
    appModules: defaultAppModules(),
    references: [{ url: "", note: "" }],
    conceptNotes: "",
  };
}

interface History {
  past: WebConceptState[];
  present: WebConceptState;
  future: WebConceptState[];
  /** Kunci perubahan terakhir (untuk menggabungkan ketikan beruntun). */
  lastKey: string | null;
  lastAt: number;
}

type Updater = (s: WebConceptState) => WebConceptState;

/**
 * Satu sumber state Studio Konsep Web untuk tampilan desktop & editor HP,
 * lengkap dengan riwayat Undo / Redo (maks. 30 langkah).
 */
export function useConceptStudio() {
  const [history, setHistory] = useState<History>(() => ({
    past: [],
    present: initialConceptState(),
    future: [],
    lastKey: null,
    lastAt: 0,
  }));
  const [view, setView] = useState<PreviewView>("website");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const logoRef = useRef<string | null>(null);

  const state = history.present;
  const rec = useMemo(() => calculateWebRecommendation(state), [state]);
  const dashboardAvailable =
    state.archetypeId === "webapp" ||
    state.archetypeId === "enterprise" ||
    state.addons.includes("cms") ||
    state.addons.includes("login");

  /** Terapkan perubahan & catat ke riwayat. `key` menggabungkan ketikan beruntun pada kolom yang sama. */
  const commit = useCallback((update: Updater, key: string | null = null) => {
    const now = Date.now();
    setHistory((h) => {
      const next = update(h.present);
      if (next === h.present) return h;
      const merge = key !== null && h.lastKey === key && now - h.lastAt < COALESCE_MS;
      return {
        past: merge ? h.past : [...h.past, h.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        lastKey: key,
        lastAt: now,
      };
    });
  }, []);

  const undo = useCallback(
    () =>
      setHistory((h) =>
        h.past.length
          ? {
              past: h.past.slice(0, -1),
              present: h.past[h.past.length - 1],
              future: [h.present, ...h.future].slice(0, HISTORY_LIMIT),
              lastKey: null,
              lastAt: 0,
            }
          : h
      ),
    []
  );

  const redo = useCallback(
    () =>
      setHistory((h) =>
        h.future.length
          ? {
              past: [...h.past, h.present].slice(-HISTORY_LIMIT),
              present: h.future[0],
              future: h.future.slice(1),
              lastKey: null,
              lastAt: 0,
            }
          : h
      ),
    []
  );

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

  const onLogoChange = useCallback(
    (file: File | null) => {
      if (!file) return replaceLogo(null);
      if (!file.type.startsWith("image/")) return;
      replaceLogo(URL.createObjectURL(file));
    },
    [replaceLogo]
  );

  const onPresetChange = (id: string) => {
    const preset = getPreset(id);
    commit((s) => ({
      ...s,
      presetId: preset.id,
      archetypeId: preset.archetype,
      themeId: preset.theme,
      customColor: null,
      sections: sectionsFor(preset.archetype, s.sections.map((x) => x.id)),
    }));
    setView("website");
  };

  const onArchetypeChange = (id: ArchetypeId) => {
    commit((s) => (s.archetypeId === id ? s : { ...s, archetypeId: id, sections: sectionsFor(id, s.sections.map((x) => x.id)) }));
    setView("website");
  };

  const onFieldChange = (field: ConceptTextField, value: string) =>
    commit((s) => (s[field] === value ? s : { ...s, [field]: value }), `field:${field}`);

  const onThemeChange = (id: ThemeId) => commit((s) => ({ ...s, themeId: id, customColor: null }));
  const onCustomColorChange = (hex: string | null) => commit((s) => ({ ...s, customColor: hex }), "customColor");
  const onHeroChange = (layout: HeroLayout) => commit((s) => (s.heroLayout === layout ? s : { ...s, heroLayout: layout }));
  const onHeadingFontChange = (font: HeadingFont | null) =>
    commit((s) => (s.headingFont === font ? s : { ...s, headingFont: font }));

  const onToggleAppModule = (id: AppModuleId) =>
    commit((s) => ({
      ...s,
      appModules: s.appModules.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));

  const onMoveAppModule = (id: AppModuleId, direction: -1 | 1) =>
    commit((s) => ({ ...s, appModules: moveAmong(s.appModules, id, direction, () => true) }));

  /** Pilih Semua / Reset Bawaan untuk daftar modul tipe saat ini. */
  const onModulesAction = (action: "all" | "reset") =>
    commit((s) => {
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

  const onReferencesChange = (references: ConceptReference[]) =>
    commit((s) => ({ ...s, references }), "references");

  const onNotesChange = (text: string) => commit((s) => ({ ...s, conceptNotes: text }), "conceptNotes");

  const onToggleSection = (id: SectionId) =>
    commit((s) => ({
      ...s,
      sections: s.sections.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)),
    }));

  const onMoveSection = (id: SectionId, direction: -1 | 1) =>
    commit((s) => {
      const available = SHELL_MODULE_IDS[s.archetypeId];
      const sections = moveAmong(s.sections, id, direction, (x) => available.includes(x as SectionId));
      return sections === s.sections ? s : { ...s, sections };
    });

  const onToggleAddon = (id: AddonId) =>
    commit((s) => ({
      ...s,
      addons: s.addons.includes(id) ? s.addons.filter((a) => a !== id) : [...s.addons, id],
    }));

  /** Kembalikan contoh bawaan bidang terpilih (bisa di-Undo, kecuali logo). */
  const reset = () => {
    commit((s) => initialConceptState(s.presetId));
    replaceLogo(null);
    setView("website");
  };

  /** Props siap pakai untuk ConfiguratorPanel / daftar modul (tanpa langkah). */
  const panelProps: Omit<ConfiguratorPanelProps, "step" | "onStepChange"> = {
    state,
    rec,
    onPresetChange,
    onFieldChange,
    onArchetypeChange,
    onThemeChange,
    onCustomColorChange,
    onHeroChange,
    onToggleSection,
    onMoveSection,
    onToggleAddon,
    onToggleAppModule,
    onMoveAppModule,
    onModulesAction,
    onReferencesChange,
    onNotesChange,
    logoUrl,
    onLogoChange,
  };

  return {
    state,
    rec,
    view,
    setView,
    dashboardAvailable,
    logoUrl,
    panelProps,
    onFieldChange,
    onHeadingFontChange,
    reset,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}

export type ConceptStudio = ReturnType<typeof useConceptStudio>;
