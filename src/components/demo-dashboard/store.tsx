"use client";

import React, { createContext, useCallback, useContext, useMemo, useReducer, useSyncExternalStore } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  CONFIG,
  PROGRAM_STATUS_LABEL,
  type Activity,
  type Ctx,
  type Dataset,
  type ModuleId,
  type Period,
  type Role,
  type Tone,
  type Txn,
  type TxnType,
  categoryType,
  isSaleCategory,
  randomTxn,
  rupiah,
  seedAll,
} from "./data";
import {
  EMPTY_FILTERS,
  buildView,
  type CrossFilter,
  type DashboardView,
  type DonutMode,
  type Filters,
  type Measure,
  type MetricKey,
  type Segment,
} from "./engine";

/* ------------------------------------------------------------------ */
/* State terpusat: satu sumber untuk kelima modul                       */
/* ------------------------------------------------------------------ */

export type DrillNode =
  | { kind: "metric"; metric: MetricKey; label: string; segment?: Segment }
  | { kind: "unit"; id: string; label: string }
  | { kind: "txn"; id: string; label: string }
  | { kind: "list"; list: "units" | "programs"; label: string };

export interface DemoState {
  ctx: Ctx;
  role: Role;
  period: Period;
  module: ModuleId;
  autoLive: boolean;
  inputOpen: boolean;
  drawerOpen: boolean;
  filters: Filters;
  measure: Measure;
  donutMode: DonutMode;
  /** Tumpukan Drill-Down (kosong = drawer tertutup). */
  drill: DrillNode[];
  data: Record<Ctx, Dataset>;
  /** Id baris yang baru masuk/berubah — diberi sorotan lembut sesaat. */
  fresh: string[];
}

type Action =
  | { type: "ctx"; ctx: Ctx }
  | { type: "role"; role: Role }
  | { type: "period"; period: Period }
  | { type: "module"; module: ModuleId }
  | { type: "autoLive"; on: boolean }
  | { type: "input"; open: boolean }
  | { type: "drawer"; open: boolean }
  | { type: "division"; value: string | null }
  | { type: "category"; value: string | null }
  | { type: "cross"; cross: CrossFilter | null }
  | { type: "resetFilters" }
  | { type: "measure"; measure: Measure }
  | { type: "donutMode"; mode: DonutMode }
  | { type: "drillOpen"; node: DrillNode }
  | { type: "drillPush"; node: DrillNode }
  | { type: "drillTo"; index: number }
  | { type: "drillClose" }
  | { type: "openModule"; module: ModuleId; segment?: Segment }
  | { type: "addTxn"; ctx: Ctx; txn: Txn; activity: Activity; stock?: { id: string; qty: number } }
  | { type: "program"; ctx: Ctx; id: string; status: "berjalan" | "selesai"; activity: Activity; txn?: Txn }
  | { type: "unit"; ctx: Ctx; id: string; at: number; value: number; activity: Activity }
  | { type: "settle"; ids: string[] }
  | { type: "reset"; data: Record<Ctx, Dataset> };

const MAX_ACTIVITIES = 60;

function withActivity(d: Dataset, activity: Activity): Activity[] {
  return [activity, ...d.activities].slice(0, MAX_ACTIVITIES);
}

