"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, HelpCircle, MonitorSmartphone, Send, SlidersHorizontal, X } from "lucide-react";
import { onboarding, readOnboardingRecord, writeOnboardingRecord, type OnboardingMode } from "./onboardingStore";

export type StudioLayout = "desktop" | "mobile";

interface TourStep {
  title: string;
  body: string;
}

/** Isi tur mengikuti elemen [data-onboarding="step-N"] pada tata letak yang sedang tampil. */
const TOUR_STEPS: Record<StudioLayout, TourStep[]> = {
  desktop: [
    {
      title: "Atur konsep di sini",
      body: "Mulai dari bidang usaha dan gaya tampilan, lanjut ke tata letak dan seksi, lalu lihat estimasi paket.",
    },
    {
      title: "Lihat prototype langsung",
      body: "Setiap pilihan langsung tampil di sini; ganti Desktop / Mobile dan klik menunya untuk mencoba.",
    },
    {
      title: "Unduh & kirim konsep",
      body: "Unduh Blueprint PDF atau kirim konsep ke WhatsApp kami untuk penawaran final gratis.",
    },
  ],
  mobile: [
    {
      title: "Atur desain dari sini",
      body: "Ketuk + untuk memilih bidang usaha, gaya tampilan, font, section, dan info bisnis.",
    },
    {
      title: "Ketuk untuk mengedit",
      body: "Ketuk bagian website mana pun untuk mengganti gaya, teks, atau urutannya.",
    },
    {
      title: "Unduh & kirim konsep",
      body: "Unduh Blueprint PDF atau bagikan konsep ke WhatsApp kami untuk penawaran final.",
    },
  ],
};

const WELCOME_CARDS = [
  {
    Icon: SlidersHorizontal,
    title: "Pilih bidang & gaya",
    body: "Bidang usaha menyusun isi halaman, gaya tampilan mengatur warna dan hurufnya.",
  },
  {
    Icon: MonitorSmartphone,
    title: "Lihat prototype live",
    body: "Setiap pilihan langsung tampil di pratinjau laptop maupun HP.",
  },
  {
    Icon: Send,
    title: "Unduh & kirim konsep",
    body: "Simpan Blueprint PDF lalu kirim ke WhatsApp untuk penawaran final.",
  },
];

const MOBILE_QUERY = "(max-width: 767px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Tombol "Panduan" (Lapis 3) — membuka kembali Welcome Sheet. */
export function StudioHelpPill({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      data-onboarding-help
      onClick={onboarding.openWelcome}
      className={`items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F8FAF9]/85 backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_4px_14px_rgba(15,76,58,0.08)] text-[13px] font-semibold text-[#0F4C3A] hover:bg-white transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${className}`}
    >
      <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
      Panduan
    </button>
  );
}

/** Pengendali panduan 3 lapis: Welcome Sheet otomatis (sekali), tur kontekstual, dan pemulihan fokus. */
export function StudioOnboarding({ layout }: { layout: StudioLayout }) {
  const mode = useSyncExternalStore(onboarding.subscribe, onboarding.get, onboarding.getServer);

  // Kunjungan pertama: tampilkan Welcome Sheet setelah splash pembuka selesai.
  useEffect(() => {
    if (readOnboardingRecord()) return;
    let waited = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const splash = document.querySelector(".kk-splash-initial, .kk-route-splash");
      const visible = splash && getComputedStyle(splash).opacity !== "0" && getComputedStyle(splash).display !== "none";
      if (visible && waited < 3000) {
        waited += 150;
        timer = setTimeout(tick, 150);
        return;
      }
      timer = setTimeout(() => {
        if (onboarding.get().view === "closed" && !readOnboardingRecord()) onboarding.openWelcome();
      }, 250);
    };
    timer = setTimeout(tick, 150);
    return () => clearTimeout(timer);
  }, []);

  if (mode.view === "welcome") return <WelcomeSheet />;
  if (mode.view === "tour") return <SpotlightTour layout={layout} step={mode.step} />;
  return null;
}

