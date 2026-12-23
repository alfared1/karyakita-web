"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { ArrowRight, Check, ChevronRight, Lock, RefreshCw, X } from "lucide-react";
import {
  CONFIG,
  PERIOD_LABEL,
  type Ctx,
  type Program,
  type Txn,
  formatNumber,
  formatShortDate,
  formatTime,
  percent,
  rupiah,
  rupiahCompact,
  unitNeedsAttention,
} from "./data";
import { ATTENDANCE_TARGET, computeMetrics, programPredicate, scopeLabel, txnPredicate, type Metric, type Segment } from "./engine";
import { type DrillNode, useDashboardEngine, useDemo, useDemoActions, useScopeFilters } from "./store";
import { Badge, GHOST_BTN, PRIMARY_BTN } from "./ui";

/* ------------------------------------------------------------------ */
/* Bagian umum                                                          */
/* ------------------------------------------------------------------ */

function RealizationCard({
  title,
  value,
  target,
  ratio,
  inverse = false,
  targetLabel = "Target",
  varianceTarget,
  variancePrev,
}: {
  title: string;
  value: string;
  target: string;
  ratio: number | null;
  inverse?: boolean;
  targetLabel?: string;
  varianceTarget?: string;
  variancePrev?: string;
}) {
  const good = ratio === null || (inverse ? ratio <= 1 : ratio >= 1);
  return (
    <section data-drill-realization="" className="rounded-2xl border border-[rgba(15,76,58,0.08)] bg-[#F8FAF9] p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">{title}</p>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-neutral-500">Realisasi</p>
          <p className="font-display text-[22px] font-bold tracking-tight tabular-nums text-[#1D1D1F]">{value}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">{targetLabel}</p>
          <p className="font-display text-[22px] font-bold tracking-tight tabular-nums text-neutral-500">{target}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-neutral-500">Capaian</span>
        <span className={`font-semibold tabular-nums ${good ? "text-[#0F4C3A]" : "text-[#B45309]"}`}>{ratio === null ? "—" : percent(ratio)}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={Math.round((ratio ?? 0) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Capaian">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${good ? "bg-[#0F4C3A]" : "bg-[#B45309]"}`}
          style={{ width: `${Math.min(100, Math.max(2, (ratio ?? 0) * 100))}%` }}
        />
      </div>
      {(varianceTarget || variancePrev) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {varianceTarget && <Badge tone={good ? "emerald" : "amber"} className="tabular-nums">{varianceTarget}</Badge>}
          {variancePrev && <Badge tone="neutral" className="tabular-nums">{variancePrev}</Badge>}
        </div>
      )}
    </section>
  );
}

function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-3">
      <h3 className="font-display text-[14px] font-bold tracking-tight text-[#1D1D1F]">{children}</h3>
      {right}
    </div>
  );
}

