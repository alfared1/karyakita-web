"use client";

import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDownToLine, FileDown, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { activeAppModules } from "@/data/webConceptShells";
import type { WebConceptState, WebRecommendation } from "@/lib/web-concept/recommendation";
import type { PreviewImage } from "@/lib/exportConceptPdf";
import { loadGoogleFont } from "@/lib/googleFonts";
import { activeFonts, previewLook } from "@/lib/web-concept/previewTokens";
import { CompanyProfileShell } from "./shells/CompanyProfileShell";
import { DashboardAppShell } from "./shells/DashboardAppShell";
import { DualPortalPublicShell } from "./shells/DualPortalShell";
import { EnterpriseCatalogShell } from "./shells/EnterpriseCatalogShell";
import { LandingPageShell } from "./shells/LandingPageShell";
import { PortalLembagaShell } from "./shells/PortalLembagaShell";
import type { ShellProps } from "./shells/previewKit";

/** Lebar desktop tetap untuk tangkapan — tajam walau diunduh dari layar HP. */
const CAPTURE_WIDTH = 1040;
/** Tinggi maksimum yang dipotret (bagian atas halaman: hero + beberapa seksi). */
const CAPTURE_MAX_HEIGHT = 1320;

const noop = () => {};

/** Prototype yang sama dengan pratinjau, dirender di luar layar pada lebar desktop. */
function CaptureStage({
  state,
  logoUrl,
  stageRef,
}: {
  state: WebConceptState;
  logoUrl: string | null;
  stageRef: React.RefObject<HTMLDivElement | null>;
}) {
  // Mode cetak: efek kaca diganti latar semi-padat karena backdrop-filter tidak ikut tertangkap.
  const look = previewLook(state, { print: true });
  const shellProps: ShellProps = {
    state,
    desktop: true,
    logoUrl,
    onNotify: noop,
    onScrollTo: noop,
    onScrollTop: noop,
    onPathChange: noop,
  };
  return createPortal(
    <div aria-hidden="true" className="fixed top-0 pointer-events-none" style={{ left: -10000, width: CAPTURE_WIDTH }}>
      <div
        ref={stageRef}
        data-kw-capture
        {...look.attrs}
        className="kw-canvas flex flex-col overflow-hidden"
        style={{ width: CAPTURE_WIDTH, maxHeight: CAPTURE_MAX_HEIGHT, ...look.vars }}
      >
        {/* Matikan animasi agar tangkapan tidak menangkap elemen setengah muncul. */}
        <style>{"[data-kw-capture] *, [data-kw-capture] *::before, [data-kw-capture] *::after { animation: none !important; transition: none !important; }"}</style>
        {state.archetypeId === "landing" && <LandingPageShell {...shellProps} />}
        {state.archetypeId === "company" && <CompanyProfileShell {...shellProps} />}
        {state.archetypeId === "portal" && <PortalLembagaShell {...shellProps} />}
        {state.archetypeId === "enterprise" && <EnterpriseCatalogShell {...shellProps} />}
        {state.archetypeId === "dualportal" && <DualPortalPublicShell {...shellProps} />}
        {state.archetypeId === "webapp" && (
          <DashboardAppShell
            {...shellProps}
            appView="dashboard"
            onAppViewChange={noop}
            modules={activeAppModules(state.appModules)}
          />
        )}
      </div>
    </div>,
    document.body
  );
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function waitForNode(ref: React.RefObject<HTMLDivElement | null>): Promise<HTMLDivElement | null> {
  for (let i = 0; i < 40 && !ref.current; i++) await nextFrame();
  return ref.current;
}

export function BlueprintPdfButton({
  state,
  rec,
  logoUrl,
  className,
  variant = "button",
}: {
  state: WebConceptState;
  rec: WebRecommendation;
  logoUrl: string | null;
  className: string;
  /** "icon": tombol ikon ringkas (bilah atas editor HP). */
  variant?: "button" | "icon";
}) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  async function capturePreview(): Promise<PreviewImage | null> {
    setCapturing(true);
    try {
      const node = await waitForNode(stageRef);
      if (!node) return null;
      // Font tampilan terpilih harus siap sebelum dipotret (maks. 4 detik bila jaringan lambat).
      await Promise.race([Promise.all(activeFonts(state).map(loadGoogleFont)), wait(4000)]);
      await document.fonts?.ready;
      await nextFrame();
      await nextFrame();
      await wait(120);
      const { toPng } = await import("html-to-image");
      const options = { pixelRatio: 2, cacheBust: true, backgroundColor: previewLook(state, { print: true }).bg };
      let dataUrl: string;
      try {
        dataUrl = await toPng(node, options);
      } catch {
        // Fallback: tanpa menyematkan web font (mis. diblokir peramban).
        dataUrl = await toPng(node, { ...options, skipFonts: true });
      }
      const img = new Image();
      img.src = dataUrl;
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) return null;
      return { dataUrl, width: img.naturalWidth, height: img.naturalHeight };
    } catch (err) {
      console.warn("[Blueprint PDF] Tangkapan pratinjau gagal, PDF tetap dibuat tanpa gambar:", err);
      return null;
    } finally {
      setCapturing(false);
    }
  }

  async function handleDownload() {
    if (busy) return;
    setBusy(true);
    try {
      const [{ jsPDF }, pdfLib, preview] = await Promise.all([
        import("jspdf"),
        import("@/lib/exportConceptPdf"),
        capturePreview(),
      ]);
      const data = pdfLib.buildConceptPdfData(state, rec, preview);
      const doc = await pdfLib.buildConceptPdf(jsPDF, data);
      doc.save(pdfLib.conceptPdfFileName(data.slug));
      showToast("Blueprint PDF berhasil diunduh! Lampirkan file ini saat chat ke WhatsApp kami.", "success");
    } catch (err) {
      console.error("[Blueprint PDF] Gagal membuat PDF:", err);
      showToast("PDF belum berhasil dibuat. Coba lagi, atau kirim konsep langsung lewat WhatsApp.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          aria-busy={busy}
          aria-label={busy ? "Menyiapkan PDF..." : "Unduh Blueprint PDF"}
          title={busy ? "Menyiapkan PDF..." : "Unduh Blueprint PDF"}
          data-blueprint-pdf="icon"
          className={`${className} disabled:cursor-wait`}
        >
          {busy ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : <ArrowDownToLine className="w-[18px] h-[18px]" />}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          aria-busy={busy}
          data-blueprint-pdf
          className={`${className} bg-white/90 hover:bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] disabled:opacity-70 disabled:cursor-wait`}
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
          {busy ? "Menyiapkan PDF..." : "Unduh Blueprint PDF"}
        </button>
      )}
      {capturing && <CaptureStage state={state} logoUrl={logoUrl} stageRef={stageRef} />}
    </>
  );
}
