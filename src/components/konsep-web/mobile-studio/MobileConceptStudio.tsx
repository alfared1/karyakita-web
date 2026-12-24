"use client";

import { DualBlueprintPicker } from "../DualBlueprintPicker";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, EyeOff, Hand, Palette, PenLine, X } from "lucide-react";
import type { SectionId } from "@/data/webConceptPresets";
import { isDualPortal, moduleLabel } from "@/data/webConceptShells";
import { useToast } from "@/components/ui/ToastProvider";
import { ConceptActions } from "../ConceptActions";
import type { ConceptStudio } from "../useConceptStudio";
import { onBeforeTour } from "../onboardingStore";
import {
  FontPanel,
  InfoPanel,
  LayoutPanel,
  OrderPanel,
  SectionPanel,
  SectorPanel,
  StylePanel,
  TextPanel,
  ToolSheet,
} from "./ContextualToolSheet";
import { ContextToolbar, IdleDock, type ContextTool } from "./MobileBottomDock";
import { MobileHeaderBar } from "./MobileHeaderBar";
import {
  ScaledPreviewCanvas,
  type CanvasApi,
  type CanvasZoom,
  type MobilePreviewMode,
} from "./ScaledPreviewCanvas";
import { SectionGridModal } from "./SectionGridModal";

type AddTab = "bidang" | "gaya" | "font" | "section" | "info";
type Sheet = { kind: "add"; tab: AddTab } | { kind: "tool"; tool: ContextTool } | { kind: "share" } | null;

const ADD_TABS: { id: AddTab; label: string }[] = [
  { id: "bidang", label: "Bidang Usaha" },
  { id: "gaya", label: "Gaya Tampilan" },
  { id: "font", label: "Font" },
  { id: "section", label: "Section" },
  { id: "info", label: "Info Bisnis" },
];

const TOOL_TITLES: Record<ContextTool, string> = {
  layout: "Gaya Layout",
  color: "Gaya Tampilan",
  font: "Font",
  text: "Edit Teks",
  order: "Urutan Section",
};

/** Tinggi laci (relatif terhadap layar editor) — kanvas di atasnya tetap terlihat & hidup. */
const SHEET_HEIGHT = {
  add: "h-[50%]",
  tool: "h-[40%]",
  text: "h-[46%]",
  share: "h-[62%]",
} as const;

/** Tinggi area yang benar-benar terlihat saat keyboard HP terbuka. */
function useKeyboardViewport() {
  const [box, setBox] = useState<{ height: number; top: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const keyboardOpen = window.innerHeight - vv.height > 120;
      setBox(keyboardOpen ? { height: Math.round(vv.height), top: Math.round(vv.offsetTop) } : null);
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);
  return box;
}

const PILL_BTN =
  "w-9 h-9 rounded-full inline-flex items-center justify-center text-[#1D1D1F] active:bg-[#0F4C3A]/10 disabled:opacity-30 cursor-pointer";