function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "ctx":
      // Unit & unsur berbeda tiap konteks: filter & drill-down lama tidak relevan lagi.
      return { ...state, ctx: action.ctx, filters: EMPTY_FILTERS, drill: [], measure: "masuk" };
    case "role":
      return { ...state, role: action.role };
    case "period": {
      const cross = state.filters.cross?.dimension === "periodBucket" ? null : state.filters.cross;
      return { ...state, period: action.period, filters: { ...state.filters, cross } };
    }
    case "module":
      return { ...state, module: action.module, drawerOpen: false };
    case "autoLive":
      return { ...state, autoLive: action.on };
    case "input":
      return { ...state, inputOpen: action.open };
    case "drawer":
      return { ...state, drawerOpen: action.open };
    case "division": {
      const cross = state.filters.cross?.dimension === "unit" ? null : state.filters.cross;
      return { ...state, filters: { ...state.filters, division: action.value, cross } };
    }
    case "category": {
      const cross = state.filters.cross?.dimension === "category" ? null : state.filters.cross;
      const t = action.value ? categoryType(state.ctx, action.value) : null;
      return { ...state, filters: { ...state.filters, category: action.value, cross }, measure: t ?? state.measure };
    }
    case "cross": {
      const cur = state.filters.cross;
      const same = cur && action.cross && cur.dimension === action.cross.dimension && cur.value === action.cross.value;
      return { ...state, filters: { ...state.filters, cross: same ? null : action.cross } };
    }
    case "resetFilters":
      return { ...state, filters: EMPTY_FILTERS };
    case "measure":
      return { ...state, measure: action.measure };
    case "donutMode": {
      const cross = state.filters.cross?.dimension === (state.donutMode === "unsur" ? "category" : "unit") ? null : state.filters.cross;
      return { ...state, donutMode: action.mode, filters: { ...state.filters, cross } };
    }
    case "drillOpen":
      return { ...state, drill: [action.node] };
    case "drillPush":
      return { ...state, drill: [...state.drill, action.node] };
    case "drillTo":
      return { ...state, drill: state.drill.slice(0, action.index + 1) };
    case "drillClose":
      return { ...state, drill: [] };
    case "openModule":
      return {
        ...state,
        module: action.module,
        drill: [],
        drawerOpen: false,
        filters: action.segment
          ? {
              division: action.segment.division ?? state.filters.division,
              category: action.segment.category ?? state.filters.category,
              cross: state.filters.cross,
            }
          : state.filters,
      };
    case "addTxn": {
      const d = state.data[action.ctx];
      const stock = action.stock;
      const units = stock ? d.units.map((u) => (u.id === stock.id ? { ...u, value: Math.max(0, u.value - stock.qty), updatedAt: action.txn.at } : u)) : d.units;
      const next: Dataset = { ...d, txns: [action.txn, ...d.txns], units, activities: withActivity(d, action.activity) };
      const fresh = [action.txn.id, action.activity.id, ...(stock ? [stock.id] : [])];
      return { ...state, data: { ...state.data, [action.ctx]: next }, fresh: [...state.fresh, ...fresh] };
    }
    case "program": {
      const d = state.data[action.ctx];
      const next: Dataset = {
        ...d,
        programs: d.programs.map((p) =>
          p.id === action.id ? { ...p, status: action.status, progress: action.status === "selesai" ? 100 : Math.max(p.progress, 10) } : p,
        ),
        txns: action.txn ? [action.txn, ...d.txns] : d.txns,
        activities: withActivity(d, action.activity),
      };
      const fresh = [action.id, action.activity.id, ...(action.txn ? [action.txn.id] : [])];
      return { ...state, data: { ...state.data, [action.ctx]: next }, fresh: [...state.fresh, ...fresh] };
    }
    case "unit": {
      const d = state.data[action.ctx];
      const next: Dataset = {
        ...d,
        units: d.units.map((u) => (u.id === action.id ? { ...u, value: action.value, reported: true, updatedAt: action.at } : u)),
        activities: withActivity(d, action.activity),
      };
      return { ...state, data: { ...state.data, [action.ctx]: next }, fresh: [...state.fresh, action.id, action.activity.id] };
    }
    case "settle":
      return { ...state, fresh: state.fresh.filter((id) => !action.ids.includes(id)) };
    case "reset":
      return {
        ...state,
        data: action.data,
        autoLive: false,
        inputOpen: false,
        period: "minggu",
        filters: EMPTY_FILTERS,
        measure: "masuk",
        donutMode: "unsur",
        drill: [],
        fresh: [],
      };
  }
}

function createInitialState(): DemoState {
  return {
    ctx: "lembaga",
    role: "pimpinan",
    period: "minggu",
    module: "ringkasan",
    autoLive: false,
    inputOpen: false,
    drawerOpen: false,
    filters: EMPTY_FILTERS,
    measure: "masuk",
    donutMode: "unsur",
    drill: [],
    data: seedAll(Date.now()),
    fresh: [],
  };
}

