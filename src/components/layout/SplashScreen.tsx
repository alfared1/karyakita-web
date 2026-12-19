"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const runSplashSequence = useCallback(() => {
    clearTimers();
    setVisible(true);
    setFadingOut(false);
    setProgress(0);

    const startedAt = Date.now();
    const durationMs = 1250;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const ratio = Math.min(1, elapsed / durationMs);
      // Eased curve so progress moves smoothly from 0% to 100%
      const easedPct = Math.min(
        100,
        Math.round((1 - Math.pow(1 - ratio, 2.2)) * 100)
      );
      setProgress(easedPct);

      if (ratio >= 1) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setProgress(100);
        setFadingOut(true);
        fadeTimerRef.current = setTimeout(() => {
          setVisible(false);
          setFadingOut(false);
        }, 280);
      }
    }, 24);
  }, [clearTimers]);

  useEffect(() => {
    try {
      const hasSeen = sessionStorage.getItem("kk_splash_seen");
      if (!hasSeen) {
        sessionStorage.setItem("kk_splash_seen", "1");
        const initFrame = requestAnimationFrame(() => runSplashSequence());
        const onReplay = () => runSplashSequence();
        window.addEventListener("kk:replay-splash", onReplay);
        return () => {
          cancelAnimationFrame(initFrame);
          window.removeEventListener("kk:replay-splash", onReplay);
          clearTimers();
        };
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }

    const onReplay = () => runSplashSequence();
    window.addEventListener("kk:replay-splash", onReplay);
    return () => {
      window.removeEventListener("kk:replay-splash", onReplay);
      clearTimers();
    };
  }, [clearTimers, runSplashSequence]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 karyakita-green-aurora transition-all duration-300 ${
        fadingOut ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
      aria-label="Memuat KaryaKita AI"
    >
      <div className="flex flex-col items-center text-center max-w-xs w-full space-y-5">
        <div className="animate-logo-morph shadow-xl rounded-[22px]">
          <BrandLogo
            variant="light"
            size={76}
            roundedClass="rounded-[22px]"
            showWordmark={false}
          />
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-2xl font-extrabold text-[#0F4C3A] tracking-tight">
            KaryaKita
          </h1>
          <p className="text-xs font-medium text-[#5F6662]">
            Karya Cerdas untuk Pertumbuhan Bersama
          </p>
        </div>

        <div className="w-full space-y-2 pt-1">
          <div className="w-full h-1.5 rounded-full bg-[#0F4C3A]/10 overflow-hidden">
            <div
              className="h-full rounded-full btn-emerald-grad transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#5F6662] tabular-nums">
            <span>Menyiapkan Studio</span>
            <span className="text-[#0F4C3A] font-bold">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
