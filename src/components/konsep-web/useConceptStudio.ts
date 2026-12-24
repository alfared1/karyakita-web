"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_PRESET_ID,
  getPreset,
  type AddonId,
  type ArchetypeId,
  type HeadingFont,
  type HeroLayout,
  type SectionId,
} from "@/data/webConceptPresets";
import {
  availableSectionIds,
  defaultAppModules,
  defaultSections,
  usesSectorFlow,
  type AppModuleId,
} from "@/data/webConceptShells";
import { DEFAULT_STYLE_ID, type StyleId } from "@/data/webConceptStyles";
import type { DualBlueprintId } from "@/data/webConceptDualPortal";
import { loadGoogleFont } from "@/lib/googleFonts";
import { activeFonts } from "@/lib/web-concept/previewTokens";
import {
  calculateWebRecommendation,
  type ConceptReference,
  type WebConceptState,
} from "@/lib/web-concept/recommendation";
import type { ConfiguratorPanelProps } from "./ConfiguratorPanel";
import type { PreviewView } from "./PreviewCanvas";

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
    styleId: DEFAULT_STYLE_ID,
    customColor: null,
    heroLayout: preset.hero,
    headingFont: null,
    heroTitle: "",
    heroSubtitle: "",
    ctaLabel: "",
    sections: defaultSections({ archetypeId: preset.archetype, presetId: preset.id }),
    addons: [],
    appModules: defaultAppModules(),
    references: [{ url: "", note: "" }],
    conceptNotes: "",
    dualBlueprint: null,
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
  /** Bidang baru saja diganti sementara klien sudah mengetik teks hero. */
  const [sectorNotice, setSectorNotice] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const logoRef = useRef<string | null>(null);

  const state = history.present;
  const rec = useMemo(() => calculateWebRecommendation(state), [state]);

  // Font khusus dimuat hanya saat bidang / gaya yang memakainya dipilih.
  const fonts = activeFonts(state).join("|");
  useEffect(() => {
    activeFonts(state).forEach((family) => void loadGoogleFont(family));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fonts]);

  const dashboardAvailable =
    state.archetypeId === "webapp" ||
    state.archetypeId === "enterprise" ||
    state.archetypeId === "dualportal" ||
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

  /** Lapisan 1: struktur & teks contoh berganti; semua teks ketikan klien, logo, dan gaya tampilan tetap. */
  const onPresetChange = (id: string) => {
    if (id === state.presetId) return;
    const preset = getPreset(id);
    commit((s) => {
      // Dual-Portal berlaku lintas bidang usaha, jadi tetap terpilih saat bidang berganti.
      const archetypeId = s.archetypeId === "dualportal" ? s.archetypeId : preset.archetype;
      return {
        ...s,
        presetId: preset.id,
        archetypeId,
        heroLayout: preset.hero,
        customColor: null,
        sections: defaultSections({ archetypeId, presetId: preset.id }),
        // Lapis 1: blueprint Dual-Portal kembali otomatis mengikuti bidang baru.
        dualBlueprint: null,
      };
    });
    setSectorNotice(Boolean(state.heroTitle.trim() || state.heroSubtitle.trim() || state.ctaLabel.trim() || state.tagline.trim()));
    setView("website");
  };

  const restoreSampleText = () => {
    commit((s) => ({ ...s, heroTitle: "", heroSubtitle: "", ctaLabel: "", tagline: "" }));
    setSectorNotice(false);
  };

  const onArchetypeChange = (id: ArchetypeId) => {
    commit((s) => {
      if (s.archetypeId === id) return s;
      // Landing, Company, dan Portal berbagi struktur seksi, jadi susunan klien dipertahankan.
      const keep = usesSectorFlow(id) && usesSectorFlow(s.archetypeId);
      return { ...s, archetypeId: id, sections: keep ? s.sections : defaultSections({ archetypeId: id, presetId: s.presetId }) };
    });
    setView("website");
  };

  /** Lapis 2: pilih Blueprint alur kerja Dual-Portal secara manual (null = otomatis). */
  const onDualBlueprintChange = (id: DualBlueprintId | null) =>
    commit((s) => (s.dualBlueprint === id ? s : { ...s, dualBlueprint: id }));

  const onFieldChange = (field: ConceptTextField, value: string) =>
    commit((s) => (s[field] === value ? s : { ...s, [field]: value }), `field:${field}`);

  /** Lapisan 2: hanya token tampilan yang berganti; teks dan susunan seksi tidak disentuh. */
  const onStyleChange = (id: StyleId) =>
    commit((s) => (s.styleId === id ? s : { ...s, styleId: id, customColor: null, headingFont: null }));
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
      const available = availableSectionIds(s);
      return {
        ...s,
        sections:
          action === "all"
            ? s.sections.map((x) => (available.includes(x.id) ? { ...x, enabled: true } : x))
            : defaultSections(s),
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
      const available = availableSectionIds(s);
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
    setSectorNotice(false);
    setView("website");
  };

  /** Props siap pakai untuk ConfiguratorPanel / daftar modul (tanpa langkah). */
  const panelProps: Omit<ConfiguratorPanelProps, "step" | "onStepChange"> = {
    state,
    rec,
    onPresetChange,
    onFieldChange,
    onArchetypeChange,
    onStyleChange,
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
    sectorNotice: sectorNotice
      ? {
          onUseSample: restoreSampleText,
          onUndo: () => {
            undo();
            setSectorNotice(false);
          },
          onDismiss: () => setSectorNotice(false),
        }
      : null,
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
    onDualBlueprintChange,
    reset,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}

export type ConceptStudio = ReturnType<typeof useConceptStudio>;
