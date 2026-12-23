"use client";

import React from "react";
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, CheckCircle2, Minus } from "lucide-react";
import { CONFIG, type ModuleId, type Tone, formatTime, percent, rupiah, unitNeedsAttention } from "./data";
import { ATTENDANCE_TARGET, scopeLabel, type Measure, type Metric, type MetricKey } from "./engine";
import { DonutChart, RealizationChart, Sparkline, type DonutItem } from "./charts";
import { type DrillNode, useDashboardEngine, useDemo, useScopeFilters } from "./store";
import { CheckInPanel, LockedFinanceCard } from "./RoleAccess";
import { Card, CardTitle, FilteredBadge, ModuleHeader, UnderlineTabs, useFresh } from "./ui";

const pct = (v: number) => percent(v / 100);
const pointDiff = (v: number) => `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(v)} poin`;
const axisPct = (v: number) => `${Math.round(v)}%`;

const EMERALD = "#0F4C3A";
const AMBER = "#B45309";

function Trend({ ratio, goodWhenUp = true }: { ratio: number | null; goodWhenUp?: boolean }) {
  if (ratio === null) return <span className="rounded-full bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold text-neutral-500">Baru</span>;
  const flat = Math.abs(ratio) < 0.0005;
  const up = ratio > 0;
  const good = flat || up === goodWhenUp;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
        good ? "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]" : "bg-[#B45309]/[0.09] text-[#92400E]"
      }`}
      title="Dibanding periode sebelumnya"
    >
      <Icon className="h-3.5 w-3.5" />
      {percent(Math.abs(ratio))}
    </span>
  );
}

function KpiCard({
  label,
  metric,
  display,
  unit,
  inverse = false,
  targetWord,
  spark,
  color,
  onOpen,
  kpi,
}: {
  label: string;
  metric: Metric;
  display: string;
  unit?: string;
  inverse?: boolean;
  targetWord: string;
  spark: number[];
  color: string;
  onOpen: () => void;
  kpi: MetricKey | "attendance";
}) {
  const r = metric.ratio;
  const good = r === null || (inverse ? r <= 1 : r >= 1);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-kpi={kpi}
      className="group flex min-w-0 flex-col rounded-2xl border border-[rgba(15,76,58,0.08)] bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,76,58,0.04),0_8px_24px_-12px_rgba(15,76,58,0.10)] transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#0F4C3A]/20 hover:shadow-[0_2px_4px_rgba(15,76,58,0.05),0_16px_32px_-16px_rgba(15,76,58,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
    >
      <div className="flex w-full items-start justify-between gap-2">
        <p className="min-w-0 truncate text-[13px] font-medium text-[#5F6662]">{label}</p>
        <Trend ratio={metric.change} goodWhenUp={!inverse} />
      </div>
      <p className="mt-2 font-display text-[24px] font-bold leading-tight tracking-tight tabular-nums text-[#1D1D1F] sm:text-[26px]" data-kpi-value="">
        {display}
        {unit && <span className="ml-1.5 text-sm font-semibold text-neutral-500">{unit}</span>}
      </p>
      <p className={`mt-1 text-xs font-medium tabular-nums ${good ? "text-[#0F4C3A]" : "text-[#B45309]"}`} data-kpi-target="">
        {r === null ? "Target belum tersedia" : `${percent(r)} dari ${targetWord}`}
      </p>
      <Sparkline values={spark} color={color} className="mt-auto h-10 w-full pt-3" />
      <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-neutral-400 transition-colors group-hover:text-[#0F4C3A]">
        Lihat rincian
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

interface Alert {
  tone: Tone;
  text: string;
  drill: DrillNode;
  module: ModuleId;
}

export function ModuleRingkasan() {
  const { state, dispatch } = useDemo();
  const view = useDashboardEngine();
  const isFresh = useFresh();
  const { ctx, measure, donutMode, filters } = state;
  const scope = useScopeFilters();
  const cfg = CONFIG[ctx];
  const isStaff = state.role === "staf";
  const att = view.attendance;
  const attMetric: Metric = {
    value: att.rate,
    target: ATTENDANCE_TARGET,
    prev: att.prevRate,
    ratio: att.rate / ATTENDANCE_TARGET,
    change: att.prevRate ? (att.rate - att.prevRate) / att.prevRate : null,
  };
  const attDrill: DrillNode = { kind: "attendance", label: cfg.attendanceLabel };
  const { win, metrics: m, series } = view;
  const past = (arr: number[]) => arr.slice(0, win.lastIdx + 1);
  const targetWord = win.period === "hari" ? "target harian" : win.period === "minggu" ? "target 7 hari" : "target 30 hari";
  const budgetWord = targetWord.replace("target", "anggaran");
  const drill = (node: DrillNode) => dispatch({ type: "drillOpen", node });

  const real = (measure === "masuk" ? series.masuk : series.keluar).map((v, i) => (i <= win.lastIdx ? v : null));
  const target = measure === "masuk" ? series.targetMasuk : series.targetKeluar;
  const selectedBucket = filters.cross?.dimension === "periodBucket" ? Number(filters.cross.value) : null;
  const donutDim = donutMode === "unsur" ? "category" : "unit";
  const selectedSlice = filters.cross?.dimension === donutDim ? filters.cross.value : null;

  const attention = view.units.filter((u) => unitNeedsAttention(ctx, u));
  const notReported = view.units.filter((u) => !u.reported).length;
  const pending = view.programs.filter((p) => p.status === "menunggu").length;
  const noun = cfg.program.noun.toLowerCase();

  const alerts: Alert[] = [];
  const unitsDrill: DrillNode = { kind: "list", list: "units", label: ctx === "lembaga" ? "Unit perlu dipantau" : "Stok perlu dipantau" };
  if (ctx === "lembaga") {
    alerts.push(
      notReported > 0
        ? { tone: "amber", text: `${notReported} unit belum kirim laporan hari ini`, drill: unitsDrill, module: "unit" }
        : attention.length > 0
          ? { tone: "amber", text: `${attention.length} unit dengan kehadiran di bawah 90%`, drill: unitsDrill, module: "unit" }
          : { tone: "emerald", text: "Seluruh unit sudah mengirim laporan hari ini", drill: unitsDrill, module: "unit" },
    );
  } else {
    alerts.push(
      attention.length > 0
        ? { tone: "amber", text: `${attention.length} stok mendekati batas minimum`, drill: unitsDrill, module: "unit" }
        : { tone: "emerald", text: "Seluruh stok dalam batas aman", drill: unitsDrill, module: "unit" },
    );
  }
  const progDrill: DrillNode = { kind: "list", list: "programs", label: `${cfg.program.noun} menunggu persetujuan` };
  alerts.push(
    pending > 0
      ? { tone: "amber", text: `${pending} ${noun} menunggu persetujuan Pimpinan`, drill: progDrill, module: "program" }
      : { tone: "emerald", text: `Tidak ada ${noun} yang tertunda`, drill: progDrill, module: "program" },
  );
  const rIn = m.masuk.ratio ?? 0;
  if (isStaff) {
    alerts.push({
      tone: att.rate >= ATTENDANCE_TARGET ? "emerald" : "amber",
      text: `${cfg.attendanceLabel} ${pct(att.rate)} · ${att.rate >= ATTENDANCE_TARGET ? "di atas" : "di bawah"} target ${ATTENDANCE_TARGET}%`,
      drill: attDrill,
      module: "unit",
    });
  } else {
    alerts.push({
      tone: rIn >= 1 ? "emerald" : "amber",
      text: `${cfg.measureLabel.masuk} mencapai ${percent(rIn)} dari ${targetWord}`,
      drill: { kind: "metric", metric: "masuk", label: cfg.kpi.masuk },
      module: "keuangan",
    });
  }
  const attItems: DonutItem[] = [
    { key: "hadir", label: "Hadir", value: att.present, target: Math.ceil((att.staff * ATTENDANCE_TARGET) / 100), color: "#0F4C3A" },
    { key: "izin", label: "Izin", value: att.izin, color: "#8DBBA6" },
    { key: "sakit", label: "Sakit", value: att.sakit, color: "#E0A867" },
    { key: "belum", label: "Belum absen", value: att.belum, color: "#D4D4D4" },
  ];
  const attKpi = (
    <KpiCard
      kpi="attendance"
      label={cfg.attendanceLabel}
      metric={attMetric}
      display={pct(att.rate)}
      targetWord={`target ${ATTENDANCE_TARGET}%`}
      spark={att.series.filter((v): v is number => v !== null)}
      color={att.rate >= ATTENDANCE_TARGET ? EMERALD : AMBER}
      onOpen={() => drill(attDrill)}
    />
  );

  const feed = view.activities.slice(0, 5);
  const measureTabs = (["masuk", "keluar"] as Measure[]).map((v) => ({ value: v, label: cfg.measureLabel[v] }));

  return (
    <div className="space-y-5">
      <ModuleHeader
        title={cfg.modules.ringkasan.title}
        desc={cfg.modules.ringkasan.desc}
        right={
          <p className="text-xs text-neutral-500 md:text-right">
            Cakupan: {scopeLabel(state.period, scope)}
            <br className="hidden md:block" />
            <span className="md:hidden"> · </span>
            Tren {win.compareCaption}
          </p>
        }
      />

      {isStaff && <CheckInPanel />}

      {filters.cross && (
        <p className="dd-fade -mb-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500" data-cross-note="">
          <FilteredBadge />
          Klik ulang elemen yang sama, tombol × pada chip, atau tekan Esc untuk melepas.
        </p>
      )}

      {isStaff ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {attKpi}
          <LockedFinanceCard className="xl:col-span-3" />
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          kpi="masuk"
          label={cfg.kpi.masuk}
          metric={m.masuk}
          display={rupiah(m.masuk.value)}
          targetWord={targetWord}
          spark={past(series.masuk)}
          color={EMERALD}
          onOpen={() => drill({ kind: "metric", metric: "masuk", label: cfg.kpi.masuk })}
        />
        <KpiCard
          kpi="keluar"
          label={cfg.kpi.keluar}
          metric={m.keluar}
          display={rupiah(m.keluar.value)}
          inverse
          targetWord={budgetWord}
          spark={past(series.keluar)}
          color={AMBER}
          onOpen={() => drill({ kind: "metric", metric: "keluar", label: cfg.kpi.keluar })}
        />
        <KpiCard
          kpi="net"
          label={cfg.kpi.net}
          metric={m.net}
          display={rupiah(m.net.value)}
          targetWord={targetWord}
          spark={past(series.masuk.map((v, i) => v - series.keluar[i]))}
          color={m.net.value >= 0 ? EMERALD : AMBER}
          onOpen={() => drill({ kind: "metric", metric: "net", label: cfg.kpi.net })}
        />
        {attKpi}
      </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {isStaff ? (
          <Card className="min-w-0 p-5 xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">Kehadiran vs Target</h3>
                  <FilteredBadge />
                </div>
                <p className="mt-0.5 text-xs text-neutral-500">{win.caption} · {cfg.rlsUnit}</p>
              </div>
              <button
                type="button"
                data-chart-detail=""
                onClick={() => drill(attDrill)}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#0F4C3A] transition-colors hover:bg-[#EEF5F2] cursor-pointer"
              >
                Rincian
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-center gap-4 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0F4C3A]" />
                Kehadiran
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[3px] w-4 rounded-full" style={{ background: `repeating-linear-gradient(90deg, ${AMBER} 0 4px, transparent 4px 7px)` }} />
                Target {ATTENDANCE_TARGET}%
              </span>
            </div>
            <div className="mt-3">
              <RealizationChart
                labels={win.labels}
                fullLabels={win.fullLabels}
                real={att.series}
                target={win.labels.map(() => ATTENDANCE_TARGET)}
                barColor={EMERALD}
                targetColor={AMBER}
                targetLabel="Target"
                inverse={false}
                selected={selectedBucket}
                onSelect={(i) => dispatch({ type: "cross", cross: { dimension: "periodBucket", value: String(i), label: win.fullLabels[i] } })}
                format={pct}
                formatDiff={pointDiff}
                axisFormat={axisPct}
                maxValue={100}
                ariaLabel={`Grafik kehadiran ${cfg.rlsUnit} dibanding target ${ATTENDANCE_TARGET}%, ${win.caption}.`}
              />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-4">
              {[
                { label: "Hadir hari ini", value: `${att.present} / ${att.staff}` },
                { label: "Target", value: `${ATTENDANCE_TARGET}%` },
                { label: "Capaian", value: percent(att.rate / ATTENDANCE_TARGET) },
              ].map((x) => (
                <div key={x.label} className="min-w-0">
                  <dt className="truncate text-xs text-neutral-500">{x.label}</dt>
                  <dd className="mt-0.5 truncate font-display text-[13px] font-bold tabular-nums text-[#1D1D1F] sm:text-base">{x.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        ) : (
        <Card className="min-w-0 p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">{cfg.chartTitle[measure]}</h3>
                <FilteredBadge />
              </div>
              <p className="mt-0.5 text-xs text-neutral-500">{win.caption} · klik batang untuk menyaring</p>
            </div>
            <div className="flex items-center gap-4">
              <UnderlineTabs<Measure> ariaLabel="Ukuran grafik" value={measure} onChange={(v) => dispatch({ type: "measure", measure: v })} options={measureTabs} className="border-b-0" />
              <button
                type="button"
                data-chart-detail=""
                onClick={() => drill({ kind: "metric", metric: measure, label: cfg.kpi[measure] })}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#0F4C3A] transition-colors hover:bg-[#EEF5F2] cursor-pointer"
              >
                Rincian
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-4 text-xs text-neutral-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: measure === "masuk" ? EMERALD : AMBER }} />
              Realisasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-[3px] w-4 rounded-full"
                style={{ background: `repeating-linear-gradient(90deg, ${measure === "masuk" ? AMBER : EMERALD} 0 4px, transparent 4px 7px)` }}
              />
              {measure === "masuk" ? "Target" : "Anggaran"}
            </span>
          </div>
          <div className="mt-3">
            <RealizationChart
              labels={win.labels}
              fullLabels={win.fullLabels}
              real={real}
              target={target}
              barColor={measure === "masuk" ? EMERALD : AMBER}
              targetColor={measure === "masuk" ? AMBER : EMERALD}
              targetLabel={measure === "masuk" ? "Target" : "Anggaran"}
              inverse={measure === "keluar"}
              selected={selectedBucket}
              onSelect={(i) => dispatch({ type: "cross", cross: { dimension: "periodBucket", value: String(i), label: win.fullLabels[i] } })}
              ariaLabel={`Grafik ${cfg.chartTitle[measure]}, ${win.caption}. Panah kiri dan kanan untuk melihat nilai, Enter untuk menyaring.`}
            />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-4">
            {[
              { label: "Realisasi", value: rupiah(m[measure].value) },
              { label: measure === "masuk" ? "Target" : "Anggaran", value: rupiah(m[measure].target) },
              { label: "Capaian", value: m[measure].ratio === null ? "—" : percent(m[measure].ratio as number) },
            ].map((s) => (
              <div key={s.label} className="min-w-0">
                <dt className="truncate text-xs text-neutral-500">{s.label}</dt>
                <dd className="mt-0.5 truncate font-display text-[13px] font-bold tabular-nums text-[#1D1D1F] sm:text-base">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        )}

        {isStaff ? (
          <Card className="min-w-0 p-5">
            <div className="min-w-0">
              <h3 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">Rekap Kehadiran Hari Ini</h3>
              <p className="mt-0.5 text-xs text-neutral-500">{cfg.rlsUnit} · arahkan kursor untuk rincian</p>
            </div>
            <div className="mt-5">
              <DonutChart
                items={attItems}
                totalLabel="Total personel"
                selected={null}
                targetLabel="Target"
                inverse={false}
                format={(n) => `${n} orang`}
                formatTotal={(n) => `${n} orang`}
              />
            </div>
          </Card>
        ) : (
        <Card className="min-w-0 p-5">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <h3 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">{cfg.donutTitle[measure]}</h3>
              <p className="mt-0.5 text-xs text-neutral-500">Klik irisan untuk menyaring</p>
            </div>
            <UnderlineTabs
              ariaLabel="Komposisi berdasarkan"
              value={donutMode}
              onChange={(mode) => dispatch({ type: "donutMode", mode })}
              options={[
                { value: "unsur", label: "Unsur" },
                { value: "unit", label: "Unit" },
              ]}
              className="border-b-0"
            />
          </div>
          <div className="mt-5">
            <DonutChart
              items={view.donut}
              totalLabel={`Total ${cfg.measureLabel[measure].toLowerCase()}`}
              selected={selectedSlice}
              targetLabel={measure === "masuk" ? "Target" : "Anggaran"}
              inverse={measure === "keluar"}
              onSelect={(item) => dispatch({ type: "cross", cross: { dimension: donutDim, value: item.key, label: item.label } })}
            />
          </div>
        </Card>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <CardTitle title="Peringatan Dini" caption="Klik sorotan untuk melihat rinciannya" right={<FilteredBadge />} />
          <ul className="mt-4 space-y-2.5">
            {alerts.map((a) => (
              <li key={a.text} className="flex items-center gap-1">
                <button
                  type="button"
                  data-alert=""
                  onClick={() => drill(a.drill)}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    a.tone === "amber" ? "border-[#B45309]/15 bg-[#B45309]/[0.05] hover:bg-[#B45309]/[0.09]" : "border-[#0F4C3A]/10 bg-[#EEF5F2] hover:bg-[#E2EFE9]"
                  }`}
                >
                  {a.tone === "amber" ? <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F4C3A]" />}
                  <span className={`min-w-0 flex-1 text-[13px] font-medium tabular-nums ${a.tone === "amber" ? "text-[#7C2D12]" : "text-[#0F4C3A]"}`}>{a.text}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0F4C3A]/60" />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: "module", module: a.module })}
                  className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[#0F4C3A] transition-colors hover:bg-[#EEF5F2] cursor-pointer"
                  aria-label={`Buka modul ${cfg.modules[a.module].label}`}
                >
                  Modul
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <CardTitle title="Aktivitas Terbaru" caption="5 aktivitas terakhir, mengikuti filter aktif" right={<FilteredBadge />} />
          {feed.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#F8FAF9] px-4 py-8 text-center text-[13px] text-neutral-500">Belum ada aktivitas pada segmen ini.</p>
          ) : (
            <ol className="mt-3 divide-y divide-neutral-100" aria-live="polite" data-feed="">
              {feed.map((a) => (
                <li key={a.id} className={`flex items-start gap-3 rounded-lg px-2 py-2.5 ${isFresh(a.id) ? "dd-flash" : ""}`}>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.tone === "emerald" ? "bg-[#0F4C3A]" : a.tone === "amber" ? "bg-[#B45309]" : "bg-neutral-300"}`} />
                  <span className="min-w-0 flex-1 text-[13px] leading-snug text-[#1D1D1F] tabular-nums">{a.text}</span>
                  <span className="shrink-0 text-xs tabular-nums text-neutral-400">{formatTime(a.at)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
