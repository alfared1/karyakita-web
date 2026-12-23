"use client";

import React from "react";
import { PERIOD_LABEL, type Period } from "./data";
import { useDemo } from "./store";

export function Card({
  className = "",
  children,
  as: Tag = "section",
  ...rest
}: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "article" }) {
  return (
    <Tag
      className={`rounded-2xl border border-[rgba(15,76,58,0.08)] bg-white shadow-[0_1px_2px_rgba(15,76,58,0.04),0_8px_24px_-12px_rgba(15,76,58,0.10)] ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardTitle({ title, caption, right }: { title: string; caption?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h3 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">{title}</h3>
        {caption && <p className="mt-0.5 text-xs text-neutral-500">{caption}</p>}
      </div>
      {right}
    </div>
  );
}

/** Apple Underline Tabs — teks polos dengan garis 2px Deep Emerald pada tab aktif. */
export function UnderlineTabs<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
}: {
  value: T;
  options: { value: T; label: React.ReactNode; count?: number }[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={`flex items-end gap-6 overflow-x-auto border-b border-neutral-200 [scrollbar-width:none] ${className}`}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative -mb-px shrink-0 whitespace-nowrap pb-2.5 pt-1 text-[13.5px] font-semibold transition-colors duration-200 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
              active ? "text-[#0F4C3A]" : "text-neutral-500 hover:text-[#1D1D1F]"
            }`}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span className={`ml-1.5 text-xs tabular-nums ${active ? "text-[#0F4C3A]/70" : "text-neutral-400"}`}>{opt.count}</span>
            )}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0F4C3A] transition-transform duration-300 ease-out ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export function PeriodTabs({ className = "" }: { className?: string }) {
  const { state, dispatch } = useDemo();
  return (
    <UnderlineTabs<Period>
      ariaLabel="Filter periode"
      value={state.period}
      onChange={(period) => dispatch({ type: "period", period })}
      options={(Object.keys(PERIOD_LABEL) as Period[]).map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
      className={className}
    />
  );
}

/** Segmented control ala Apple untuk switcher utama di top bar. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  size = "md",
}: {
  value: T;
  options: { value: T; label: React.ReactNode; icon?: React.ReactNode }[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`inline-grid grid-flow-col auto-cols-fr gap-0.5 rounded-xl bg-[#0F4C3A]/[0.06] p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] font-semibold transition-[background-color,color,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
              size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-[13px]"
            } ${active ? "bg-white text-[#0F4C3A] shadow-[0_1px_3px_rgba(15,76,58,0.14)]" : "text-neutral-500 hover:text-[#1D1D1F]"}`}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  className = "",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
        checked ? "text-[#0F4C3A]" : "text-neutral-600 hover:text-[#1D1D1F]"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-[#0F4C3A]" : "bg-neutral-300"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export type BadgeTone = "emerald" | "amber" | "neutral" | "mint";

export function Badge({ tone, children, className = "" }: { tone: BadgeTone; children: React.ReactNode; className?: string }) {
  const styles: Record<BadgeTone, string> = {
    emerald: "bg-[#0F4C3A]/[0.08] text-[#0F4C3A]",
    amber: "bg-[#B45309]/[0.10] text-[#92400E]",
    neutral: "bg-neutral-100 text-neutral-600",
    mint: "bg-[#EEF5F2] text-[#0F4C3A]",
  };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${styles[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ModuleHeader({ title, desc, right }: { title: string; desc: string; right?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="font-display text-[22px] sm:text-2xl font-bold tracking-tight text-[#1D1D1F]">{title}</h1>
        <p className="text-sm text-[#5F6662]">{desc}</p>
      </div>
      {right}
    </header>
  );
}

export const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C3A] text-white font-semibold transition-[background-color,transform] duration-150 hover:bg-[#0B3D2E] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/35 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export const GHOST_BTN =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[rgba(15,76,58,0.14)] bg-white text-[#0F4C3A] font-semibold transition-colors duration-150 hover:bg-[#EEF5F2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 disabled:cursor-not-allowed disabled:opacity-50";

export const ICON_BTN =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-neutral-600 transition-colors hover:bg-[#0F4C3A]/[0.06] hover:text-[#0F4C3A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30";

export function useFresh() {
  const { state } = useDemo();
  return (id: string) => state.fresh.includes(id);
}

/** Label halus di judul kartu saat cross-filter aktif. */
export function FilteredBadge() {
  const { state } = useDemo();
  const cross = state.filters.cross;
  if (!cross) return null;
  return (
    <span data-filtered-badge="" className="dd-fade inline-flex max-w-full items-center truncate rounded-full bg-[#EEF5F2] px-2 py-0.5 text-[11px] font-medium text-[#0F4C3A]">
      Tersaring: {cross.label}
    </span>
  );
}
