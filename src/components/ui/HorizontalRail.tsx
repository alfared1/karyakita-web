"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalRailProps {
  children: React.ReactNode;
  scrollStep?: number;
  className?: string;
  /** Kelas tambahan untuk elemen rel (mis. "rail-gap-compact"). */
  railClassName?: string;
}

export function HorizontalRail({
  children,
  scrollStep = 360,
  className = "",
  railClassName = "",
}: HorizontalRailProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = railRef.current;
    if (!el) return;

    const handleResize = () => updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", handleResize);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", handleResize);
    };
  }, [updateScrollState, children]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = railRef.current;
    if (!el) return;
    // Geser tepat satu kartu (lebar kartu pertama + jarak antarkartu); cadangan: scrollStep.
    const first = el.firstElementChild as HTMLElement | null;
    const second = first?.nextElementSibling as HTMLElement | null;
    const step = first && second ? second.offsetLeft - first.offsetLeft : scrollStep;
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <div className={`relative group ${className}`}>
      {/* Panah kiri (desktop) — di HP menutupi isi kartu, cukup geser jari */}
      <button
        type="button"
        onClick={() => scrollByAmount("left")}
        disabled={!canScrollLeft}
        aria-label="Geser kartu ke kiri"
        className={`hidden md:flex items-center justify-center w-10 h-10 rounded-full glass-arrow apple-press absolute md:-left-3 top-1/2 -translate-y-1/2 z-20 transition-opacity duration-200 ${
          canScrollLeft
            ? "opacity-95 hover:opacity-100 text-white cursor-pointer"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronLeft className="w-5 h-5 text-white" />
      </button>

      {/* Scrollable Horizontal Rail */}
      <div ref={railRef} className={`card-rail ${railClassName}`}>
        {children}
      </div>

      {/* Panah kanan — hijau kontras, juga tampil di HP sebagai petunjuk ada kartu lain */}
      <button
        type="button"
        onClick={() => scrollByAmount("right")}
        disabled={!canScrollRight}
        aria-label="Geser kartu ke kanan"
        className={`flex items-center justify-center w-10 h-10 rounded-full glass-arrow apple-press absolute right-1 md:-right-3 top-1/2 -translate-y-1/2 z-20 transition-opacity duration-200 ${
          canScrollRight
            ? "opacity-95 hover:opacity-100 text-white cursor-pointer"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronRight className="w-5 h-5 text-white" />
      </button>
    </div>
  );
}
