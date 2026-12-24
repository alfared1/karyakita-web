"use client";

import React, { useEffect, useState } from "react";
import { useSitePathname } from "@/lib/useSitePathname";
import { BrandLogo } from "@/components/layout/BrandLogo";

/** Kunci sessionStorage: splash pembuka hanya tampil sekali per sesi tab. */
export const SPLASH_SEEN_KEY = "kk_splash_seen";

/**
 * Dijalankan di <head> sebelum halaman tampil: bila splash pembuka sudah pernah
 * tampil di sesi ini, sembunyikan sejak awal agar tidak berkedip.
 */
export const SPLASH_BOOT_SCRIPT = `try{if(sessionStorage.getItem("${SPLASH_SEEN_KEY}"))document.documentElement.classList.add("kk-splash-seen")}catch(e){}`;

// Waktu (ms) — selaras dengan animasi CSS .kk-splash-initial & .kk-route-splash
const INITIAL_TOTAL_MS = 1400; // 900 tampil + 500 fade-out
const ROUTE_HOLD_MS = 420;
const ROUTE_FADE_MS = 280;
const PENDING_RESET_MS = 4000;

type RoutePhase = "idle" | "in" | "out";

/** Link internal yang akan memicu perpindahan halaman (bukan tab baru, hash, atau unduhan). */
function isInternalNavClick(event: MouseEvent): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  return url.pathname !== window.location.pathname;
}

/** Splash pembuka (initial load) — tanpa data URL agar ikut dirender statis. */
export function SplashScreen() {
  // Markup dirender sejak server agar langsung menutup layar; durasi & fade diatur CSS
  // sehingga tidak bergantung pada kecepatan hidrasi. Setelah selesai, elemen dilepas.
  const [initialMounted, setInitialMounted] = useState(true);

  useEffect(() => {
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // sessionStorage tidak tersedia — abaikan
    }
    const t = setTimeout(() => setInitialMounted(false), INITIAL_TOTAL_MS);
    return () => clearTimeout(t);
  }, []);

  if (!initialMounted) return null;

  return (
    <div className="kk-splash-initial" role="status" aria-label="Memuat KaryaKita AI">
      <div className="kk-splash-initial-inner flex flex-col items-center text-center gap-4">
        <div className="rounded-[22px] shadow-[0_18px_44px_rgba(15,76,58,0.28)]">
          <BrandLogo variant="light" size={76} roundedClass="rounded-[22px]" showWordmark={false} />
        </div>
        <div className="space-y-1">
          <p className="font-display text-2xl font-extrabold text-[#0F4C3A] tracking-tight">KaryaKita AI</p>
          <p className="text-xs font-medium text-[#5F6662]">Karya Cerdas untuk Pertumbuhan Bersama</p>
        </div>
      </div>
    </div>
  );
}

/** Splash ringan saat berpindah halaman (dibungkus <Suspense> di layout). */
export function RouteSplash() {
  const pathname = useSitePathname();
  const [phase, setPhase] = useState<RoutePhase>("idle");
  const [runId, setRunId] = useState(0);
  const [pendingNav, setPendingNav] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  // Pathname berubah: bila transisi sudah dimulai dari klik tautan, jangan ulangi;
  // bila tidak (tombol kembali/maju, router.push), mainkan sekarang.
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (pendingNav) {
      setPendingNav(false);
    } else {
      setPhase("in");
      setRunId((n) => n + 1);
    }
  }

  // Mulai transisi tepat saat tautan internal diklik agar terasa instan.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!isInternalNavClick(event)) return;
      setPendingNav(true);
      setPhase("in");
      setRunId((n) => n + 1);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (runId === 0) return;
    const hold = setTimeout(() => setPhase("out"), ROUTE_HOLD_MS);
    const done = setTimeout(() => setPhase("idle"), ROUTE_HOLD_MS + ROUTE_FADE_MS);
    return () => {
      clearTimeout(hold);
      clearTimeout(done);
    };
  }, [runId]);

  // Navigasi yang dibatalkan tidak boleh membuat transisi berikutnya terlewat.
  useEffect(() => {
    if (!pendingNav) return;
    const t = setTimeout(() => setPendingNav(false), PENDING_RESET_MS);
    return () => clearTimeout(t);
  }, [pendingNav]);

  if (phase === "idle") return null;

  return (
    <div
      key={runId}
      aria-hidden="true"
      className={`kk-route-splash ${phase === "out" ? "kk-route-splash-out" : ""}`}
    >
      <div className="kk-route-splash-emblem rounded-[18px] shadow-[0_12px_32px_rgba(15,76,58,0.22)]">
        <BrandLogo variant="light" size={56} roundedClass="rounded-[18px]" showWordmark={false} />
      </div>
    </div>
  );
}
