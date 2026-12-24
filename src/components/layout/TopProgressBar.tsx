"use client";

import React, { useEffect, useState } from "react";
import { useSitePathname } from "@/lib/useSitePathname";

export function TopProgressBar() {
  const pathname = useSitePathname();
  const [widthPct, setWidthPct] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t0 = setTimeout(() => {
      setVisible(true);
      setWidthPct(40);
    }, 0);
    const t1 = setTimeout(() => setWidthPct(85), 90);
    const t2 = setTimeout(() => setWidthPct(100), 210);
    const t3 = setTimeout(() => {
      setVisible(false);
      setWidthPct(0);
    }, 440);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname]);

  if (!visible && widthPct === 0) return null;

  return (
    <div
      className={`fixed top-0 inset-x-0 h-[3px] z-[90] pointer-events-none transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="h-full bg-[#0F4C3A] transition-[width] duration-150 ease-out shadow-[0_0_8px_rgba(15,76,58,0.45)]"
        style={{ width: `${widthPct}%` }}
      />
    </div>
  );
}
