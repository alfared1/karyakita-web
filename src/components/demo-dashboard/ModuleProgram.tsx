"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Lock } from "lucide-react";
import { CONFIG, PROGRAM_STATUS_LABEL, type Program, type ProgramStatus, formatShortDate, rupiah } from "./data";
import { useDashboardEngine, useDemo, useDemoActions } from "./store";
import { Badge, Card, FilteredBadge, GHOST_BTN, ModuleHeader, PRIMARY_BTN, UnderlineTabs, useFresh } from "./ui";

function Progress({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2" data-progress={value}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#EEF5F2]">
        <div className="h-full rounded-full bg-[#0F4C3A] transition-[width] duration-700 ease-out" style={{ width: `${Math.max(value ? 4 : 0, value)}%` }} />
      </div>
      <span className="text-xs tabular-nums text-neutral-500">{value}%</span>
    </div>
  );
}

type StatusFilter = "semua" | ProgramStatus;

function StatusBadge({ status }: { status: ProgramStatus }) {
  const tone = status === "menunggu" ? "amber" : status === "berjalan" ? "emerald" : "neutral";
  return <Badge tone={tone}>{PROGRAM_STATUS_LABEL[status]}</Badge>;
}

function ProgramAction({ program }: { program: Program }) {
  const { state } = useDemo();
  const { approve, complete } = useDemoActions();
  const isLeader = state.role === "pimpinan";

  if (program.status === "menunggu") {
    if (isLeader) {
      return (
        <button
          type="button"
          onClick={() => approve(program.id)}
          className={`${PRIMARY_BTN} h-8 px-3 text-xs`}
          data-approve={program.id}
        >
          Setujui
          <Check className="h-3.5 w-3.5" />
        </button>
      );
    }
    return (
      <div className="flex flex-col items-start gap-1 md:items-end">
        <button
          type="button"
          disabled
          className={`${PRIMARY_BTN} h-8 px-3 text-xs`}
          aria-describedby={`lock-${program.id}`}
          data-approve={program.id}
        >
          <Lock className="h-3.5 w-3.5" />
          Setujui
        </button>
        <span id={`lock-${program.id}`} className="text-[11px] text-neutral-500">
          Menunggu persetujuan Pimpinan
        </span>
      </div>
    );
  }
  if (program.status === "berjalan") {
    return (
      <button type="button" onClick={() => complete(program.id)} className={`${GHOST_BTN} h-8 px-3 text-xs`}>
        Tandai Selesai
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
      <CheckCircle2 className="h-3.5 w-3.5 text-[#0F4C3A]" />
      Tuntas
    </span>
  );
}

export function ModuleProgram() {
  const { state } = useDemo();
  const view = useDashboardEngine();
  const isFresh = useFresh();
  const { ctx } = state;
  const cfg = CONFIG[ctx];
  const programs = view.programs;
  const [filter, setFilter] = useState<StatusFilter>("semua");
  const count = (s: ProgramStatus) => programs.filter((p) => p.status === s).length;
  const order: Record<ProgramStatus, number> = { menunggu: 0, berjalan: 1, selesai: 2 };
  const rows = programs
    .filter((p) => filter === "semua" || p.status === filter)
    .sort((a, b) => order[a.status] - order[b.status] || a.due - b.due);
  const totalPending = programs.filter((p) => p.status === "menunggu").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5">
      <ModuleHeader
        title={cfg.modules.program.title}
        desc={cfg.modules.program.desc}
        right={
          <div className="rounded-xl border border-[#B45309]/15 bg-[#B45309]/[0.05] px-4 py-2.5 md:text-right">
            <p className="text-xs text-[#92400E]">Nilai menunggu persetujuan</p>
            <p className="font-display text-lg font-bold tabular-nums text-[#7C2D12]">{rupiah(totalPending)}</p>
          </div>
        }
      />

      <Card className="min-w-0">
        <div className="flex flex-wrap items-end gap-3 px-4 pt-3 sm:px-5">
          <UnderlineTabs<StatusFilter>
            ariaLabel={`Filter status ${cfg.program.noun.toLowerCase()}`}
            value={filter}
            onChange={setFilter}
            options={[
              { value: "semua", label: "Semua", count: programs.length },
              { value: "menunggu", label: "Menunggu Persetujuan", count: count("menunggu") },
              { value: "berjalan", label: "Berjalan", count: count("berjalan") },
              { value: "selesai", label: "Selesai", count: count("selesai") },
            ]}
            className="min-w-0 flex-1"
          />
          <span className="pb-2.5">
            <FilteredBadge />
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-neutral-500">
            Tidak ada {cfg.program.noun.toLowerCase()} dengan status ini.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[13px]" data-program-table="">
                <thead>
                  <tr className="text-xs text-neutral-500">
                    <th className="px-5 py-3 font-medium">{cfg.program.noun}</th>
                    <th className="px-3 py-3 font-medium">{cfg.program.ownerLabel}</th>
                    <th className="px-3 py-3 text-right font-medium">Nominal</th>
                    <th className="px-3 py-3 font-medium">Tenggat</th>
                    <th className="px-3 py-3 font-medium">Progres</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {rows.map((p) => (
                    <tr key={p.id} data-program-row={p.id} className={isFresh(p.id) ? "dd-flash" : ""}>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#1D1D1F]">{p.name}</p>
                        <p className="text-xs tabular-nums text-neutral-500">
                          {p.code} · {p.division}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-neutral-600">{p.owner}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums text-[#1D1D1F]">
                        {rupiah(p.amount)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-neutral-500">{formatShortDate(p.due)}</td>
                      <td className="px-3 py-3.5">
                        <Progress value={p.progress} />
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end">
                          <ProgramAction program={p} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-neutral-100 md:hidden">
              {rows.map((p) => (
                <li key={p.id} data-program-row={p.id} className={`space-y-2.5 px-4 py-4 ${isFresh(p.id) ? "dd-flash" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold leading-snug text-[#1D1D1F]">{p.name}</p>
                      <p className="mt-0.5 text-xs tabular-nums text-neutral-500">
                        {p.code} · {p.division} · {p.owner}
                      </p>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold tabular-nums text-[#1D1D1F]">{rupiah(p.amount)}</p>
                      <p className="text-xs tabular-nums text-neutral-500">Tenggat {formatShortDate(p.due)}</p>
                      <div className="mt-1.5">
                        <Progress value={p.progress} />
                      </div>
                    </div>
                    <ProgramAction program={p} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