// ── Fokus: kunci Tab di dalam dialog & kembalikan fokus saat ditutup ─────────

function useDialogFocus(
  containerRef: React.RefObject<HTMLElement | null>,
  initialRef: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    initialRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !containerRef.current) return;
      const items = [...containerRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previous?.isConnected && !previous.closest("[data-onboarding-layer]"))
        previous.focus({ preventScroll: true });
    };
  }, [containerRef, initialRef]);
}

// ── Lapis 1: Welcome Sheet ─────────────────────────────────────────────────

function WelcomeSheet() {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  useDialogFocus(panelRef, primaryRef);

  const finish = () => {
    writeOnboardingRecord({ completed: true });
    onboarding.close();
  };
  const skip = () => {
    writeOnboardingRecord({ skipped: true });
    onboarding.close();
  };
  const tour = () => {
    writeOnboardingRecord({});
    onboarding.startTour();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        skip();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      data-onboarding-layer="welcome"
      className="fixed inset-0 z-[75] flex items-end md:items-center justify-center md:p-6 bg-[#0F2E24]/20 kk-onb-fade"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full md:max-w-[680px] max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl md:rounded-3xl bg-[#F8FAF9]/[0.96] backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_-8px_30px_rgba(15,76,58,0.10),0_24px_60px_rgba(15,76,58,0.16)] px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-7 kk-onb-pop"
      >
        <span aria-hidden="true" className="md:hidden block mx-auto mb-3 w-9 h-1 rounded-full bg-[#0F4C3A]/15" />
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#B45309]/10 text-[#B45309] text-[11px] font-semibold tracking-[0.02em]">
          Studio Konsep
        </span>
        <h2
          id={titleId}
          className="font-display text-[22px] md:text-[26px] font-semibold tracking-tight text-[#1D1D1F] mt-3 leading-tight"
        >
          Rancang Konsep Web dalam 3 Langkah
        </h2>
        <p id={descId} className="text-[14px] leading-relaxed text-[#4A5550] mt-1.5">
          Coba langsung, lihat hasilnya seketika, lalu kirim konsep ke tim kami.
        </p>

        <ol className="mt-5 grid gap-2.5 md:grid-cols-3">
          {WELCOME_CARDS.map(({ Icon, title, body }, i) => (
            <li
              key={title}
              className="rounded-2xl bg-[#EEF5F2] border border-[#0F4C3A]/10 p-3.5 md:p-4 flex md:flex-col gap-3 md:gap-2.5"
            >
              <span className="relative w-10 h-10 shrink-0 rounded-xl bg-white/90 border border-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center">
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                <span className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] rounded-full bg-[#0F4C3A] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {i + 1}
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[14px] font-semibold text-[#1D1D1F] tracking-tight">
                  {title}
                </span>
                <span className="block text-[13px] leading-relaxed text-[#4A5550] mt-0.5">{body}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col-reverse md:flex-row md:items-center gap-2.5">
          <button
            type="button"
            onClick={skip}
            className="md:mr-auto min-h-[40px] px-3 self-center md:self-auto rounded-full text-[13px] font-medium text-[#52645E] hover:text-[#1D1D1F] underline-offset-4 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            Lewati
          </button>
          <button
            type="button"
            onClick={tour}
            className="min-h-[46px] px-5 rounded-full bg-white border border-[#0F4C3A]/15 text-[14px] font-semibold text-[#0F4C3A] hover:bg-[#EEF5F2] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            Tur Singkat (30 dtk)
          </button>
          <button
            ref={primaryRef}
            type="button"
            onClick={finish}
            className="min-h-[46px] px-6 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(15,76,58,0.22)] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C3A]/40"
          >
            Mulai Eksplorasi
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Lapis 2: Contextual Spotlight ──────────────────────────────────────────

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;
const GAP = 14;
const EDGE = 12;
/** Tinggi navigasi situs yang lengket di atas (desktop). */
const TOP_SAFE = 76;

function sameBox(a: Box | null, b: Box | null) {
  return !!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;
}

function findTarget(step: number) {
  return document.querySelector<HTMLElement>(`[data-onboarding="step-${step + 1}"]`);
}

/** Letakkan kartu di sisi target yang masih punya ruang; tanpa ruang → menempel di bawah layar. */
function placeCard(target: Box | null, card: { w: number; h: number }, vw: number, vh: number) {
  const clampX = (x: number) => Math.min(Math.max(x, EDGE), vw - card.w - EDGE);
  const clampY = (y: number) => Math.min(Math.max(y, EDGE), vh - card.h - EDGE);
  if (!target) return { left: clampX((vw - card.w) / 2), top: clampY((vh - card.h) / 2) };
  const r = {
    top: target.top,
    left: target.left,
    right: target.left + target.width,
    bottom: target.top + target.height,
  };
  const below = () =>
    r.bottom + GAP + card.h <= vh - EDGE
      ? { top: r.bottom + GAP, left: clampX(r.left + target.width / 2 - card.w / 2) }
      : null;
  const above = () =>
    r.top - GAP - card.h >= EDGE
      ? { top: r.top - GAP - card.h, left: clampX(r.left + target.width / 2 - card.w / 2) }
      : null;
  const right = () =>
    r.right + GAP + card.w <= vw - EDGE
      ? { left: r.right + GAP, top: clampY(r.top + target.height / 2 - card.h / 2) }
      : null;
  const left = () =>
    r.left - GAP - card.w >= EDGE
      ? { left: r.left - GAP - card.w, top: clampY(r.top + target.height / 2 - card.h / 2) }
      : null;
  const order = target.height > vh * 0.45 ? [right, left, below, above] : [below, above, right, left];
  for (const fn of order) {
    const pos = fn();
    if (pos) return pos;
  }
  return { left: clampX((vw - card.w) / 2), top: vh - card.h - EDGE };
}

function SpotlightTour({ layout, step }: { layout: StudioLayout; step: number }) {
  const steps = TOUR_STEPS[layout];
  const total = steps.length;
  const current = steps[Math.min(step, total - 1)];
  const titleId = useId();
  const descId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [cardSize, setCardSize] = useState({ w: 340, h: 190 });
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const compact = useMediaQuery(MOBILE_QUERY);
  const reduced = useMediaQuery(REDUCED_QUERY);
  useDialogFocus(cardRef, nextRef);

  const close = useCallback((done: boolean) => {
    writeOnboardingRecord(done ? { completed: true } : { skipped: true });
    onboarding.close();
  }, []);
  const next = useCallback(() => (step >= total - 1 ? close(true) : onboarding.goTo(step + 1)), [step, total, close]);
  const back = useCallback(() => step > 0 && onboarding.goTo(step - 1), [step]);

  // Gulir halus ke target bila belum terlihat utuh (di bawah navigasi lengket).
  useEffect(() => {
    const el = findTarget(step);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const bottomSafe = window.innerHeight - 16;
    if (r.top >= TOP_SAFE && r.bottom <= bottomSafe) return;
    const room = bottomSafe - TOP_SAFE;
    const delta = r.height <= room ? (r.top < TOP_SAFE ? r.top - TOP_SAFE : r.bottom - bottomSafe) : r.top - TOP_SAFE;
    window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
  }, [step, reduced]);

  // Ikuti posisi target setiap frame (gulir, ubah ukuran, elemen lengket).
  useEffect(() => {
    let raf = 0;
    let last: Box | null = null;
    const loop = () => {
      const el = findTarget(step);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let next: Box | null = null;
      if (el) {
        const r = el.getBoundingClientRect();
        // Potong ke area layar agar sorotan tidak keluar dari viewport.
        const top = Math.max(r.top - PAD, 4);
        const left = Math.max(r.left - PAD, 4);
        const bottom = Math.min(r.bottom + PAD, vh - 4);
        const right = Math.min(r.right + PAD, vw - 4);
        if (bottom > top && right > left) {
          next = {
            top: Math.round(top),
            left: Math.round(left),
            width: Math.round(right - left),
            height: Math.round(bottom - top),
          };
        }
      }
      if (!sameBox(next, last) || (next === null) !== (last === null)) {
        last = next;
        setBox(next);
      }
      setViewport((v) => (v.w === vw && v.h === vh ? v : { w: vw, h: vh }));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  // Ukur kartu untuk penempatan. Kartu dipasang ulang tiap langkah (animasi masuk), jadi amati
  // elemen yang baru; pakai ukuran tata letak (offset*) agar skala animasi tidak ikut terukur.
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return; // elemen sudah dilepas
      setCardSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step]);

  // Fokus tombol utama setiap ganti langkah.
  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Keyboard: Esc tutup, panah kiri/kanan pindah langkah.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close, next, back]);

  // HP: kartu menempel di atas/bawah layar, menjauhi target.
  let cardStyle: React.CSSProperties;
  if (compact) {
    const targetCenter = box ? box.top + box.height / 2 : viewport.h;
    const dockTop = box !== null && targetCenter > viewport.h * 0.55;
    cardStyle = dockTop
      ? { left: EDGE, right: EDGE, top: `calc(${EDGE}px + env(safe-area-inset-top))` }
      : { left: EDGE, right: EDGE, bottom: `calc(${EDGE}px + env(safe-area-inset-bottom))` };
  } else {
    const pos = viewport.w
      ? placeCard(box, { w: cardSize.w, h: cardSize.h }, viewport.w, viewport.h)
      : { left: -9999, top: -9999 };
    cardStyle = { left: pos.left, top: pos.top, width: 340 };
  }

  return (
    <div data-onboarding-layer="tour" className="fixed inset-0 z-[72]">
      {/* Lapisan tipis penahan klik; sorotan memberi tint lembut di luar target */}
      <div className="absolute inset-0" aria-hidden="true" />
      {box ? (
        <div
          aria-hidden="true"
          data-onboarding-spotlight
          className="absolute rounded-2xl pointer-events-none kk-onb-spot"
          style={{
            top: box.top,
            left: box.left,
            width: box.width,
            height: box.height,
            boxShadow:
              "0 0 0 2px rgba(255,255,255,0.9), 0 0 0 4px rgba(15,76,58,0.35), 0 0 0 9999px rgba(15,46,36,0.20)",
          }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[#0F2E24]/20" />
      )}

      <div
        ref={cardRef}
        key={step}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-onboarding-card
        className="absolute rounded-2xl bg-[#F8FAF9]/[0.96] backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_18px_44px_rgba(15,46,36,0.18),0_2px_8px_rgba(15,46,36,0.06)] p-4 kk-onb-pop"
        style={cardStyle}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="text-[12px] font-semibold text-[#0F4C3A] tabular-nums"
              aria-label={`Langkah ${step + 1} dari ${total}`}
            >
              {step + 1} / {total}
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-200 ${i === step ? "w-4 bg-[#0F4C3A]" : "w-1.5 bg-[#0F4C3A]/20"}`}
                />
              ))}
            </span>
          </div>
          <button
            type="button"
            aria-label="Tutup tur"
            onClick={() => close(false)}
            className="w-8 h-8 -mr-1.5 rounded-full inline-flex items-center justify-center text-[#52645E] hover:bg-[#0F4C3A]/[0.06] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        <h2 id={titleId} className="font-display text-[16px] font-semibold tracking-tight text-[#1D1D1F] mt-2">
          {current.title}
        </h2>
        <p id={descId} className="text-[13.5px] leading-relaxed text-[#4A5550] mt-1">
          {current.body}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="min-h-[40px] px-3 -ml-1 rounded-full inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F4C3A] disabled:opacity-0 hover:bg-[#0F4C3A]/[0.05] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} /> Kembali
          </button>
          <button
            ref={nextRef}
            type="button"
            onClick={next}
            className="min-h-[40px] px-4 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-white text-[13px] font-semibold inline-flex items-center gap-1 transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C3A]/40"
          >
            {step >= total - 1 ? "Selesai" : "Lanjut"}
            {step < total - 1 && <ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </div>
  );
}

export type { OnboardingMode };
