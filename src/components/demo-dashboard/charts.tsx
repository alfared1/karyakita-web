"use client";

import React, { useEffect, useRef, useState } from "react";
import { compact, percent, rupiah } from "./data";

type Point = [number, number];
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Kurva monoton (tidak melampaui titik data, tidak turun di bawah nol). */
function monotonePath(pts: Point[]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t: number[] = new Array(n);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  }
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i];
    d += ` C${r2(pts[i][0] + h / 3)},${r2(pts[i][1] + (t[i] * h) / 3)} ${r2(pts[i + 1][0] - h / 3)},${r2(pts[i + 1][1] - (t[i + 1] * h) / 3)} ${r2(pts[i + 1][0])},${r2(pts[i + 1][1])}`;
  }
  return d;
}

const PATH_TRANSITION = { transition: "d 450ms cubic-bezier(0.22, 1, 0.36, 1)" } as React.CSSProperties;
const HINT = "Klik grafik untuk Cross-Filter · Klik kartu untuk Drill-Down";

/* ------------------------------------------------------------------ */
/* Sparkline                                                            */
/* ------------------------------------------------------------------ */

export function Sparkline({ values, color, className }: { values: number[]; color: string; className?: string }) {
  const w = 120;
  const h = 36;
  const list = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0];
  const min = Math.min(...list);
  const range = Math.max(...list) - min || 1;
  const line = monotonePath(list.map((v, i) => [(i / (list.length - 1)) * w, h - 3 - ((v - min) / range) * (h - 6)]));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={color} fillOpacity={0.08} style={PATH_TRANSITION} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={PATH_TRANSITION} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Executive tooltip                                                    */
/* ------------------------------------------------------------------ */

export type ValueFormat = (n: number) => string;
const RUPIAH_DIFF: ValueFormat = (n) => `Rp${compact(n)}`;

