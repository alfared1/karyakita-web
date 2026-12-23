/**
 * Engine filter & agregasi terpusat untuk Demo Dashboard.
 * Semua modul membaca angka dari sini agar Global Filter, Cross-Filter,
 * dan Drill-Down selalu konsisten satu sama lain.
 */
import {
  CONFIG,
  DAY,
  HOUR_BUCKETS,
  HOUR_FROM,
  PERIOD_LABEL,
  SEGMENT_COLORS,
  type Activity,
  type Ctx,
  type Dataset,
  type Period,
  type PeriodWindow,
  type Role,
  type Program,
  type ProgramStatus,
  type Txn,
  type TxnType,
  type UnitItem,
  change,
  formatLongDate,
  hourOf,
  isoDateFmt,
  isoTimeFmt,
  periodWindow,
  rlsUnitOf,
  unitNeedsAttention,
} from "./data";

export type Measure = TxnType;
export type DonutMode = "unsur" | "unit";
export type CrossDimension = "category" | "unit" | "periodBucket";
export type MetricKey = "masuk" | "keluar" | "net" | "count";

export interface CrossFilter {
  dimension: CrossDimension;
  value: string;
  label: string;
}

export interface Filters {
  division: string | null;
  category: string | null;
  cross: CrossFilter | null;
}

export const EMPTY_FILTERS: Filters = { division: null, category: null, cross: null };

/** Segmen tambahan dari Drill-Down (di atas filter global). */
export interface Segment {
  division?: string | null;
  category?: string | null;
}

/** Faktor target terhadap rata-rata historis: pemasukan +5%, anggaran belanja −3%. */
const TARGET_FACTOR = { masuk: 1.05, keluar: 0.97, count: 1.05 };
const BASELINE_DAYS = 28;

export function hasActiveFilter(f: Filters): boolean {
  return Boolean(f.division || f.category || f.cross);
}

/**
 * Row-Level Security: Kepala Unit & Staf selalu terkunci ke unitnya, apa pun filter yang dipilih.
 * Semua perhitungan memakai filter efektif ini; filter mentah hanya untuk chip di Filter Bar.
 */
export function effectiveFilters(f: Filters, ctx: Ctx, role: Role): Filters {
  const rls = rlsUnitOf(ctx, role);
  if (!rls) return f;
  const cross = f.cross?.dimension === "unit" && f.cross.value !== rls ? null : f.cross;
  return { ...f, division: rls, cross };
}

/** Predikat transaksi. `skip` mengabaikan satu dimensi cross-filter (untuk grafik pemicunya). */
export function txnPredicate(f: Filters, win: PeriodWindow, skip?: CrossDimension, extra?: Segment) {
  return (t: Txn): boolean => {
    if (f.division && t.unit !== f.division) return false;
    if (f.category && t.category !== f.category) return false;
    if (extra?.division && t.unit !== extra.division) return false;
    if (extra?.category && t.category !== extra.category) return false;
    const c = f.cross;
    if (c && c.dimension !== skip) {
      if (c.dimension === "category" && t.category !== c.value) return false;
      if (c.dimension === "unit" && t.unit !== c.value) return false;
      if (c.dimension === "periodBucket") {
        const [s, e] = win.bucketRange(Number(c.value));
        if (t.at < s || t.at >= e) return false;
      }
    }
    return true;
  };
}

export function activityPredicate(f: Filters, win: PeriodWindow) {
  return (a: Activity): boolean => {
    if (f.division && a.division !== f.division) return false;
    if (f.category && a.category !== f.category) return false;
    const c = f.cross;
    if (c?.dimension === "category" && a.category !== c.value) return false;
    if (c?.dimension === "unit" && a.division !== c.value) return false;
    if (c?.dimension === "periodBucket") {
      const [s, e] = win.bucketRange(Number(c.value));
      if (a.at < s || a.at >= e) return false;
    }
    return true;
  };
}

export function programPredicate(f: Filters, extra?: Segment) {
  return (p: Program): boolean => {
    if (f.division && p.division !== f.division) return false;
    if (f.category && p.category !== f.category) return false;
    if (extra?.division && p.division !== extra.division) return false;
    if (extra?.category && p.category !== extra.category) return false;
    if (f.cross?.dimension === "category" && p.category !== f.cross.value) return false;
    if (f.cross?.dimension === "unit" && p.division !== f.cross.value) return false;
    return true;
  };
}

export function unitPredicate(f: Filters) {
  return (u: UnitItem): boolean => {
    if (f.division && u.division !== f.division) return false;
    if (f.cross?.dimension === "unit" && u.division !== f.cross.value) return false;
    return true;
  };
}

interface Totals {
  masuk: number;
  keluar: number;
  count: number;
  countOut: number;
}