const DemoContext = createContext<{ state: DemoState; dispatch: React.Dispatch<Action> } | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo harus dipakai di dalam DemoProvider");
  return value;
}

/* ------------------------------------------------------------------ */
/* Jam bersama                                                          */
/* ------------------------------------------------------------------ */

function subscribeTicker(ms: number) {
  return (onChange: () => void) => {
    const id = window.setInterval(onChange, ms);
    return () => window.clearInterval(id);
  };
}
const subscribeSecond = subscribeTicker(1000);
const subscribeHalfMinute = subscribeTicker(30_000);
const secondSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const halfMinuteSnapshot = () => Math.floor(Date.now() / 30_000) * 30_000;
const serverSnapshot = () => 0;

/** Waktu sekarang, diperbarui tiap detik (untuk jam WIB). */
export function useClock(): number {
  return useSyncExternalStore(subscribeSecond, secondSnapshot, serverSnapshot);
}

/** Waktu acuan perhitungan periode, diperbarui tiap 30 detik. */
export function useNow(): number {
  return useSyncExternalStore(subscribeHalfMinute, halfMinuteSnapshot, serverSnapshot);
}

/** Satu pintu angka dashboard: semua modul membaca KPI, seri, dan daftar dari sini. */
export function useDashboardEngine(): DashboardView {
  const { state } = useDemo();
  const now = useNow();
  const data = state.data[state.ctx];
  return useMemo(
    () => buildView(state.ctx, data, state.period, state.filters, state.measure, state.donutMode, now),
    [state.ctx, data, state.period, state.filters, state.measure, state.donutMode, now],
  );
}

/* ------------------------------------------------------------------ */
/* Aksi                                                                 */
/* ------------------------------------------------------------------ */