/** Editor visual 3-zona untuk layar < 1024px (HP & tablet). */
export function MobileConceptStudio({ studio }: { studio: ConceptStudio }) {
  const { state, rec, logoUrl, view, setView, dashboardAvailable, panelProps } = studio;
  const { showToast } = useToast();
  const canvasApi = useRef<CanvasApi>(null);
  const [mode, setMode] = useState<MobilePreviewMode>("desktop");
  const [zoom, setZoom] = useState<CanvasZoom>("fit");
  const [selectedRaw, setSelected] = useState<SectionId | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [play, setPlay] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [hintSeen, setHintSeen] = useState(false);
  const [sectionIds, setSectionIds] = useState<SectionId[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const keyboard = useKeyboardViewport();

  // Seksi terpilih harus masih tampil (mis. setelah ganti tipe website).
  const selected = selectedRaw && sectionIds.includes(selectedRaw) ? selectedRaw : null;
  const tool = sheet?.kind === "tool" ? sheet.tool : null;
  const isApp = state.archetypeId === "webapp";
  const dual = isDualPortal(state.archetypeId);
  // Saat Dual-Portal dipilih di HP, pratinjau beralih ke tampilan ponsel (1 kolom) agar kartu tidak menyempit.
  const [prevDual, setPrevDual] = useState(dual);
  if (prevDual !== dual) {
    setPrevDual(dual);
    if (dual) setMode("mobile");
  }

  // Kunci gulir halaman di belakang editor layar penuh.
  useEffect(() => {
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
    };
  }, []);

  // Tur panduan: kembalikan editor ke keadaan awal agar target terlihat.
  useEffect(
    () =>
      onBeforeTour(() => {
        setSelected(null);
        setSheet(null);
        setPlay(false);
        setGridOpen(false);
        setHintSeen(true);
      }),
    []
  );

  const centerSoon = useCallback(() => {
    // Tunggu laci selesai mengubah tinggi kanvas.
    window.setTimeout(() => canvasApi.current?.centerSelected(), 80);
    window.setTimeout(() => canvasApi.current?.centerSelected(), 320);
  }, []);

  useEffect(() => {
    if (selected) centerSoon();
  }, [selected, sheet?.kind, tool, centerSoon]);

  const handleSectionsChange = useCallback(
    (ids: SectionId[]) => setSectionIds((prev) => (prev.join() === ids.join() ? prev : ids)),
    []
  );

  const select = (id: SectionId | null) => {
    setSelected(id);
    if (id) setHintSeen(true);
    if (!id && sheet?.kind === "tool") setSheet(null);
    if (id && (sheet?.kind === "add" || sheet?.kind === "share")) setSheet(null);
  };

  const hideSelected = () => {
    if (!selected) return;
    const label = moduleLabel(state, selected);
    panelProps.onToggleSection(selected);
    setSelected(null);
    setSheet(null);
    showToast(`"${label}" disembunyikan. Ketuk Urungkan untuk mengembalikan.`, "success");
  };

  const move = (direction: -1 | 1) => {
    if (!selected) return;
    panelProps.onMoveSection(selected, direction);
    centerSoon();
  };

  const reset = () => {
    studio.reset();
    setSelected(null);
    setSheet(null);
    showToast("Contoh bawaan dikembalikan. Ketuk Urungkan untuk membatalkan.", "success");
  };

  const index = selected ? sectionIds.indexOf(selected) : -1;
  const actionPill = selected ? (
    <div
      data-kw-action-pill
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-0.5 rounded-full bg-white px-1 py-0.5 shadow-md border border-[#E2EAE6] whitespace-nowrap"
    >
      <button type="button" aria-label="Ganti gaya" title="Ganti gaya" onClick={() => setSheet({ kind: "tool", tool: "layout" })} className={PILL_BTN}>
        <Palette className="w-4 h-4 text-[#B45309]" />
      </button>
      <button type="button" aria-label="Edit teks" title="Edit teks" onClick={() => setSheet({ kind: "tool", tool: "text" })} className={PILL_BTN}>
        <PenLine className="w-4 h-4" />
      </button>
      <span aria-hidden="true" className="w-px h-5 bg-[#E2EAE6] mx-0.5" />
      <button type="button" aria-label="Naikkan section" title="Naikkan" disabled={index <= 0} onClick={() => move(-1)} className={PILL_BTN}>
        <ArrowUp className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="Turunkan section"
        title="Turunkan"
        disabled={index < 0 || index >= sectionIds.length - 1}
        onClick={() => move(1)}
        className={PILL_BTN}
      >
        <ArrowDown className="w-4 h-4" />
      </button>
      <span aria-hidden="true" className="w-px h-5 bg-[#E2EAE6] mx-0.5" />
      <button type="button" aria-label="Sembunyikan section" title="Sembunyikan" onClick={hideSelected} className={PILL_BTN}>
        <EyeOff className="w-4 h-4" />
      </button>
    </div>
  ) : null;

  const topControls = (
    <>
      <div className="pointer-events-auto">
        {!isApp && !dual && dashboardAvailable && (
          <div role="radiogroup" aria-label="Jenis tampilan" className="flex p-0.5 rounded-full bg-white/95 border border-[#E2EAE6] shadow-sm">
            {(
              [
                { id: "website", label: "Website" },
                { id: "dashboard", label: "Dashboard Admin" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={view === o.id}
                onClick={() => {
                  setView(o.id);
                  setSelected(null);
                }}
                className={`h-7 px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  view === o.id ? "bg-[#0F4C3A] text-white" : "text-[#52645E]"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div role="radiogroup" aria-label="Perbesaran kanvas" className="pointer-events-auto flex p-0.5 rounded-full bg-white/95 border border-[#E2EAE6] shadow-sm">
        {(
          [
            { id: "fit", label: "Fit" },
            { id: "actual", label: "100%" },
          ] as const
        ).map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={zoom === o.id}
            onClick={() => {
              setZoom(o.id);
              if (selected) centerSoon();
            }}
            className={`h-7 min-w-[40px] px-2 rounded-full text-[11px] font-semibold tabular-nums cursor-pointer ${
              zoom === o.id ? "bg-[#0F4C3A] text-white" : "text-[#52645E]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </>
  );

  const addTabs =
    sheet?.kind === "add" ? (
      <div role="tablist" aria-label="Kategori pengaturan" className="flex gap-1 overflow-x-auto no-scrollbar px-3 pb-2 pt-1 border-b border-[#E2EAE6]">
        {ADD_TABS.map((t) => {
          const active = sheet.tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSheet({ kind: "add", tab: t.id })}
              className={`shrink-0 min-h-[36px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active ? "bg-[#0F4C3A] text-white" : "bg-[#EEF2F0] text-[#3A403D]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    ) : null;

  return (
    <div
      data-kw-mobile-studio
      className="fixed inset-x-0 top-0 z-[55] h-[100dvh] w-full overflow-hidden flex flex-col select-none bg-[#EEF2F0] font-sans"
      style={keyboard ? { height: keyboard.height, top: keyboard.top } : undefined}
    >
      {!play && (
        <MobileHeaderBar
          state={state}
          rec={rec}
          logoUrl={logoUrl}
          mode={mode}
          onModeChange={(m) => {
            setMode(m);
            setSelected(null);
          }}
          canUndo={studio.canUndo}
          canRedo={studio.canRedo}
          onUndo={studio.undo}
          onRedo={studio.redo}
          onReset={reset}
          showLabels={showLabels}
          onShowLabelsChange={setShowLabels}
          onPlay={() => {
            setPlay(true);
            setSelected(null);
            setSheet(null);
          }}
          onShare={() => {
            setSelected(null);
            setSheet({ kind: "share" });
          }}
        />
      )}

      {/* Dual-Portal: pindah sisi Website Publik ↔ Panel Hub, lebar penuh agar mudah diketuk ibu jari */}
      {!play && dual && (
        <div className="shrink-0 px-3 pt-1.5 pb-1 bg-[#EEF2F0] space-y-1.5">
          <DualBlueprintPicker state={state} onChange={studio.onDualBlueprintChange} variant="mobile" />
          <div
            role="radiogroup"
            aria-label="Sisi Dual-Portal"
            data-kw-dual-switch
            className="grid grid-cols-2 w-full min-h-[44px] rounded-2xl p-1 bg-white border border-[#E2EAE6] shadow-sm"
          >
            {(
              [
                { id: "website", label: "Web Publik" },
                { id: "dashboard", label: "Panel Hub" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={view === o.id}
                onClick={() => {
                  setView(o.id);
                  setSelected(null);
                }}
                className={`min-h-[36px] rounded-xl text-[13px] font-semibold transition-colors cursor-pointer ${
                  view === o.id ? "bg-[#0F4C3A] text-white" : "text-[#52645E]"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Zona 2 — kanvas utama */}
      <main className="relative flex-1 min-h-0">
        <ScaledPreviewCanvas
          state={state}
          logoUrl={logoUrl}
          view={view}
          dashboardAvailable={dashboardAvailable}
          mode={mode}
          zoom={zoom}
          editing={!play}
          selected={selected}
          onSelect={select}
          showLabels={showLabels}
          actionPill={actionPill}
          onSectionsChange={handleSectionsChange}
          onActiveIndexChange={setActiveIndex}
          onRestoreModules={() => panelProps.onModulesAction("reset")}
          apiRef={canvasApi}
          topControls={play ? undefined : topControls}
        />

        {!play && !hintSeen && !selected && !sheet && sectionIds.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D1D1F]/85 backdrop-blur px-3.5 py-2 text-[11.5px] font-medium text-white shadow-lg">
              <Hand className="w-3.5 h-3.5 text-emerald-300" /> Ketuk bagian website untuk mengeditnya
            </span>
          </div>
        )}

        {play && (
          <div className="absolute inset-x-0 bottom-0 z-30 flex justify-center pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-none">
            <button
              type="button"
              onClick={() => setPlay(false)}
              className="pointer-events-auto min-h-[44px] px-5 rounded-full bg-[#1D1D1F]/90 backdrop-blur text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xl apple-press cursor-pointer"
            >
              <X className="w-4 h-4" /> Kembali ke Editor
            </button>
          </div>
        )}
      </main>

      {/* Zona 3 — laci & dock bawah */}
      {!play && sheet?.kind === "add" && (
        <ToolSheet sheetKey={`add-${sheet.tab}`} title="Atur Desain" heightClass={SHEET_HEIGHT.add} tabs={addTabs} onClose={() => setSheet(null)}>
          {sheet.tab === "bidang" && <SectorPanel studio={studio} />}
          {sheet.tab === "gaya" && <StylePanel studio={studio} />}
          {sheet.tab === "font" && <FontPanel studio={studio} />}
          {sheet.tab === "section" && <SectionPanel studio={studio} />}
          {sheet.tab === "info" && <InfoPanel studio={studio} />}
        </ToolSheet>
      )}

      {!play && sheet?.kind === "tool" && (
        <ToolSheet
          sheetKey={`tool-${sheet.tool}`}
          title={
            <>
              {TOOL_TITLES[sheet.tool]}
              {selected && <span className="font-sans text-xs font-medium text-[#52645E]"> · {moduleLabel(state, selected)}</span>}
            </>
          }
          heightClass={sheet.tool === "text" ? SHEET_HEIGHT.text : SHEET_HEIGHT.tool}
          onClose={() => setSheet(null)}
        >
          {sheet.tool === "layout" && <LayoutPanel studio={studio} selected={selected} />}
          {sheet.tool === "color" && <StylePanel studio={studio} />}
          {sheet.tool === "font" && <FontPanel studio={studio} />}
          {sheet.tool === "text" && <TextPanel studio={studio} />}
          {sheet.tool === "order" && (
            <OrderPanel studio={studio} selected={selected} sectionIds={sectionIds} onSelect={(id) => setSelected(id)} />
          )}
        </ToolSheet>
      )}

      {!play && sheet?.kind === "share" && (
        <ToolSheet sheetKey="share" title="Kirim Konsep Anda" heightClass={SHEET_HEIGHT.share} onClose={() => setSheet(null)}>
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#F8FAF9] border border-[#E2EAE6] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#52645E]">Estimasi Paket</p>
              <p className="text-[13px] font-semibold text-[#1D1D1F] mt-0.5">{rec.packageName}</p>
              <p className="font-display text-lg font-bold text-[#0F4C3A] tabular-nums leading-tight">{rec.priceLabel}</p>
              <p className="text-[11px] text-[#52645E] mt-1">{rec.sla} · {rec.warranty}</p>
            </div>
            <ConceptActions state={state} rec={rec} logoUrl={logoUrl} />
          </div>
        </ToolSheet>
      )}

      {!play && !sheet && (selected ? (
        <ContextToolbar
          label={moduleLabel(state, selected)}
          activeTool={tool}
          onTool={(t) => setSheet({ kind: "tool", tool: t })}
          onHide={hideSelected}
          onClose={() => setSelected(null)}
        />
      ) : (
        <IdleDock
          onAdd={() => setSheet({ kind: "add", tab: "bidang" })}
          onGrid={() => setGridOpen(true)}
          position={Math.min(activeIndex + 1, sectionIds.length)}
          total={sectionIds.length}
        />
      ))}

      {gridOpen && (
        <SectionGridModal
          studio={studio}
          visibleIds={sectionIds}
          onClose={() => setGridOpen(false)}
          onJump={(id) => {
            setGridOpen(false);
            window.setTimeout(() => canvasApi.current?.jumpTo(id), 60);
          }}
        />
      )}
    </div>
  );
}
