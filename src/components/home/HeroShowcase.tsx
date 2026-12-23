"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DashboardPanel } from "@/components/home/showcase/DashboardPanel";
import { CorporatePanel } from "@/components/home/showcase/CorporatePanel";
import { StudioPanel } from "@/components/home/showcase/StudioPanel";

const TABS: { id: string; label: string; panel: ReactNode }[] = [
  { id: "dashboard", label: "Dashboard Bisnis", panel: <DashboardPanel /> },
  { id: "corporate", label: "Website Corporate", panel: <CorporatePanel /> },
  { id: "studio", label: "Studio Konsep", panel: <StudioPanel /> },
];

/** Jendela pratinjau di hero. Semua panel menempati sel grid yang sama agar tinggi tidak melompat saat tab diganti. */
export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = TABS.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      data-home-showcase=""
      className="overflow-hidden rounded-[20px] border border-[rgba(15,76,58,0.1)] bg-white shadow-[0_1px_2px_rgba(15,76,58,0.04),0_24px_60px_-24px_rgba(15,76,58,0.18)] md:rounded-3xl"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-[#0F4C3A]/[0.08] bg-[#F8FAF9] px-3 pb-2.5 pt-3 sm:px-4 md:grid md:grid-cols-[1fr_auto_1fr] md:py-2.5">
        <div aria-hidden="true" className="flex gap-1.5 pl-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-full bg-[#CFE0D8]" />
          ))}
        </div>
        <div
          role="tablist"
          aria-label="Contoh hasil karya KaryaKita"
          onKeyDown={onKeyDown}
          className="order-last grid w-full grid-cols-3 rounded-xl bg-[#0F4C3A]/[0.06] p-1 md:order-none md:flex md:w-auto"
        >
          {TABS.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`home-tab-${tab.id}`}
              aria-selected={active === i}
              aria-controls={`home-panel-${tab.id}`}
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              className={`min-h-[44px] cursor-pointer rounded-lg px-1.5 text-[12px] font-semibold leading-tight sm:whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/50 sm:text-[13px] md:min-h-[36px] md:px-5 ${
                active === i
                  ? "bg-white text-[#0F4C3A] shadow-[0_1px_3px_rgba(15,76,58,0.12)]"
                  : "text-[#475569] hover:text-[#0F4C3A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <p className="ml-auto pr-1 text-[11px] text-[#475569]">Data contoh</p>
      </div>

      <div className="grid">
        {TABS.map((tab, i) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`home-panel-${tab.id}`}
            aria-labelledby={`home-tab-${tab.id}`}
            className={`col-start-1 row-start-1 flex min-w-0 flex-col ${
              active === i ? "opacity-100 transition-opacity duration-300 motion-reduce:transition-none" : "invisible opacity-0"
            }`}
          >
            {tab.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
