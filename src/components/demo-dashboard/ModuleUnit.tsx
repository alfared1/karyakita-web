"use client";

import React from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import { CONFIG, DAY, formatShortDate, formatTime, unitNeedsAttention, unitProgress } from "./data";
import { useDashboardEngine, useDemo, useDemoActions, useNow } from "./store";
import { Badge, Card, FilteredBadge, GHOST_BTN, ModuleHeader, useFresh } from "./ui";
import { AttendanceSummary, CheckInPanel } from "./RoleAccess";

export function ModuleUnit() {
  const { state, dispatch } = useDemo();
  const view = useDashboardEngine();
  const { markUnitUpdated } = useDemoActions();
  const now = useNow();
  const isFresh = useFresh();
  const { ctx } = state;
  const cfg = CONFIG[ctx];
  const units = view.units;
  const open = (id: string, label: string) => dispatch({ type: "drillOpen", node: { kind: "unit", id, label } });
  const attention = units.filter((u) => unitNeedsAttention(ctx, u)).length;
  const isLembaga = ctx === "lembaga";

  const updatedLabel = (at: number) =>
    now - at < DAY && formatShortDate(at) === formatShortDate(now) ? `Diperbarui ${formatTime(at)}` : `Diperbarui ${formatShortDate(at)}`;

  return (
    <div className="space-y-5">
      <ModuleHeader
        title={cfg.modules.unit.title}
        desc={cfg.modules.unit.desc}
        right={
          <div className="flex flex-wrap items-center gap-2">
            <FilteredBadge />
            <Badge tone="emerald" className="px-3 py-1 text-xs">
              <span className="tabular-nums">{units.length - attention}</span> Aman
            </Badge>
            <Badge tone="amber" className="px-3 py-1 text-xs">
              <span className="tabular-nums">{attention}</span> Pantau
            </Badge>
          </div>
        }
      />

      {state.role === "staf" && <CheckInPanel />}
      <AttendanceSummary att={view.attendance} onOpen={() => dispatch({ type: "drillOpen", node: { kind: "attendance", label: cfg.attendanceLabel } })} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
        {units.map((u) => {
          const watch = unitNeedsAttention(ctx, u);
          const progress = unitProgress(ctx, u);
          const reason = isLembaga
            ? !u.reported
              ? "Laporan hari ini belum dikirim"
              : u.value < u.min
                ? "Kehadiran di bawah 90%"
                : "Laporan hari ini terkirim"
            : u.value < u.min
              ? `Di bawah batas minimum (${u.min})`
              : watch
                ? `Mendekati batas minimum (${u.min})`
                : `Batas minimum ${u.min}`;
          return (
            <Card
              as="article"
              key={u.id}
              data-unit-card={u.id}
              onClick={() => open(u.id, u.name)}
              className={`group flex cursor-pointer flex-col p-5 transition-[border-color,box-shadow] hover:border-[#0F4C3A]/20 hover:shadow-[0_2px_4px_rgba(15,76,58,0.05),0_16px_32px_-16px_rgba(15,76,58,0.22)] ${isFresh(u.id) ? "dd-flash" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[15px] font-bold leading-snug tracking-tight text-[#1D1D1F]">{u.name}</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {u.sub} · {u.division}
                  </p>
                </div>
                <Badge tone={watch ? "amber" : "emerald"}>{watch ? "Pantau" : "Aman"}</Badge>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-neutral-500">{cfg.unit.metricLabel}</span>
                <span className="font-display text-xl font-bold tabular-nums text-[#1D1D1F]">
                  {u.value}
                  <span className="ml-0.5 text-xs font-semibold text-neutral-500">{isLembaga ? "%" : " unit"}</span>
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEF5F2]"
                role="progressbar"
                aria-label={`${cfg.unit.metricLabel} ${u.name}`}
                aria-valuenow={Math.round(progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-out ${watch ? "bg-[#B45309]" : "bg-[#0F4C3A]"}`}
                  style={{ width: `${Math.max(3, progress * 100)}%` }}
                />
              </div>
              <p className={`mb-4 mt-2 text-xs tabular-nums ${watch ? "text-[#92400E]" : "text-neutral-500"}`}>{reason}</p>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-100 pt-3.5">
                <div className="min-w-0">
                  <span className="block text-[11.5px] tabular-nums text-neutral-400">{updatedLabel(u.updatedAt)}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      open(u.id, u.name);
                    }}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0F4C3A] hover:underline cursor-pointer"
                    data-unit-detail={u.id}
                  >
                    Rincian
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    markUnitUpdated(u.id);
                  }}
                  className={`${GHOST_BTN} h-8 px-3 text-xs`}
                  data-unit-update={u.id}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tandai Diperbarui
                </button>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-neutral-500">Status Aman: {cfg.unit.okHint}.</p>
    </div>
  );
}