function sumRange(txns: Txn[], pred: (t: Txn) => boolean, start: number, end: number): Totals {
  const r: Totals = { masuk: 0, keluar: 0, count: 0, countOut: 0 };
  for (const t of txns) {
    if (t.at < start || t.at >= end || !pred(t)) continue;
    if (t.type === "masuk") {
      r.masuk += t.amount;
      r.count += 1;
    } else {
      r.keluar += t.amount;
      r.countOut += 1;
    }
  }
  return r;
}

/** Rata-rata harian segmen pada 28 hari sebelum jendela — dasar target. */
function baselineDaily(txns: Txn[], pred: (t: Txn) => boolean, before: number) {
  const t = sumRange(txns, pred, before - BASELINE_DAYS * DAY, before);
  return { masuk: t.masuk / BASELINE_DAYS, keluar: t.keluar / BASELINE_DAYS, count: t.count / BASELINE_DAYS };
}

/** Sebaran pemasukan per jam (06.00–21.00) dari data historis, untuk target per jam. */
export function hourProfile(txns: Txn[], before: number): number[] {
  const p = new Array(HOUR_BUCKETS).fill(0);
  let total = 0;
  for (const t of txns) {
    if (t.type !== "masuk" || t.at < before - BASELINE_DAYS * DAY || t.at >= before) continue;
    p[Math.min(HOUR_BUCKETS - 1, Math.max(0, hourOf(t.at) - HOUR_FROM))] += t.amount;
    total += t.amount;
  }
  return total ? p.map((v) => v / total) : p.map(() => 1 / HOUR_BUCKETS);
}

export interface Metric {
  value: number;
  target: number;
  prev: number;
  /** Capaian terhadap target (null bila target kosong). */
  ratio: number | null;
  /** Perubahan vs periode sebelumnya. */
  change: number | null;
}

function metric(value: number, target: number, prev: number): Metric {
  return { value, target, prev, ratio: target > 0 ? value / target : null, change: change(value, prev) };
}

export type Metrics = Record<MetricKey, Metric>;

/** Metrik segmen untuk jendela aktif (menghormati cross-filter bucket). */
export function computeMetrics(txns: Txn[], f: Filters, win: PeriodWindow, profile: number[], extra?: Segment): Metrics {
  const pred = txnPredicate(f, win, "periodBucket", extra);
  const bucket = f.cross?.dimension === "periodBucket" ? Number(f.cross.value) : null;
  const [s, e] = bucket === null ? [win.start, win.end] : win.bucketRange(bucket);
  const [ps, pe] = bucket === null ? [win.prevStart, win.prevEnd] : [s - DAY, e - DAY];
  const cur = sumRange(txns, pred, s, e);
  const prev = sumRange(txns, pred, ps, pe);
  const base = baselineDaily(txns, pred, win.start);
  const mult = bucket === null ? win.days : win.hourly ? profile[bucket] : 1;
  const tIn = base.masuk * mult * TARGET_FACTOR.masuk;
  const tOut = base.keluar * mult * TARGET_FACTOR.keluar;
  return {
    masuk: metric(cur.masuk, tIn, prev.masuk),
    keluar: metric(cur.keluar, tOut, prev.keluar),
    net: metric(cur.masuk - cur.keluar, tIn - tOut, prev.masuk - prev.keluar),
    count: metric(cur.count, base.count * mult * TARGET_FACTOR.count, prev.count),
  };
}

export interface Series {
  masuk: number[];
  keluar: number[];
  count: number[];
  targetMasuk: number[];
  targetKeluar: number[];
}

/** Nilai per bucket (tanpa cross-filter bucket, agar grafik utama tetap utuh). */
export function computeSeries(txns: Txn[], f: Filters, win: PeriodWindow, profile: number[]): Series {
  const pred = txnPredicate(f, win, "periodBucket");
  const n = win.labels.length;
  const s: Series = {
    masuk: new Array(n).fill(0),
    keluar: new Array(n).fill(0),
    count: new Array(n).fill(0),
    targetMasuk: [],
    targetKeluar: [],
  };
  for (const t of txns) {
    if (t.at < win.start || t.at >= win.end || !pred(t)) continue;
    const i = win.bucketOf(t.at);
    if (t.type === "masuk") {
      s.masuk[i] += t.amount;
      s.count[i] += 1;
    } else s.keluar[i] += t.amount;
  }
  const base = baselineDaily(txns, pred, win.start);
  for (let i = 0; i < n; i++) {
    const mult = win.hourly ? profile[i] : 1;
    s.targetMasuk.push(base.masuk * mult * TARGET_FACTOR.masuk);
    s.targetKeluar.push(base.keluar * mult * TARGET_FACTOR.keluar);
  }
  return s;
}