function Breakdown({
  title,
  rows,
  format,
  onPick,
}: {
  title: string;
  rows: { key: string; value: number }[];
  format: (n: number) => string;
  onPick?: (key: string) => void;
}) {
  const total = rows.reduce((s, r) => s + Math.max(0, r.value), 0);
  if (!rows.length) return null;
  return (
    <section data-drill-breakdown="">
      <SectionTitle>{title}</SectionTitle>
      <ul className="space-y-1">
        {rows.map((r) => {
          const share = total ? Math.max(0, r.value) / total : 0;
          const body = (
            <>
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="min-w-0 truncate text-neutral-700">{r.key}</span>
                <span className="shrink-0 tabular-nums">
                  <span className="mr-2 text-xs text-neutral-400">{percent(share)}</span>
                  <span className="font-semibold text-[#1D1D1F]">{format(r.value)}</span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF5F2]">
                <div className="h-full rounded-full bg-[#0F4C3A]/70" style={{ width: `${Math.max(2, share * 100)}%` }} />
              </div>
            </>
          );
          return (
            <li key={r.key}>
              {onPick ? (
                <button type="button" onClick={() => onPick(r.key)} className="group w-full rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#EEF5F2]/70 cursor-pointer">
                  {body}
                </button>
              ) : (
                <div className="px-3 py-2.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TxnList({ txns, onPick }: { txns: Txn[]; onPick?: (t: Txn) => void }) {
  const isFresh = useFreshIds();
  if (!txns.length) return <p className="rounded-xl bg-[#F8FAF9] px-4 py-6 text-center text-[13px] text-neutral-500">Belum ada transaksi pada segmen ini.</p>;
  return (
    <ul className="divide-y divide-neutral-100 rounded-xl border border-[rgba(15,76,58,0.08)]" data-drill-txns="">
      {txns.map((t) => (
        <li key={t.id} className={isFresh(t.id) ? "dd-flash" : ""}>
          <button
            type="button"
            disabled={!onPick}
            onClick={() => onPick?.(t)}
            className="flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition-colors enabled:hover:bg-[#F8FAF9] enabled:cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#1D1D1F]">{t.desc}</p>
              <p className="text-xs tabular-nums text-neutral-500">
                {formatShortDate(t.at)} · {formatTime(t.at)} · {t.category}
              </p>
            </div>
            <span className={`shrink-0 text-[13px] font-semibold tabular-nums ${t.type === "masuk" ? "text-[#0F4C3A]" : "text-[#92400E]"}`}>
              {t.type === "masuk" ? "+" : "−"}
              {rupiah(t.amount)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function useFreshIds() {
  const { state } = useDemo();
  return (id: string) => state.fresh.includes(id);
}

function PendingPrograms({ programs }: { programs: Program[] }) {
  const { state } = useDemo();
  const { approve } = useDemoActions();
  const leader = state.role === "pimpinan";
  if (!programs.length) return null;
  return (
    <section data-drill-pending="">
      <SectionTitle>Menunggu persetujuan</SectionTitle>
      <ul className="space-y-2">
        {programs.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border border-[#B45309]/15 bg-[#B45309]/[0.04] px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#1D1D1F]">{p.name}</p>
              <p className="text-xs tabular-nums text-neutral-500">
                {p.code} · {rupiah(p.amount)}
              </p>
            </div>
            {leader ? (
              <button type="button" onClick={() => approve(p.id)} className={`${PRIMARY_BTN} h-8 px-3 text-xs`} data-drill-approve={p.id}>
                Setujui
                <Check className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-neutral-500">
                <Lock className="h-3.5 w-3.5" />
                Menunggu persetujuan Pimpinan
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function variance(m: Metric, inverseLabel: string, isCount = false): { vt?: string; vp?: string } {
  const fmt = (n: number) => (isCount ? formatNumber(Math.abs(n)) : rupiahCompact(Math.abs(n)));
  const vt =
    m.ratio === null ? undefined : `${m.value - m.target >= 0 ? "+" : "−"}${fmt(m.value - m.target)} (${m.ratio >= 1 ? "+" : "−"}${percent(Math.abs(m.ratio - 1))}) vs ${inverseLabel}`;
  const vp = m.change === null ? undefined : `${m.change >= 0 ? "Naik" : "Turun"} ${percent(Math.abs(m.change))} vs periode sebelumnya`;
  return { vt, vp };
}

/* ------------------------------------------------------------------ */
/* Isi per jenis drill                                                  */
/* ------------------------------------------------------------------ */

function groupBy(txns: Txn[], key: (t: Txn) => string, value: (t: Txn) => number, limit = 4) {
  const map = new Map<string, number>();
  for (const t of txns) map.set(key(t), (map.get(key(t)) ?? 0) + value(t));
  return [...map.entries()]
    .map(([k, v]) => ({ key: k, value: v }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

function MetricBody({ node }: { node: Extract<DrillNode, { kind: "metric" }> }) {
  const { state, dispatch } = useDemo();
  const scope = useScopeFilters();
  const view = useDashboardEngine();
  const ctx = state.ctx;
  const cfg = CONFIG[ctx];
  const data = state.data[ctx];
  const seg: Segment = useMemo(() => node.segment ?? {}, [node.segment]);
  const m = useMemo(() => computeMetrics(data.txns, scope, view.win, view.profile, seg), [data.txns, scope, view.win, view.profile, seg]);
  const M = m[node.metric];
  const isCount = node.metric === "count";
  const inverse = node.metric === "keluar";
  const targetLabel = inverse ? "Anggaran" : "Target";
  const pred = txnPredicate(scope, view.win, undefined, seg);
  const segTxns = data.txns.filter((t) => t.at >= view.win.start && t.at < view.win.end && pred(t));
  const typed = node.metric === "net" ? segTxns : segTxns.filter((t) => t.type === (node.metric === "keluar" ? "keluar" : "masuk"));
  const val = (t: Txn) => (isCount ? 1 : node.metric === "net" ? (t.type === "masuk" ? t.amount : -t.amount) : t.amount);
  const fmt = (n: number) => (isCount ? `${formatNumber(n)} ${cfg.kpi.countSuffix}` : rupiah(n));
  const hasCat = Boolean(seg.category || scope.category || scope.cross?.dimension === "category");
  const hasDiv = Boolean(seg.division || scope.division || scope.cross?.dimension === "unit");
  const dim: "category" | "unit" | "desc" = node.metric === "net" ? (hasDiv ? "desc" : "unit") : !hasCat ? "category" : !hasDiv ? "unit" : "desc";
  const rows = groupBy(typed, (t) => (dim === "category" ? t.category : dim === "unit" ? t.unit : t.desc), val);
  // Persetujuan menyangkut pencairan dana, jadi hanya relevan di rincian pengeluaran & saldo.
  const pending =
    node.metric === "keluar" || node.metric === "net"
      ? data.programs.filter((p) => p.status === "menunggu" && programPredicate(scope, seg)(p))
      : [];
  const { vt, vp } = variance(M, targetLabel.toLowerCase(), isCount);

  return (
    <div className="space-y-6">
      <RealizationCard
        title={cfg.kpi[node.metric]}
        value={fmt(M.value)}
        target={fmt(Math.round(M.target))}
        ratio={M.ratio}
        inverse={inverse}
        targetLabel={targetLabel}
        varianceTarget={vt}
        variancePrev={vp}
      />
      <Breakdown
        title={dim === "category" ? "Penyumbang terbesar per unsur" : dim === "unit" ? "Penyumbang terbesar per unit" : "Rincian terbesar"}
        rows={rows}
        format={fmt}
        onPick={
          dim === "desc"
            ? undefined
            : (key) =>
                dispatch({
                  type: "drillPush",
                  node: { kind: "metric", metric: node.metric, label: key, segment: { ...seg, [dim === "category" ? "category" : "division"]: key } },
                })
        }
      />
      <PendingPrograms programs={pending} />
      <section>
        <SectionTitle
          right={
            <button
              type="button"
              onClick={() => dispatch({ type: "openModule", module: "keuangan", segment: seg })}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#0F4C3A] hover:bg-[#EEF5F2] cursor-pointer"
            >
              Buka di Modul Keuangan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          Transaksi terkait
        </SectionTitle>
        <TxnList txns={typed.slice(0, 8)} onPick={(t) => dispatch({ type: "drillPush", node: { kind: "txn", id: t.id, label: t.desc } })} />
      </section>
    </div>
  );
}

function UnitBody({ node }: { node: Extract<DrillNode, { kind: "unit" }> }) {
  const { state, dispatch } = useDemo();
  const scope = useScopeFilters();
  const view = useDashboardEngine();
  const { markUnitUpdated } = useDemoActions();
  const ctx: Ctx = state.ctx;
  const cfg = CONFIG[ctx];
  const data = state.data[ctx];
  const unit = data.units.find((u) => u.id === node.id);
  const m = useMemo(
    () => (unit ? computeMetrics(data.txns, scope, view.win, view.profile, { division: unit.division }) : null),
    [unit, data.txns, scope, view.win, view.profile],
  );
  if (!unit || !m) return <p className="text-sm text-neutral-500">Data tidak ditemukan.</p>;
  const lembaga = ctx === "lembaga";
  const ideal = unit.min * 3;
  const hadir = Math.round((unit.staff * unit.value) / 100);
  const absent = unit.staff - hadir;
  const rows = lembaga
    ? [
        { key: "Hadir", value: hadir },
        { key: "Izin", value: Math.ceil(absent / 2) },
        { key: "Sakit", value: Math.floor(absent / 2) },
      ]
    : [
        { key: "Stok tersedia", value: unit.value },
        { key: "Batas minimum", value: unit.min },
        { key: "Perlu dipesan", value: Math.max(0, ideal - unit.value) },
      ];
  const related = data.activities.filter((a) => a.text.includes(unit.name)).slice(0, 5);
  const watch = unitNeedsAttention(ctx, unit);

  return (
    <div className="space-y-6">
      <RealizationCard
        title={lembaga ? "Kehadiran personel" : "Ketersediaan stok"}
        value={lembaga ? `${unit.value}%` : `${unit.value} unit`}
        target={lembaga ? `${cfg.unit.target}%` : `${ideal} unit`}
        targetLabel={lembaga ? "Target" : "Stok ideal"}
        ratio={lembaga ? unit.value / cfg.unit.target : unit.value / ideal}
        varianceTarget={watch ? (lembaga ? (!unit.reported ? "Laporan hari ini belum dikirim" : "Kehadiran di bawah 90%") : "Mendekati batas minimum") : "Status Aman"}
      />
      <Breakdown title={lembaga ? `Komposisi ${unit.staff} personel` : "Posisi stok"} rows={rows} format={(n) => (lembaga ? `${n} orang` : `${n} unit`)} />
      <section className="rounded-2xl border border-[rgba(15,76,58,0.08)] p-4">
        <SectionTitle>Arus kas divisi {unit.division}</SectionTitle>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div>
            <p className="text-xs text-neutral-500">{cfg.measureLabel.masuk}</p>
            <p className="font-semibold tabular-nums text-[#0F4C3A]">{rupiah(m.masuk.value)}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">{cfg.measureLabel.keluar}</p>
            <p className="font-semibold tabular-nums text-[#92400E]">{rupiah(m.keluar.value)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: "drillPush", node: { kind: "metric", metric: "masuk", label: `${unit.division} · ${cfg.measureLabel.masuk}`, segment: { division: unit.division } } })}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C3A] hover:underline cursor-pointer"
        >
          Rincian arus kas {unit.division}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
      <section>
        <SectionTitle>Aktivitas terkait</SectionTitle>
        {related.length ? (
          <ul className="space-y-1.5">
            {related.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 rounded-lg bg-[#F8FAF9] px-3 py-2 text-[13px]">
                <span className="text-neutral-700">{a.text}</span>
                <span className="shrink-0 text-xs tabular-nums text-neutral-400">{formatTime(a.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-neutral-500">Belum ada aktivitas hari ini.</p>
        )}
      </section>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => markUnitUpdated(unit.id)} className={`${PRIMARY_BTN} h-9 px-4 text-[13px]`}>
          <RefreshCw className="h-4 w-4" />
          Tandai Diperbarui
        </button>
        <button type="button" onClick={() => dispatch({ type: "openModule", module: "unit" })} className={`${GHOST_BTN} h-9 px-4 text-[13px]`}>
          Buka di Modul {cfg.modules.unit.label}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function TxnBody({ node }: { node: Extract<DrillNode, { kind: "txn" }> }) {
  const { state, dispatch } = useDemo();
  const scope = useScopeFilters();
  const view = useDashboardEngine();
  const cfg = CONFIG[state.ctx];
  const data = state.data[state.ctx];
  const t = data.txns.find((x) => x.id === node.id);
  const m = useMemo(
    () => (t ? computeMetrics(data.txns, scope, view.win, view.profile, { category: t.category }) : null),
    [t, data.txns, scope, view.win, view.profile],
  );
  if (!t || !m) return <p className="text-sm text-neutral-500">Data tidak ditemukan.</p>;
  const M = t.type === "masuk" ? m.masuk : m.keluar;
  const related = data.txns.filter((x) => x.category === t.category && x.id !== t.id && x.at >= view.win.start && (!scope.division || x.unit === scope.division)).slice(0, 6);
  const rows: [string, string][] = [
    ["Tanggal", `${formatShortDate(t.at)} · ${formatTime(t.at)} WIB`],
    ["Unit / Divisi", t.unit],
    ["Unsur / Kategori", t.category],
    ["Jenis", t.type === "masuk" ? cfg.measureLabel.masuk : cfg.measureLabel.keluar],
  ];
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[rgba(15,76,58,0.08)] p-5">
        <p className={`font-display text-[26px] font-bold tabular-nums ${t.type === "masuk" ? "text-[#0F4C3A]" : "text-[#92400E]"}`}>
          {t.type === "masuk" ? "+" : "−"}
          {rupiah(t.amount)}
        </p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[13px]">
          {rows.map(([k, v]) => (
            <React.Fragment key={k}>
              <dt className="text-neutral-500">{k}</dt>
              <dd className="font-medium text-[#1D1D1F]">{v}</dd>
            </React.Fragment>
          ))}
        </dl>
      </section>
      <RealizationCard
        title={`Unsur ${t.category} · ${PERIOD_LABEL[state.period]}`}
        value={rupiah(M.value)}
        target={rupiah(Math.round(M.target))}
        ratio={M.ratio}
        inverse={t.type === "keluar"}
        targetLabel={t.type === "keluar" ? "Anggaran" : "Target"}
        varianceTarget={M.value ? `Transaksi ini ${percent(t.amount / M.value)} dari total unsur` : undefined}
      />
      <section>
        <SectionTitle>Transaksi lain di unsur ini</SectionTitle>
        <TxnList txns={related} onPick={(x) => dispatch({ type: "drillPush", node: { kind: "txn", id: x.id, label: x.desc } })} />
      </section>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            dispatch({ type: "cross", cross: { dimension: "category", value: t.category, label: t.category } });
            dispatch({ type: "drillClose" });
          }}
          className={`${PRIMARY_BTN} h-9 px-4 text-[13px]`}
        >
          Saring ke unsur ini
        </button>
        <button type="button" onClick={() => dispatch({ type: "openModule", module: "keuangan" })} className={`${GHOST_BTN} h-9 px-4 text-[13px]`}>
          Buka di Modul Keuangan
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ListBody({ node }: { node: Extract<DrillNode, { kind: "list" }> }) {
  const { state, dispatch } = useDemo();
  const view = useDashboardEngine();
  const { markUnitUpdated } = useDemoActions();
  const cfg = CONFIG[state.ctx];
  const lembaga = state.ctx === "lembaga";

  if (node.list === "units") {
    const all = view.units;
    const watch = all.filter((u) => unitNeedsAttention(state.ctx, u));
    return (
      <div className="space-y-6">
        <RealizationCard
          title={lembaga ? "Unit berstatus Aman" : "Item stok berstatus Aman"}
          value={`${all.length - watch.length} dari ${all.length}`}
          target={`${all.length}`}
          ratio={all.length ? (all.length - watch.length) / all.length : null}
          varianceTarget={`${watch.length} perlu dipantau`}
        />
        <section>
          <SectionTitle>Perlu dipantau</SectionTitle>
          {watch.length === 0 ? (
            <p className="rounded-xl bg-[#EEF5F2] px-4 py-5 text-center text-[13px] text-[#0F4C3A]">Semua dalam kondisi Aman.</p>
          ) : (
            <ul className="space-y-2">
              {watch.map((u) => (
                <li key={u.id} className="flex items-center gap-3 rounded-xl border border-[rgba(15,76,58,0.08)] px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "drillPush", node: { kind: "unit", id: u.id, label: u.name } })}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="truncate text-[13px] font-semibold text-[#1D1D1F] hover:underline">{u.name}</p>
                    <p className="text-xs tabular-nums text-[#92400E]">
                      {lembaga ? (!u.reported ? "Laporan belum dikirim" : `Kehadiran ${u.value}%`) : `Stok ${u.value} · minimum ${u.min}`}
                    </p>
                  </button>
                  <button type="button" onClick={() => markUnitUpdated(u.id)} className={`${GHOST_BTN} h-8 px-3 text-xs`}>
                    Tandai Diperbarui
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  const progs = view.programs;
  const pending = progs.filter((p) => p.status === "menunggu");
  const done = progs.length - pending.length;
  return (
    <div className="space-y-6">
      <RealizationCard
        title={`${cfg.program.noun} sudah disetujui`}
        value={`${done} dari ${progs.length}`}
        target={`${progs.length}`}
        ratio={progs.length ? done / progs.length : null}
        varianceTarget={`Nilai tertunda ${rupiah(pending.reduce((s, p) => s + p.amount, 0))}`}
      />
      <Breakdown
        title="Nilai tertunda per unit"
        rows={[...new Set(pending.map((p) => p.division))].map((d) => ({ key: d, value: pending.filter((p) => p.division === d).reduce((s, p) => s + p.amount, 0) }))}
        format={rupiah}
      />
      <PendingPrograms programs={pending} />
      <button type="button" onClick={() => dispatch({ type: "openModule", module: "program" })} className={`${GHOST_BTN} h-9 px-4 text-[13px]`}>
        Buka di Modul {cfg.modules.program.label}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function AttendanceBody() {
  const { state, dispatch } = useDemo();
  const view = useDashboardEngine();
  const att = view.attendance;
  const cfg = CONFIG[state.ctx];
  const related = view.activities.filter((a) => /absen|laporan|kehadiran/i.test(a.text)).slice(0, 6);
  const diff = att.rate - ATTENDANCE_TARGET;
  const fmt1 = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n);
  return (
    <div className="space-y-6">
      <RealizationCard
        title={`${cfg.attendanceLabel} hari ini`}
        value={percent(att.rate / 100)}
        target={`${ATTENDANCE_TARGET}%`}
        ratio={att.rate / ATTENDANCE_TARGET}
        varianceTarget={`${diff >= 0 ? "+" : "−"}${fmt1(Math.abs(diff))} poin vs target`}
        variancePrev={`${att.rate >= att.prevRate ? "Naik" : "Turun"} ${fmt1(Math.abs(att.rate - att.prevRate))} poin vs kemarin`}
      />
      <Breakdown
        title={state.ctx === "usaha" ? "Kehadiran per tim" : "Kehadiran per unit"}
        rows={[...att.groups].sort((a, b) => b.present - a.present).slice(0, 4).map((g) => ({ key: `${g.name} (${g.present}/${g.staff})`, value: g.present }))}
        format={(n) => `${n} hadir`}
      />
      <section>
        <SectionTitle>Status personel</SectionTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["Hadir", att.present],
            ["Izin", att.izin],
            ["Sakit", att.sakit],
            ["Belum absen", att.belum],
          ].map(([k, v]) => (
            <div key={k as string} className="rounded-xl bg-[#F8FAF9] px-3 py-2.5">
              <p className="text-xs text-neutral-500">{k}</p>
              <p className="font-display text-lg font-bold tabular-nums text-[#1D1D1F]">{v}</p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <SectionTitle>Aktivitas absensi & laporan</SectionTitle>
        {related.length ? (
          <ul className="space-y-1.5">
            {related.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 rounded-lg bg-[#F8FAF9] px-3 py-2 text-[13px]">
                <span className="text-neutral-700">{a.text}</span>
                <span className="shrink-0 text-xs tabular-nums text-neutral-400">{formatTime(a.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-neutral-500">Belum ada aktivitas absensi pada cakupan ini.</p>
        )}
      </section>
      <button type="button" onClick={() => dispatch({ type: "openModule", module: "unit" })} className={`${GHOST_BTN} h-9 px-4 text-[13px]`}>
        Buka di Modul {cfg.modules.unit.label}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer                                                               */
/* ------------------------------------------------------------------ */

export function DrillDrawer() {
  const { state, dispatch } = useDemo();
  const scope = useScopeFilters();
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = state.drill.length > 0;
  const cfg = CONFIG[state.ctx];

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  const node = state.drill[state.drill.length - 1];
  const close = () => dispatch({ type: "drillClose" });
  const finalCrumb = node.kind === "txn" ? "Detail transaksi" : node.kind === "attendance" ? "Rincian Hari Ini" : `Rincian ${PERIOD_LABEL[state.period]}`;

  return (
    <div className="fixed inset-0 z-[55] print:hidden">
      <div className="dd-fade absolute inset-0 bg-[#0F1F1A]/15 backdrop-blur-[1px]" onClick={close} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Rincian ${node.label}`}
        data-drill-drawer=""
        className="dd-slide absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-[#0F4C3A]/10 bg-white shadow-2xl"
      >
        <header className="border-b border-neutral-100 px-5 pb-4 pt-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <nav aria-label="Breadcrumb" className="min-w-0 pt-1.5">
              <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-neutral-500" data-breadcrumb="">
                <li>
                  <button type="button" onClick={close} className="rounded px-0.5 hover:text-[#0F4C3A] hover:underline cursor-pointer">
                    {cfg.modules[state.module].title}
                  </button>
                </li>
                {state.drill.map((n, i) => (
                  <li key={`${n.kind}-${i}`} className="flex items-center gap-1">
                    <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />
                    {i < state.drill.length - 1 ? (
                      <button type="button" onClick={() => dispatch({ type: "drillTo", index: i })} className="rounded px-0.5 hover:text-[#0F4C3A] hover:underline cursor-pointer">
                        {n.label}
                      </button>
                    ) : (
                      <span className="font-medium text-neutral-700">{n.label}</span>
                    )}
                  </li>
                ))}
                <li className="flex items-center gap-1">
                  <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />
                  <span>{finalCrumb}</span>
                </li>
              </ol>
            </nav>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Tutup rincian"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-[#0F4C3A]/[0.06] hover:text-[#0F4C3A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[#1D1D1F]">{node.label}</h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Cakupan: {scopeLabel(state.period, scope)}
            {scope.cross ? ` · Tersaring: ${scope.cross.label}` : ""}
          </p>
        </header>
        <div key={state.drill.length} className="dd-fade min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {node.kind === "metric" && <MetricBody node={node} />}
          {node.kind === "unit" && <UnitBody node={node} />}
          {node.kind === "txn" && <TxnBody node={node} />}
          {node.kind === "list" && <ListBody node={node} />}
          {node.kind === "attendance" && <AttendanceBody />}
        </div>
      </aside>
    </div>
  );
}