export function ExecutiveChartTooltip({
  title,
  realization,
  target,
  targetLabel = "Target",
  inverse = false,
  format = rupiah,
  formatDiff = RUPIAH_DIFF,
  className = "",
  style,
}: {
  title: string;
  realization: number;
  /** Tanpa target (mis. rekap absen) hanya nilai realisasi yang ditampilkan. */
  target?: number;
  targetLabel?: string;
  /** Untuk biaya: capaian di bawah anggaran dianggap baik. */
  inverse?: boolean;
  format?: ValueFormat;
  formatDiff?: ValueFormat;
  className?: string;
  style?: React.CSSProperties;
}) {
  const hasTarget = target !== undefined;
  const tgt = target ?? 0;
  const ratio = tgt > 0 ? realization / tgt : null;
  const diff = realization - tgt;
  const good = ratio === null || (inverse ? ratio <= 1 : ratio >= 1);
  const sign = diff >= 0 ? "+" : "−";
  return (
    <div
      role="tooltip"
      data-exec-tooltip=""
      className={`pointer-events-none min-w-[230px] rounded-xl border border-[#0F4C3A]/12 bg-white/95 p-3.5 shadow-lg backdrop-blur-md ${className}`}
      style={style}
    >
      <p className="font-display text-[13px] font-bold leading-snug text-[#1D1D1F]">{title}</p>
      <dl className="mt-2 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-500">Realisasi</dt>
          <dd className="font-semibold text-[#1D1D1F]">{format(realization)}</dd>
        </div>
        {hasTarget && (
          <>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-neutral-500">{targetLabel}</dt>
              <dd className="font-medium text-neutral-700">{format(tgt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-neutral-500">Capaian</dt>
              <dd className={`font-semibold ${good ? "text-[#0F4C3A]" : "text-[#B45309]"}`}>{ratio === null ? "—" : percent(ratio)}</dd>
            </div>
          </>
        )}
      </dl>
      {ratio !== null && (
        <p
          className={`mt-2 inline-flex rounded-md px-2 py-1 text-[11.5px] font-semibold tabular-nums ${
            good ? "bg-[#0F4C3A]/[0.08] text-[#0F4C3A]" : "bg-[#B45309]/[0.10] text-[#92400E]"
          }`}
        >
          {sign}
          {formatDiff(Math.abs(diff))} ({sign}
          {percent(Math.abs(ratio - 1))}) vs {targetLabel.toLowerCase()}
        </p>
      )}
      <p className="mt-2.5 border-t border-neutral-100 pt-2 text-[10.5px] leading-snug text-neutral-400">{HINT}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Grafik utama: batang Realisasi + garis Target                        */
/* ------------------------------------------------------------------ */

function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  for (const f of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (f * exp >= value) return f * exp;
  return 10 * exp;
}

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function RealizationChart({
  labels,
  fullLabels,
  real,
  target,
  barColor,
  targetColor,
  targetLabel,
  inverse,
  selected,
  onSelect,
  ariaLabel,
  format,
  formatDiff,
  axisFormat = compact,
  maxValue,
}: {
  labels: string[];
  fullLabels: string[];
  real: (number | null)[];
  target: number[];
  barColor: string;
  targetColor: string;
  targetLabel: string;
  inverse: boolean;
  selected: number | null;
  onSelect: (index: number) => void;
  ariaLabel: string;
  format?: ValueFormat;
  formatDiff?: ValueFormat;
  axisFormat?: ValueFormat;
  /** Batas atas sumbu tetap (mis. 100 untuk persentase). */
  maxValue?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>(640);
  const [active, setActive] = useState<number | null>(null);
  const height = 288; // = h-72
  const pad = { l: 48, r: 8, t: 14, b: 28 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const n = labels.length;
  const step = innerW / n;
  const barW = Math.max(3, Math.min(28, step * 0.62));
  const top = maxValue ?? niceMax(Math.max(0, ...real.filter((v): v is number => v !== null), ...target) * 1.08);
  const cx = (i: number) => pad.l + step * (i + 0.5);
  const y = (v: number) => pad.t + innerH - (v / top) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * top);
  const every = Math.ceil(n / Math.max(2, Math.floor(innerW / 58)));
  const targetPath = monotonePath(target.map((v, i) => [cx(i), y(v)]));

  const indexAt = (e: { clientX: number; currentTarget: HTMLDivElement }) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return Math.min(n - 1, Math.max(0, Math.floor((e.clientX - rect.left - pad.l) / step)));
  };
  const choose = (i: number) => {
    if (real[i] !== null) onSelect(i);
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") setActive((i) => Math.min(n - 1, (i ?? -1) + 1));
    else if (e.key === "ArrowLeft") setActive((i) => Math.max(0, (i ?? n) - 1));
    else if ((e.key === "Enter" || e.key === " ") && active !== null) choose(active);
    else return;
    e.preventDefault();
  };

  // Berjangkar ke sisi yang lebih lapang agar tooltip (lebarnya bervariasi) tak pernah keluar kartu.
  const tipStyle: React.CSSProperties =
    active === null ? {} : cx(active) < width / 2 ? { left: Math.max(0, cx(active) - 24) } : { right: Math.max(0, width - cx(active) - 24) };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      tabIndex={0}
      data-main-chart=""
      onPointerMove={(e) => setActive(indexAt(e))}
      onPointerLeave={() => setActive(null)}
      onClick={(e) => choose(indexAt(e))}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      className="relative h-72 w-full cursor-pointer select-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/25"
    >
      <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke="#0F4C3A" strokeOpacity={t === 0 ? 0.16 : 0.07} />
            <text x={pad.l - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-neutral-400 text-[11px] tabular-nums">
              {axisFormat(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % every === 0 ? (
            <text key={l + i} x={cx(i)} y={height - 8} textAnchor="middle" className="fill-neutral-400 text-[11px] tabular-nums">
              {l}
            </text>
          ) : null,
        )}
        {active !== null && <rect x={pad.l + step * active} y={pad.t} width={step} height={innerH} fill="#0F4C3A" fillOpacity={0.04} rx={6} />}
        {real.map((v, i) => {
          if (v === null) return null;
          const h = Math.max(v > 0 ? 2 : 0, innerH - (y(v) - pad.t));
          const yy = pad.t + innerH - h;
          const isSel = selected === i;
          const dim = selected !== null && !isSel;
          return (
            <rect
              key={i}
              data-bar={i}
              x={cx(i) - barW / 2}
              y={yy}
              width={barW}
              height={h}
              rx={Math.min(4, barW / 3)}
              fill={barColor}
              stroke={isSel ? "#0F4C3A" : "none"}
              strokeWidth={isSel ? 2 : 0}
              style={{ y: yy, height: h, opacity: dim ? 0.25 : 1, transition: "y 450ms ease, height 450ms ease, opacity 200ms ease" } as React.CSSProperties}
            />
          );
        })}
        {selected !== null && real[selected] !== null && (
          <rect
            x={cx(selected) - barW / 2 - 3.5}
            y={y(real[selected] as number) - 3.5}
            width={barW + 7}
            height={pad.t + innerH - y(real[selected] as number) + 3.5}
            rx={6}
            fill="none"
            stroke="#0F4C3A"
            strokeOpacity={0.25}
            strokeWidth={1.5}
          />
        )}
        <path d={targetPath} fill="none" stroke={targetColor} strokeWidth={1.75} strokeDasharray="5 5" strokeLinecap="round" style={PATH_TRANSITION} />
      </svg>

      {active !== null && (
        <ExecutiveChartTooltip
          className="absolute top-1 z-10 max-w-full"
          style={tipStyle}
          title={fullLabels[active]}
          realization={real[active] ?? 0}
          target={target[active]}
          targetLabel={targetLabel}
          inverse={inverse}
          format={format}
          formatDiff={formatDiff}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Diagram donat interaktif                                             */
/* ------------------------------------------------------------------ */

export interface DonutItem {
  key: string;
  label: string;
  value: number;
  target?: number;
  color: string;
}

export function DonutChart({
  items,
  totalLabel,
  selected,
  onSelect,
  targetLabel,
  inverse,
  format,
  formatTotal = (n: number) => `Rp${compact(n)}`,
}: {
  items: DonutItem[];
  totalLabel: string;
  selected: string | null;
  /** Tanpa onSelect, donat hanya untuk dibaca (tidak menyaring). */
  onSelect?: (item: DonutItem) => void;
  targetLabel: string;
  inverse: boolean;
  format?: ValueFormat;
  formatTotal?: ValueFormat;
}) {
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const total = items.reduce((s, i) => s + i.value, 0);
  const radius = 42;
  const circ = 2 * Math.PI * radius;
  const gap = items.filter((i) => i.value > 0).length > 1 ? 1.6 : 0;
  const focusItem = selected ? items.find((i) => i.key === selected) : hover ? items[hover.i] : null;
  let offset = 0;

  const tipPos = (x: number, y: number): React.CSSProperties => {
    const w = typeof window === "undefined" ? 1200 : window.innerWidth;
    const h = typeof window === "undefined" ? 800 : window.innerHeight;
    const left = Math.max(8, Math.min(x + 16, w - 250));
    const top = y + 210 > h ? Math.max(8, y - 216) : y + 16;
    return { left, top };
  };

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="relative h-44 w-44 shrink-0" data-donut="">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="group" aria-label="Diagram donat komposisi">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#EEF5F2" strokeWidth={13} />
          {total > 0 &&
            items.map((item, i) => {
              const len = (item.value / total) * circ;
              const isSel = selected === item.key;
              const dim = selected !== null && !isSel;
              const seg = (
                <circle
                  key={item.key}
                  data-slice={item.key}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={isSel || hover?.i === i ? 16 : 13}
                  strokeDasharray={`${Math.max(0, len - gap)} ${circ}`}
                  strokeDashoffset={-offset}
                  opacity={dim ? 0.25 : 1}
                  className="cursor-pointer transition-[stroke-dasharray,stroke-dashoffset,opacity,stroke-width] duration-500 ease-out"
                  onPointerMove={(e) => setHover({ i, x: e.clientX, y: e.clientY })}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => item.value > 0 && onSelect?.(item)}
                  style={onSelect ? undefined : { cursor: "default" }}
                />
              );
              offset += len;
              return seg;
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-7 text-center">
          <span className="text-[11px] font-medium leading-tight text-neutral-500">{focusItem ? focusItem.label : totalLabel}</span>
          <span className="mt-0.5 font-display text-lg font-bold tabular-nums text-[#1D1D1F]">
            {focusItem ? percent(total ? focusItem.value / total : 0) : formatTotal(total)}
          </span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-1.5">
        {items.map((item, i) => {
          const isSel = selected === item.key;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-pressed={isSel}
                disabled={!onSelect}
                onClick={() => item.value > 0 && onSelect?.(item)}
                onPointerEnter={() => setHover({ i, x: -1, y: -1 })}
                onPointerLeave={() => setHover(null)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-[background-color,opacity] enabled:cursor-pointer ${
                  isSel ? "bg-[#EEF5F2] ring-1 ring-[#0F4C3A]/20" : "hover:bg-[#EEF5F2]/60"
                } ${selected !== null && !isSel ? "opacity-40" : ""}`}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-neutral-600">{item.label}</span>
                <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#1D1D1F]">{percent(total ? item.value / total : 0)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {hover && hover.x >= 0 && items[hover.i] && (
        <ExecutiveChartTooltip
          className="fixed z-[70]"
          style={tipPos(hover.x, hover.y)}
          title={items[hover.i].label}
          realization={items[hover.i].value}
          target={items[hover.i].target}
          targetLabel={targetLabel}
          inverse={inverse}
          format={format}
        />
      )}
    </div>
  );
}