export interface SegmentItem {
  key: string;
  label: string;
  value: number;
  target: number;
  color: string;
}

/** Komposisi per unsur atau per unit untuk ukuran aktif (donat & breakdown). */
export function computeComposition(
  ctx: Ctx,
  txns: Txn[],
  f: Filters,
  win: PeriodWindow,
  profile: number[],
  measure: Measure,
  mode: DonutMode,
  extra?: Segment,
  skipOwnCross = true,
): SegmentItem[] {
  const cfg = CONFIG[ctx];
  const skip: CrossDimension | undefined = skipOwnCross ? (mode === "unsur" ? "category" : "unit") : undefined;
  let keys = mode === "unsur" ? cfg[measure].map((c) => c.name) : cfg.divisions;
  if (mode === "unsur" && (f.category || extra?.category)) keys = keys.filter((k) => k === (extra?.category ?? f.category));
  if (mode === "unit" && (f.division || extra?.division)) keys = keys.filter((k) => k === (extra?.division ?? f.division));
  return keys.map((key, i) => {
    const seg: Segment = mode === "unsur" ? { ...extra, category: key } : { ...extra, division: key };
    const m = computeMetrics(txns, skip ? { ...f, cross: f.cross?.dimension === skip ? null : f.cross } : f, win, profile, seg);
    return { key, label: key, value: m[measure].value, target: m[measure].target, color: SEGMENT_COLORS[i % SEGMENT_COLORS.length] };
  });
}

/* ------------------------------------------------------------------ */
/* Absensi                                                              */
/* ------------------------------------------------------------------ */

export const ATTENDANCE_TARGET = 95;

export interface AttendanceGroup {
  id: string;
  name: string;
  division: string;
  staff: number;
  present: number;
}

export interface AttendanceView {
  groups: AttendanceGroup[];
  staff: number;
  present: number;
  izin: number;
  sakit: number;
  belum: number;
  /** Persentase 0–100. */
  rate: number;
  prevRate: number;
  /** Persentase per bucket periode (null = belum terjadi). */
  series: (number | null)[];
}

/** Lembaga: dari kehadiran tiap unit. Usaha: dari kehadiran tim per divisi. */
export function attendanceGroups(ctx: Ctx, data: Dataset): AttendanceGroup[] {
  if (ctx === "lembaga") {
    return data.units.map((u) => ({ id: u.id, name: u.name, division: u.division, staff: u.staff, present: Math.round((u.staff * u.value) / 100) }));
  }
  return data.teams.map((t) => ({ ...t }));
}

