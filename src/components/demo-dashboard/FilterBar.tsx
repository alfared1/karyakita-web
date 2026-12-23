"use client";

import React from "react";
import { ChevronDown, Lock, X } from "lucide-react";
import { CONFIG } from "./data";
import { hasActiveFilter } from "./engine";
import { useDemo, useRlsUnit } from "./store";
import { PeriodTabs } from "./ui";

function FilterSelect({
  label,
  allLabel,
  value,
  groups,
  onChange,
  name,
}: {
  label: string;
  allLabel: string;
  value: string | null;
  groups: { label?: string; options: string[] }[];
  onChange: (value: string | null) => void;
  name: string;
}) {
  const active = value !== null;
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        name={name}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        data-filter={name}
        className={`h-9 w-full min-w-0 appearance-none truncate rounded-lg border bg-white pl-3 pr-8 text-[13px] font-medium outline-none transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/20 sm:w-auto sm:max-w-[220px] ${
          active ? "border-[#0F4C3A]/35 text-[#0F4C3A]" : "border-[rgba(15,76,58,0.14)] text-neutral-600 hover:border-[#0F4C3A]/30"
        }`}
      >
        <option value="">{allLabel}</option>
        {groups.map((g) =>
          g.label ? (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </optgroup>
          ) : (
            g.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))
          ),
        )}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
    </label>
  );
}

function Chip({ label, onClear, kind }: { label: string; onClear: () => void; kind: string }) {
  return (
    <span
      data-chip={kind}
      className="dd-fade inline-flex max-w-full items-center gap-1 rounded-full bg-[#EEF5F2] py-1 pl-2.5 pr-1 text-xs font-medium text-[#0F4C3A]"
    >
      <span className="truncate">{label}</span>
      <button
        type="button"
        onClick={onClear}
        aria-label={`Lepas filter ${label}`}
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#0F4C3A]/10 cursor-pointer"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

/** Global Filter Bar: satu baris tenang yang memengaruhi semua KPI, grafik, tabel, dan ekspor. */
export function FilterBar() {
  const { state, dispatch } = useDemo();
  const cfg = CONFIG[state.ctx];
  const f = state.filters;
  const active = hasActiveFilter(f);
  const rls = useRlsUnit();
  const staff = state.role === "staf";

  return (
    <div
      data-filter-bar=""
      className="z-20 border-b border-[#0F4C3A]/[0.08] bg-white/90 px-4 py-2.5 backdrop-blur-sm sm:px-6 lg:sticky lg:top-[var(--dd-top)] lg:px-8 print:hidden"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 xl:flex-row xl:items-center xl:gap-5">
        <PeriodTabs className="shrink-0 border-b-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className={`grid shrink-0 gap-2 sm:flex sm:items-center ${staff ? "grid-cols-1" : "grid-cols-2"}`}>
            {rls ? (
              <span
                data-filter-lock=""
                title="Dikunci oleh Row-Level Security peran aktif"
                className="inline-flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-[#B45309]/20 bg-[#B45309]/[0.05] px-3 text-[13px] font-medium text-[#7C2D12]"
              >
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                <span className="truncate">{rls} · Akses Terbatas</span>
              </span>
            ) : (
              <FilterSelect
                name="unit"
                label={cfg.divisionLabel}
                allLabel="Semua Unit"
                value={f.division}
                groups={[{ options: cfg.divisions }]}
                onChange={(value) => dispatch({ type: "division", value })}
              />
            )}
            {!staff && <FilterSelect
              name="unsur"
              label="Unsur / Kategori"
              allLabel="Semua Unsur"
              value={f.category}
              groups={[
                { label: cfg.measureLabel.masuk, options: cfg.masuk.map((c) => c.name) },
                { label: cfg.measureLabel.keluar, options: cfg.keluar.map((c) => c.name) },
              ]}
              onChange={(value) => dispatch({ type: "category", value })}
            />}
          </div>
          {active && (
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5" aria-label="Filter aktif">
              {f.division && <Chip kind="unit" label={f.division} onClear={() => dispatch({ type: "division", value: null })} />}
              {f.category && <Chip kind="unsur" label={`Unsur: ${f.category}`} onClear={() => dispatch({ type: "category", value: null })} />}
              {f.cross && <Chip kind="cross" label={`Tersaring: ${f.cross.label}`} onClear={() => dispatch({ type: "cross", cross: null })} />}
              <button
                type="button"
                onClick={() => dispatch({ type: "resetFilters" })}
                className="ml-auto shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-[#0F4C3A] transition-colors hover:bg-[#EEF5F2] cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