let uid = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++uid}`;
const SETTLE_MS = 2600;

function activity(text: string, tone: Tone, at: number, division?: string, category?: string): Activity {
  return { id: nextId("a"), at, text, tone, division, category };
}

export interface NewTxnInput {
  type: TxnType;
  category: string;
  desc: string;
  unit: string;
  amount: number;
}

export function useDemoActions() {
  const { state, dispatch } = useDemo();
  const { showToast } = useToast();
  const { ctx } = state;

  const settle = useCallback(
    (ids: string[]) => {
      window.setTimeout(() => dispatch({ type: "settle", ids }), SETTLE_MS);
    },
    [dispatch],
  );

  /** Penjualan barang mengurangi stok satu item (diutamakan di divisi yang sama). */
  const stockFor = useCallback(
    (txn: Txn) => {
      if (ctx !== "usaha" || txn.type !== "masuk" || !isSaleCategory(ctx, txn.category)) return undefined;
      const all = state.data.usaha.units;
      const local = all.filter((u) => u.division === txn.unit);
      const pool = local.length ? local : all;
      const item = pool[Math.floor(Math.random() * pool.length)];
      return { id: item.id, qty: 1 + Math.floor(Math.random() * 3) };
    },
    [ctx, state.data.usaha.units],
  );

  const pushTxn = useCallback(
    (txn: Txn, source: "manual" | "live") => {
      const verb = txn.type === "masuk" ? "masuk" : "dicatat";
      const act = activity(`${txn.desc} ${rupiah(txn.amount)} ${verb} · ${txn.unit}`, txn.type === "masuk" ? "emerald" : "neutral", txn.at, txn.unit, txn.category);
      const stock = stockFor(txn);
      dispatch({ type: "addTxn", ctx, txn, activity: act, stock });
      settle([txn.id, act.id, ...(stock ? [stock.id] : [])]);
      const label = source === "live" ? (txn.type === "masuk" ? "Data baru masuk" : "Pengeluaran baru") : "Data tersimpan";
      showToast(`${label}: ${txn.category} ${rupiah(txn.amount)} · ${txn.unit}`);
    },
    [ctx, dispatch, settle, showToast, stockFor],
  );

  const addTxn = useCallback((input: NewTxnInput) => pushTxn({ ...input, id: nextId("t"), at: Date.now() }, "manual"), [pushTxn]);

  const liveTick = useCallback(() => pushTxn(randomTxn(ctx, Date.now(), nextId("t")), "live"), [ctx, pushTxn]);

  const approve = useCallback(
    (id: string) => {
      if (state.role !== "pimpinan") return;
      const program = state.data[ctx].programs.find((p) => p.id === id);
      if (!program || program.status !== "menunggu") return;
      const now = Date.now();
      // Lembaga: anggaran program langsung dicairkan sebagai pengeluaran divisi terkait.
      const txn: Txn | undefined =
        ctx === "lembaga"
          ? { id: nextId("t"), at: now, type: "keluar", category: program.category, desc: `Pencairan anggaran ${program.name}`, unit: program.division, amount: program.amount }
          : undefined;
      const act = activity(
        ctx === "lembaga"
          ? `Pimpinan menyetujui ${program.name} · dana ${rupiah(program.amount)} dicairkan`
          : `Pimpinan menyetujui ${program.code} · ${program.name}`,
        "emerald",
        now,
        program.division,
        program.category,
      );
      dispatch({ type: "program", ctx, id, status: "berjalan", activity: act, txn });
      settle([id, act.id, ...(txn ? [txn.id] : [])]);
      showToast(`${CONFIG[ctx].program.noun} disetujui: ${program.name} kini ${PROGRAM_STATUS_LABEL.berjalan}`);
    },
    [ctx, dispatch, settle, showToast, state.data, state.role],
  );

  const complete = useCallback(
    (id: string) => {
      const program = state.data[ctx].programs.find((p) => p.id === id);
      if (!program || program.status !== "berjalan") return;
      const now = Date.now();
      // Usaha: pesanan selesai = pelunasan masuk sebagai omzet.
      const txn: Txn | undefined =
        ctx === "usaha"
          ? { id: nextId("t"), at: now, type: "masuk", category: program.category, desc: `Pelunasan ${program.code}`, unit: program.division, amount: program.amount }
          : undefined;
      const act = activity(
        ctx === "usaha" ? `${program.code} selesai · pelunasan ${rupiah(program.amount)} diterima` : `${program.name} ditandai selesai`,
        "emerald",
        now,
        program.division,
        program.category,
      );
      dispatch({ type: "program", ctx, id, status: "selesai", activity: act, txn });
      settle([id, act.id, ...(txn ? [txn.id] : [])]);
      showToast(`${program.name} ditandai selesai`);
    },
    [ctx, dispatch, settle, showToast, state.data],
  );

  const markUnitUpdated = useCallback(
    (id: string) => {
      const unit = state.data[ctx].units.find((u) => u.id === id);
      if (!unit) return;
      const now = Date.now();
      const value =
        ctx === "lembaga" ? Math.max(unit.value, 91 + Math.floor(Math.random() * 6)) : Math.max(unit.value, unit.min * 3 + Math.floor(Math.random() * 6));
      const act = activity(
        ctx === "lembaga" ? `${unit.name} mengirim laporan harian · kehadiran ${value}%` : `Stok ${unit.name} diperbarui menjadi ${value}`,
        "emerald",
        now,
        unit.division,
      );
      dispatch({ type: "unit", ctx, id, at: now, value, activity: act });
      settle([id, act.id]);
      showToast(ctx === "lembaga" ? `${unit.name} ditandai sudah melapor` : `Stok ${unit.name} diperbarui`);
    },
    [ctx, dispatch, settle, showToast, state.data],
  );

  const reset = useCallback(() => {
    dispatch({ type: "reset", data: seedAll(Date.now()) });
    showToast("Demo dikembalikan ke data awal");
  }, [dispatch, showToast]);

  return { addTxn, liveTick, approve, complete, markUnitUpdated, reset };
}