/** Kehadiran historis yang stabil (90–96%) agar grafik tidak berubah tiap render. */
function historicalRate(seed: string, daysAgo: number): number {
  let h = 2166136261;
  for (const ch of `${seed}:${daysAgo}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 90 + ((h >>> 0) % 61) / 10;
}

function computeAttendance(ctx: Ctx, data: Dataset, f: Filters, win: PeriodWindow, now: number): AttendanceView {
  const groups = attendanceGroups(ctx, data).filter(
    (g) => (!f.division || g.division === f.division) && !(f.cross?.dimension === "unit" && g.division !== f.cross.value),
  );
  const staff = groups.reduce((s, g) => s + g.staff, 0);
  const present = groups.reduce((s, g) => s + g.present, 0);
  const absent = Math.max(0, staff - present);
  const izin = Math.round(absent * 0.35);
  const sakit = Math.round(absent * 0.25);
  const rate = staff ? (present / staff) * 100 : 0;
  const seed = `${ctx}-${f.division ?? "all"}`;
  const today = Math.floor(now / DAY);
  const series = win.labels.map((_, i): number | null => {
    if (i > win.lastIdx) return null;
    if (win.hourly) {
      // Kedatangan menumpuk sejak 06.00 dan penuh sekitar 08.30.
      const hour = HOUR_FROM + i + 1;
      return Math.round(rate * Math.min(1, Math.max(0, (hour - 6) / 2.5)) * 10) / 10;
    }
    if (i === win.lastIdx) return Math.round(rate * 10) / 10;
    return historicalRate(seed, today - (Math.floor(win.bucketRange(i)[0] / DAY)));
  });
  return { groups, staff, present, izin, sakit, belum: absent - izin - sakit, rate, prevRate: historicalRate(seed, 1), series };
}

export interface DashboardView {
  win: PeriodWindow;
  profile: number[];
  metrics: Metrics;
  series: Series;
  donut: SegmentItem[];
  txns: Txn[];
  activities: Activity[];
  programs: Program[];
  units: UnitItem[];
  attendance: AttendanceView;
}

export function buildView(
  ctx: Ctx,
  data: Dataset,
  period: Period,
  f: Filters,
  measure: Measure,
  donutMode: DonutMode,
  now: number,
): DashboardView {
  const win = periodWindow(period, now);
  const profile = hourProfile(data.txns, win.start);
  const pred = txnPredicate(f, win);
  return {
    win,
    profile,
    metrics: computeMetrics(data.txns, f, win, profile),
    series: computeSeries(data.txns, f, win, profile),
    donut: computeComposition(ctx, data.txns, f, win, profile, measure, donutMode),
    txns: data.txns.filter((t) => t.at >= win.start && t.at < win.end && pred(t)),
    activities: data.activities.filter(activityPredicate(f, win)),
    programs: data.programs.filter(programPredicate(f)),
    units: data.units.filter(unitPredicate(f)),
    attendance: computeAttendance(ctx, data, f, win, now),
  };
}

export function scopeLabel(period: Period, f: Filters): string {
  return `${PERIOD_LABEL[period]} · ${f.division ?? "Semua Unit"} · ${f.category ?? "Semua Unsur"}`;
}

/* ------------------------------------------------------------------ */
/* Ekspor CSV                                                          */
/* ------------------------------------------------------------------ */

/** Excel membaca baris "sep=" hanya bila file tanpa BOM, jadi isi dibuat ASCII. */
function asciiCell(value: string | number): string {
  const text = String(value)
    .replace(/[·•]/g, "-")
    .replace(/[–—−]/g, "-")
    .replace(/≥/g, ">=")
    .replace(/[^\x20-\x7E]/g, "");
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsv(ctx: Ctx, view: DashboardView, f: Filters, period: Period, now: number, rls: string | null = null): string {
  const cfg = CONFIG[ctx];
  const m = view.metrics;
  const count = (st: ProgramStatus) => view.programs.filter((p) => p.status === st).length;
  const rows: (string | number)[][] = [
    ["Laporan Ringkas", cfg.orgName],
    ["Cakupan", scopeLabel(period, f)],
    ...(rls ? [["Terkunci RLS", rls]] : []),
    ...(f.cross ? [["Tersaring", f.cross.label]] : []),
    ["Periode", `${formatLongDate(view.win.start)} - ${formatLongDate(now)}`],
    ["Dibuat", `${isoDateFmt.format(now)} ${isoTimeFmt.format(now)} WIB`],
    ["Sumber", "Data contoh simulasi Demo Dashboard KaryaKita"],
    [],
    ["RINGKASAN", "Realisasi", "Target", "Capaian (%)"],
    [cfg.kpi.masuk, m.masuk.value, Math.round(m.masuk.target), m.masuk.ratio === null ? "-" : (m.masuk.ratio * 100).toFixed(1)],
    [cfg.kpi.keluar, m.keluar.value, Math.round(m.keluar.target), m.keluar.ratio === null ? "-" : (m.keluar.ratio * 100).toFixed(1)],
    [cfg.kpi.net, m.net.value, Math.round(m.net.target), m.net.ratio === null ? "-" : (m.net.ratio * 100).toFixed(1)],
    [cfg.kpi.count, m.count.value, Math.round(m.count.target), m.count.ratio === null ? "-" : (m.count.ratio * 100).toFixed(1)],
    [`${cfg.program.noun} menunggu persetujuan`, count("menunggu")],
    [`${cfg.program.noun} berjalan`, count("berjalan")],
    [`${cfg.program.noun} selesai`, count("selesai")],
    [ctx === "lembaga" ? "Unit perlu dipantau" : "Stok perlu dipantau", view.units.filter((u) => unitNeedsAttention(ctx, u)).length],
    [`${CONFIG[ctx].attendanceLabel} hari ini (%)`, view.attendance.rate.toFixed(1), ATTENDANCE_TARGET],
    [],
    ["TRANSAKSI"],
    ["Tanggal", "Waktu (WIB)", "Keterangan", "Kategori", "Unit/Divisi", "Jenis", "Nominal (Rp)"],
  ];
  for (const t of view.txns) {
    rows.push([
      isoDateFmt.format(t.at),
      isoTimeFmt.format(t.at),
      t.desc,
      t.category,
      t.unit,
      t.type === "masuk" ? "Masuk" : "Keluar",
      t.type === "masuk" ? t.amount : -t.amount,
    ]);
  }
  return ["sep=;", ...rows.map((r) => r.map(asciiCell).join(";"))].join("\r\n");
}

export function csvFileName(ctx: Ctx, now: number): string {
  return `laporan-${ctx === "lembaga" ? "yayasan" : "usaha"}-demo-karyakita-${isoDateFmt.format(now)}.csv`;
}
