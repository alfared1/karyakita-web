"use client";

import React, { useRef, useState } from "react";
import {
  Bell,
  ChartColumn,
  ChartLine,
  Check,
  Database,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  Menu,
  Minus,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toDomainSlug } from "@/data/webConceptPresets";
import type { AppModuleId } from "@/data/webConceptShells";
import { dm } from "../shared";
import {
  FrameDialog,
  PreviewLogo,
  measureFrameWindow,
  shellBase,
  type FrameWindow,
  type ShellBase,
  type ShellProps,
} from "./previewKit";

export type AppView = "dashboard" | "login";
type MenuId = Exclude<AppModuleId, "login">;
type Role = "Owner" | "Admin" | "Staf";
type RowStatus = "Selesai" | "Proses" | "Menunggu";

interface DataRow {
  code: string;
  customer: string;
  item: string;
  amount: string;
  status: RowStatus;
  date: string;
  pic: string;
}

const MENU: { id: MenuId; label: string; icon: LucideIcon }[] = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { id: "data", label: "Data Operasional", icon: Database },
  { id: "laporan", label: "Laporan & Grafik", icon: ChartLine },
  { id: "tim", label: "Tim & Hak Akses", icon: Users },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];

/** Menu yang tidak bisa dibuka oleh peran tertentu. */
const RESTRICTED: Record<Role, MenuId[]> = {
  Owner: [],
  Admin: [],
  Staf: ["laporan", "tim", "pengaturan"],
};

const CUSTOMERS = ["Andi Pratama", "Siti Rahmawati", "Budi Santoso", "Dewi Lestari", "Rizky Maulana", "Nur Aisyah", "Fajar Hidayat", "Maya Sari"];
const STATUSES: RowStatus[] = ["Selesai", "Proses", "Menunggu", "Selesai", "Proses", "Selesai", "Menunggu", "Selesai"];
const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const NEW_NAMES = ["Hendra Wijaya", "Laila Putri", "Yusuf Ramadhan", "Citra Anggraini", "Bayu Saputra"];

function seeded(seed: string, length: number, min = 40, spread = 50): number[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return Array.from({ length }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    return Math.min(100, min + ((h >>> 8) % spread) + Math.round(i * (30 / length)));
  });
}

function statusClass(s: RowStatus): string {
  if (s === "Selesai") return "kw-soft kw-primary-text";
  if (s === "Menunggu") return "kw-accent-soft";
  return "kw-bg kw-muted border kw-border";
}

/** Shell 4 — Web App & Sistem Dashboard: wujud aplikasi admin, bukan halaman marketing. */
export function DashboardAppShell({
  state,
  desktop: d,
  logoUrl,
  onNotify,
  onScrollTop,
  onPathChange,
  appView,
  onAppViewChange,
  modules,
}: ShellProps & {
  appView: AppView;
  onAppViewChange: (view: AppView) => void;
  modules: AppModuleId[];
}) {
  const base = shellBase(state);
  const { preset, ctx } = base;
  const rootRef = useRef<HTMLDivElement>(null);
  // Menu mengikuti modul aktif & urutan pengguna.
  const menu = modules.flatMap((id) => MENU.filter((m) => m.id === id));
  const [active, setActive] = useState<MenuId>("ringkasan");
  const current: MenuId | null = menu.some((m) => m.id === active) ? active : menu[0]?.id ?? null;
  const [role, setRole] = useState<Role>("Owner");
  const [drawer, setDrawer] = useState<FrameWindow | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [rows, setRows] = useState<DataRow[]>(() =>
    CUSTOMERS.map((customer, i) => {
      const it = preset.items[i % preset.items.length];
      return {
        code: `${preset.id.slice(0, 3).toUpperCase()}-${1048 - i}`,
        customer,
        item: base.t(it.name),
        amount: it.price,
        status: STATUSES[i],
        date: `${18 - i} Des`,
        pic: preset.admins[i % preset.admins.length],
      };
    })
  );

  const open = (id: MenuId) => {
    setActive(id);
    setDrawer(null);
    onPathChange(`/app/${id}`);
    onScrollTop();
  };
  const addRow = () => {
    const n = rows.length;
    const it = preset.items[n % preset.items.length];
    setRows((r) => [
      {
        code: `${preset.id.slice(0, 3).toUpperCase()}-${1049 + n - CUSTOMERS.length}`,
        customer: NEW_NAMES[n % NEW_NAMES.length],
        item: base.t(it.name),
        amount: it.price,
        status: "Menunggu",
        date: "19 Des",
        pic: preset.admins[0],
      },
      ...r,
    ]);
    onNotify(`Data baru ditambahkan ke tabel ${preset.dashboard.entity} (simulasi).`);
  };
  const setRowStatus = (code: string, status: RowStatus) =>
    setRows((r) => r.map((row) => (row.code === code ? { ...row, status } : row)));

  if (appView === "login") {
    return (
      <LoginScreen
        base={base}
        d={d}
        logoUrl={logoUrl}
        onLogin={() => {
          onAppViewChange("dashboard");
          onPathChange(current ? `/app/${current}` : "/app");
          onNotify("Simulasi: login berhasil. Di sistem asli, akses dicek sesuai peran akun.");
        }}
        onNotify={onNotify}
      />
    );
  }

  const restricted = current !== null && RESTRICTED[role].includes(current);

  const sidebar = (
    <nav aria-label="Menu aplikasi" className="space-y-1">
      {menu.map(({ id, label, icon: MenuIcon }) => {
        const locked = RESTRICTED[role].includes(id);
        const isActive = current === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => open(id)}
            className={`w-full flex items-center gap-2.5 px-3 h-10 kw-btn text-[13px] font-medium text-left cursor-pointer ${
              isActive ? "kw-primary" : "kw-muted"
            }`}
          >
            <MenuIcon className="w-4 h-4 shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            {locked && <Lock className="w-3.5 h-3.5 shrink-0 opacity-70" />}
          </button>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-2.5 min-w-0">
      <PreviewLogo url={logoUrl} name={ctx.nama} size={32} />
      <div className="min-w-0">
        <p className="kw-head font-bold text-sm truncate">{ctx.nama}</p>
        <p className="kw-muted text-[11px] truncate">Sistem {preset.dashboard.entity}</p>
      </div>
    </div>
  );

  const roleSwitch = (
    <div role="radiogroup" aria-label="Simulasi peran" className="inline-flex p-0.5 kw-btn border kw-border kw-bg">
      {(["Owner", "Admin", "Staf"] as Role[]).map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={role === r}
          onClick={() => {
            setRole(r);
            onNotify(`Simulasi peran: ${r}. Menu dan data menyesuaikan hak akses.`);
          }}
          className={`px-2.5 h-7 kw-btn text-[11px] font-semibold cursor-pointer ${role === r ? "kw-primary" : "kw-muted"}`}
        >
          {r}
        </button>
      ))}
    </div>
  );

  const bell = (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifikasi"
        aria-expanded={notifOpen}
        onClick={() => setNotifOpen((o) => !o)}
        className="relative kw-btn w-9 h-9 flex items-center justify-center border kw-border kw-bg cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-[var(--pv-bg)]" />
      </button>
      {notifOpen && (
        <div className="absolute right-0 top-11 z-30 w-64 kw-solid kw-card border kw-border shadow-xl p-3 space-y-2">
          <p className="text-xs font-bold">Notifikasi</p>
          {[`3 ${preset.dashboard.entity} menunggu diproses`, "Laporan mingguan siap diunduh", "1 akun staf baru menunggu persetujuan"].map((n) => (
            <p key={n} className="text-xs kw-muted leading-snug flex gap-2">
              <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: "var(--pv-accent-fill)" }} />
              {n}
            </p>
          ))}
        </div>
      )}
    </div>
  );

  const avatar = (
    <span className="kw-primary rounded-full w-9 h-9 flex items-center justify-center text-xs font-bold shrink-0" title={role}>
      {role.charAt(0)}
    </span>
  );

  const content = (
    <div key={`${current}-${role}`} className={`kw-shell-enter ${dm(d, "p-6 space-y-5", "p-4 space-y-4")}`}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="kw-muted text-xs">Masuk sebagai {role}</p>
          <h1 className={`kw-head font-bold truncate ${dm(d, "text-2xl", "text-lg")}`}>{menu.find((m) => m.id === current)?.label ?? "Dashboard"}</h1>
        </div>
        <span className="kw-accent-soft kw-btn px-2.5 py-1 text-[10px] font-bold shrink-0">Contoh Data</span>
      </div>
      {current === null ? (
        <div className="kw-surface kw-card border kw-border p-8 text-center">
          <LayoutDashboard className="w-8 h-8 mx-auto kw-muted" />
          <p className="font-semibold mt-3">Belum ada menu dashboard aktif</p>
          <p className="kw-muted text-[13px] mt-1">Aktifkan modul seperti Ringkasan atau Data Operasional di panel kiri.</p>
        </div>
      ) : restricted ? (
        <div className="kw-surface kw-card border kw-border p-8 text-center">
          <Lock className="w-8 h-8 mx-auto kw-muted" />
          <p className="font-semibold mt-3">Akses dibatasi untuk peran Staf</p>
          <p className="kw-muted text-[13px] mt-1">Menu ini hanya bisa dibuka oleh Owner atau Admin.</p>
          <button type="button" onClick={() => setRole("Owner")} className="kw-primary kw-btn h-9 px-4 text-xs font-semibold mt-4 cursor-pointer">
            Beralih ke Owner
          </button>
        </div>
      ) : (
        <>
          {current === "ringkasan" && (
            <SummaryPanel base={base} d={d} role={role} rows={rows} onAdd={addRow} onNotify={onNotify} onOpenData={modules.includes("data") ? () => open("data") : undefined} />
          )}
          {current === "data" && <DataPanel base={base} d={d} rows={rows} onAdd={addRow} onStatus={setRowStatus} onNotify={onNotify} />}
          {current === "laporan" && <ReportPanel base={base} d={d} onNotify={onNotify} />}
          {current === "tim" && <TeamPanel base={base} d={d} role={role} onNotify={onNotify} />}
          {current === "pengaturan" && <SettingsPanel base={base} d={d} role={role} waNumber={base.wa} onNotify={onNotify} />}
        </>
      )}
    </div>
  );

  if (d) {
    return (
      <div ref={rootRef} className="kw-root relative flex-1 flex kw-bg">
        <aside className="kw-surface border-r kw-border w-60 shrink-0 p-4 flex flex-col gap-5">
          {brand}
          {sidebar}
          <div className="mt-auto kw-soft kw-card p-3">
            <p className="text-[11px] font-bold kw-primary-text flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Data aman & tercadang
            </p>
            <p className="kw-muted text-[11px] mt-1 leading-snug">Cadangan otomatis setiap hari pukul 02.00.</p>
          </div>
        </aside>
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="kw-surface border-b kw-border h-16 px-6 flex items-center gap-3">
            <label className="kw-input kw-btn flex items-center gap-2 px-3 h-9 flex-1 max-w-[320px]">
              <Search className="w-4 h-4 kw-muted shrink-0" />
              <input placeholder={`Cari ${preset.dashboard.entity.toLowerCase()}, pelanggan…`} className="bg-transparent outline-none text-[13px] w-full min-w-0" aria-label="Pencarian global" />
            </label>
            <div className="ml-auto flex items-center gap-2.5">
              {roleSwitch}
              {bell}
              {avatar}
            </div>
          </div>
          {content}
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="kw-root relative flex-1 flex flex-col kw-bg">
      <div className="kw-surface border-b kw-border px-3 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Buka menu aplikasi"
            onClick={() => setDrawer(measureFrameWindow(rootRef.current))}
            className="kw-btn w-9 h-9 flex items-center justify-center border kw-border kw-bg shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <p className="kw-head font-bold text-sm truncate flex-1 min-w-0">{ctx.nama}</p>
          {bell}
          {avatar}
        </div>
        <div className="flex items-center gap-2">
          <label className="kw-input kw-btn flex items-center gap-2 px-2.5 h-8 flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 kw-muted shrink-0" />
            <input placeholder="Cari…" className="bg-transparent outline-none text-xs w-full min-w-0" aria-label="Pencarian global" />
          </label>
          {roleSwitch}
        </div>
      </div>
      {content}
      {drawer && (
        <FrameDialog d={d} frame={drawer} placement="left" onClose={() => setDrawer(null)} label="Menu aplikasi">
          <div className="p-4 flex items-center justify-between gap-2 border-b kw-border">
            {brand}
            <button type="button" aria-label="Tutup menu" onClick={() => setDrawer(null)} className="kw-btn w-8 h-8 flex items-center justify-center cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 overflow-y-auto">{sidebar}</div>
        </FrameDialog>
      )}
    </div>
  );
}

// ── Panel: Ringkasan ─────────────────────────────────────────────────────────

function SummaryPanel({
  base,
  d,
  role,
  rows,
  onAdd,
  onNotify,
  onOpenData,
}: {
  base: ShellBase;
  d: boolean;
  role: Role;
  rows: DataRow[];
  onAdd: () => void;
  onNotify: (m: string) => void;
  onOpenData?: () => void;
}) {
  const { preset } = base;
  const series = seeded(`${preset.id}-6b`, 6);
  const peak = Math.max(...series);
  return (
    <>
      <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
        {preset.dashboard.kpis.map(([label, value, delta]) => {
          const hidden = role === "Staf" && value.startsWith("Rp");
          return (
            <div key={label} className="kw-surface kw-card border kw-border p-4">
              <p className="kw-muted text-[11px] leading-tight">{label}</p>
              <p className={`kw-head font-bold tabular-nums mt-1 ${dm(d, "text-2xl", "text-lg")}`}>{hidden ? "Rp •••" : value}</p>
              <p className="kw-primary-text text-[11px] font-semibold mt-1 flex items-center gap-1 tabular-nums">
                <TrendingUp className="w-3 h-3" /> {hidden ? "Khusus Owner/Admin" : `${delta} vs bulan lalu`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="kw-surface kw-card border kw-border p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold flex items-center gap-2">
            <ChartColumn className="w-4 h-4 kw-primary-text" /> {preset.dashboard.entity} · 6 Bulan Terakhir
          </p>
          <span className="kw-muted text-[11px]">Arahkan kursor ke batang</span>
        </div>
        <div className={`flex items-end gap-3 mt-4 ${dm(d, "h-44", "h-32")}`}>
          {series.map((v, i) => {
            const count = Math.round(v * 1.6);
            return (
              <div key={MONTHS[i]} className="group relative flex-1 h-full flex flex-col justify-end items-center gap-1.5">
                <span className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity kw-solid border kw-border kw-btn px-2 py-1 text-[11px] font-semibold tabular-nums whitespace-nowrap shadow z-10">
                  {MONTHS[i]}: {count}
                </span>
                <div
                  className="w-full rounded-t-[6px] transition-[height] duration-300"
                  style={{
                    height: `${(v / peak) * 100}%`,
                    background: i === series.length - 1 ? "var(--pv-accent-fill)" : "color-mix(in srgb, var(--pv-accent-fill) 45%, transparent)",
                  }}
                />
                <span className="kw-muted text-[10px] tabular-nums">{MONTHS[i]}</span>
              </div>
            );
          })}
        </div>
      </div>

      <DataTable base={base} d={d} rows={rows} onAdd={onAdd} onNotify={onNotify} compact onMore={onOpenData} />
    </>
  );
}

// ── Tabel data interaktif ────────────────────────────────────────────────────

function DataTable({
  base,
  d,
  rows,
  onAdd,
  onNotify,
  compact = false,
  onMore,
  onStatus,
}: {
  base: ShellBase;
  d: boolean;
  rows: DataRow[];
  onAdd: () => void;
  onNotify: (m: string) => void;
  compact?: boolean;
  onMore?: () => void;
  onStatus?: (code: string, status: RowStatus) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RowStatus | "Semua">("Semua");
  const [openCode, setOpenCode] = useState<string | null>(null);
  const filtered = rows.filter(
    (r) =>
      (status === "Semua" || r.status === status) &&
      (!query.trim() || `${r.customer} ${r.item} ${r.code}`.toLowerCase().includes(query.trim().toLowerCase()))
  );
  const shown = compact ? filtered.slice(0, 5) : filtered;

  return (
    <div className="kw-surface kw-card border kw-border overflow-hidden">
      <div className={`p-4 flex gap-2.5 border-b kw-border ${dm(d, "items-center justify-between", "flex-col")}`}>
        <p className="text-sm font-semibold">
          Data {base.preset.dashboard.entity} <span className="kw-muted font-normal tabular-nums">({filtered.length})</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onAdd} className="kw-primary kw-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Tambah Data
          </button>
          <button
            type="button"
            onClick={() => onNotify(`Simulasi: ${filtered.length} baris diekspor ke Excel (.xlsx).`)}
            className="kw-outline kw-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Ekspor Excel
          </button>
        </div>
      </div>
      <div className={`px-4 pt-3 flex gap-2 ${dm(d, "items-center justify-between", "flex-col")}`}>
        <label className={`kw-input kw-btn flex items-center gap-2 px-3 h-8 ${dm(d, "w-60", "w-full")}`}>
          <Search className="w-3.5 h-3.5 kw-muted shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari data…"
            aria-label="Cari data tabel"
            className="bg-transparent outline-none text-xs w-full min-w-0"
          />
        </label>
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {(["Semua", "Selesai", "Proses", "Menunggu"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`shrink-0 px-2.5 h-7 kw-btn text-[11px] font-semibold cursor-pointer ${status === s ? "kw-primary" : "kw-bg kw-muted border kw-border"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {d ? (
        <table className="w-full text-[13px] mt-3">
          <thead>
            <tr className="kw-muted text-left text-[11px] uppercase tracking-wider border-b kw-border">
              <th className="font-semibold px-4 py-2">Kode</th>
              <th className="font-semibold px-4 py-2">Pelanggan</th>
              <th className="font-semibold px-4 py-2">Item</th>
              {!compact && <th className="font-semibold px-4 py-2">PIC</th>}
              <th className="font-semibold px-4 py-2 text-right">Nilai</th>
              <th className="font-semibold px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <React.Fragment key={r.code}>
                <tr
                  onClick={onStatus ? () => setOpenCode(openCode === r.code ? null : r.code) : undefined}
                  className={`border-b kw-border last:border-0 ${onStatus ? "cursor-pointer" : ""}`}
                >
                  <td className="px-4 py-2.5 tabular-nums kw-muted">#{r.code}</td>
                  <td className="px-4 py-2.5 font-medium">{r.customer}</td>
                  <td className="px-4 py-2.5 max-w-[200px] truncate">{r.item}</td>
                  {!compact && <td className="px-4 py-2.5 kw-muted max-w-[150px] truncate">{r.pic}</td>}
                  <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">{r.amount}</td>
                  <td className="px-4 py-2.5">
                    <span className={`kw-btn px-2 py-0.5 text-[10px] font-bold ${statusClass(r.status)}`}>{r.status}</span>
                  </td>
                </tr>
                {onStatus && openCode === r.code && (
                  <tr className="border-b kw-border kw-bg">
                    <td colSpan={6} className="px-4 py-3">
                      <RowDetail row={r} onStatus={onStatus} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="mt-3">
          {shown.map((r) => (
            <li key={r.code} className="border-t kw-border">
              <button
                type="button"
                onClick={onStatus ? () => setOpenCode(openCode === r.code ? null : r.code) : undefined}
                className={`w-full text-left px-4 py-3 ${onStatus ? "cursor-pointer" : "cursor-default"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold truncate">{r.customer}</span>
                  <span className={`kw-btn px-2 py-0.5 text-[10px] font-bold shrink-0 ${statusClass(r.status)}`}>{r.status}</span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="kw-muted text-xs truncate">
                    #{r.code} · {r.item}
                  </span>
                  <span className="text-xs tabular-nums shrink-0">{r.amount}</span>
                </div>
              </button>
              {onStatus && openCode === r.code && (
                <div className="px-4 pb-3">
                  <RowDetail row={r} onStatus={onStatus} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {shown.length === 0 && <p className="kw-muted text-sm text-center py-8">Tidak ada data yang cocok.</p>}
      {compact && onMore && (
        <div className="px-4 py-3 border-t kw-border">
          <button type="button" onClick={onMore} className="kw-primary-text text-xs font-semibold cursor-pointer">
            Lihat semua data operasional →
          </button>
        </div>
      )}
    </div>
  );
}

function RowDetail({ row, onStatus }: { row: DataRow; onStatus: (code: string, s: RowStatus) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="kw-muted text-xs">
        Tanggal {row.date} · PIC {row.pic}
      </p>
      <div className="flex gap-1.5">
        {(["Menunggu", "Proses", "Selesai"] as RowStatus[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onStatus(row.code, s)}
            className={`kw-btn h-7 px-2.5 text-[11px] font-semibold cursor-pointer ${row.status === s ? "kw-primary" : "kw-outline"}`}
          >
            {row.status === s && <Check className="w-3 h-3 inline mr-0.5" />}
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Panel: Data Operasional ──────────────────────────────────────────────────

function DataPanel({
  base,
  d,
  rows,
  onAdd,
  onStatus,
  onNotify,
}: {
  base: ShellBase;
  d: boolean;
  rows: DataRow[];
  onAdd: () => void;
  onStatus: (code: string, s: RowStatus) => void;
  onNotify: (m: string) => void;
}) {
  const counts = (["Menunggu", "Proses", "Selesai"] as RowStatus[]).map((s) => [s, rows.filter((r) => r.status === s).length] as const);
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {counts.map(([s, n]) => (
          <div key={s} className="kw-surface kw-card border kw-border p-3.5">
            <span className={`kw-btn px-2 py-0.5 text-[10px] font-bold ${statusClass(s)}`}>{s}</span>
            <p className={`kw-head font-bold tabular-nums mt-2 ${dm(d, "text-2xl", "text-lg")}`}>{n}</p>
          </div>
        ))}
      </div>
      <p className="kw-muted text-xs">Klik baris untuk melihat detail & mengubah status.</p>
      <DataTable base={base} d={d} rows={rows} onAdd={onAdd} onNotify={onNotify} onStatus={onStatus} />
    </>
  );
}

// ── Panel: Laporan & Grafik ──────────────────────────────────────────────────

function ReportPanel({ base, d, onNotify }: { base: ShellBase; d: boolean; onNotify: (m: string) => void }) {
  const { preset, t } = base;
  const [range, setRange] = useState<3 | 6 | 12>(6);
  const series = seeded(`${preset.id}-lap-${range}`, range, 30, 55);
  const w = 600;
  const h = 180;
  const step = series.length > 1 ? w / (series.length - 1) : w;
  const points = series.map((v, i) => `${i * step},${h - (v / 100) * (h - 16) - 8}`).join(" ");
  const categories = Array.from(new Set(preset.items.map((i) => t(i.category))));
  const shares = seeded(`${preset.id}-cat`, categories.length, 20, 60);
  const total = shares.reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Periode laporan" className="inline-flex p-0.5 kw-btn border kw-border kw-surface">
          {([3, 6, 12] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={range === r}
              onClick={() => setRange(r)}
              className={`px-3 h-8 kw-btn text-xs font-semibold tabular-nums cursor-pointer ${range === r ? "kw-primary" : "kw-muted"}`}
            >
              {r} Bulan
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onNotify("Simulasi: laporan PDF siap diunduh.")}
          className="kw-outline kw-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Unduh PDF
        </button>
      </div>

      <div className="kw-surface kw-card border kw-border p-4">
        <p className="text-sm font-semibold">Tren {preset.dashboard.entity}</p>
        <svg viewBox={`0 0 ${w} ${h}`} className={`w-full mt-3 ${dm(d, "h-48", "h-32")}`} preserveAspectRatio="none" role="img" aria-label="Grafik tren">
          <polygon points={`0,${h} ${points} ${w},${h}`} fill="color-mix(in srgb, var(--pv-accent-fill) 14%, transparent)" />
          <polyline points={points} fill="none" stroke="var(--pv-accent-fill)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        <p className="kw-muted text-[11px] mt-1 tabular-nums">Periode {range} bulan terakhir · data contoh</p>
      </div>

      <div className={`grid gap-3 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
        <div className="kw-surface kw-card border kw-border p-4">
          <p className="text-sm font-semibold">Rincian per Kategori</p>
          <ul className="mt-3 space-y-2.5">
            {categories.map((c, i) => {
              const pct = Math.round((shares[i] / total) * 100);
              return (
                <li key={c}>
                  <div className="flex justify-between text-xs">
                    <span className="truncate">{c}</span>
                    <span className="font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full mt-1 overflow-hidden" style={{ background: "color-mix(in srgb, var(--pv-accent-fill) 12%, transparent)" }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--pv-accent-fill)" }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="kw-surface kw-card border kw-border p-4 grid grid-cols-2 gap-3 content-start">
          {preset.dashboard.kpis.map(([label, value]) => (
            <div key={label}>
              <p className="kw-muted text-[11px] leading-tight">{label}</p>
              <p className="kw-head font-bold tabular-nums mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ── Panel: Tim & Hak Akses ───────────────────────────────────────────────────

const PERMISSIONS: [string, boolean, boolean, boolean][] = [
  ["Lihat ringkasan & data", true, true, true],
  ["Tambah & ubah data", true, true, true],
  ["Lihat nilai omzet", true, true, false],
  ["Laporan & ekspor", true, true, false],
  ["Kelola akun tim", true, false, false],
  ["Pengaturan sistem", true, false, false],
];

function TeamPanel({ base, d, role, onNotify }: { base: ShellBase; d: boolean; role: Role; onNotify: (m: string) => void }) {
  const team = [
    { name: "Pemilik Usaha", role: "Owner" as Role },
    ...base.preset.admins.slice(0, 2).map((a) => ({ name: a, role: "Admin" as Role })),
    { name: "Staf Operasional 1", role: "Staf" as Role },
    { name: "Staf Operasional 2", role: "Staf" as Role },
  ];
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>({});
  const canManage = role === "Owner";
  return (
    <>
      <div className="kw-surface kw-card border kw-border overflow-hidden">
        <div className="p-4 flex items-center justify-between gap-2 border-b kw-border">
          <p className="text-sm font-semibold">Akun Tim ({team.length})</p>
          <button
            type="button"
            disabled={!canManage}
            onClick={() => onNotify("Simulasi: undangan dikirim ke email/WhatsApp anggota baru.")}
            className="kw-primary kw-btn h-8 px-3 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <UserPlus className="w-3.5 h-3.5" /> Undang Anggota
          </button>
        </div>
        <ul>
          {team.map((m) => {
            const isActive = activeMap[m.name] ?? true;
            return (
              <li key={m.name} className="px-4 py-3 border-b kw-border last:border-0 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="kw-soft kw-primary-text rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold shrink-0">
                    {m.name.charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold truncate">{m.name}</span>
                    <span className="block kw-muted text-[11px]">{m.role}</span>
                  </span>
                </span>
                <Toggle
                  checked={isActive}
                  disabled={!canManage || m.role === "Owner"}
                  label={`Akun ${m.name} aktif`}
                  onChange={() => setActiveMap((s) => ({ ...s, [m.name]: !isActive }))}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="kw-surface kw-card border kw-border overflow-hidden">
        <p className="text-sm font-semibold p-4 border-b kw-border">Matriks Hak Akses</p>
        <table className="w-full text-xs">
          <thead>
            <tr className="kw-muted text-left">
              <th className="font-semibold px-4 py-2">Izin</th>
              {(["Owner", "Admin", "Staf"] as Role[]).map((r) => (
                <th key={r} className={`font-semibold py-2 text-center ${dm(d, "px-4", "px-1.5")}`}>
                  {r}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map(([label, ...allowed]) => (
              <tr key={label} className="border-t kw-border">
                <td className="px-4 py-2">{label}</td>
                {allowed.map((ok, i) => (
                  <td key={i} className="py-2 text-center">
                    {ok ? <Check className="w-4 h-4 inline kw-primary-text" /> : <Minus className="w-4 h-4 inline kw-muted" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ── Panel: Pengaturan ────────────────────────────────────────────────────────

const SETTINGS = [
  ["wa", "Notifikasi WhatsApp otomatis", "Kirim pemberitahuan ke pelanggan saat status berubah"],
  ["backup", "Cadangan data harian", "Salinan data tersimpan aman setiap malam"],
  ["2fa", "Verifikasi dua langkah", "Kode tambahan saat staf login"],
  ["maint", "Mode pemeliharaan", "Tutup sementara akses selain Owner"],
] as const;

function SettingsPanel({
  base,
  d,
  role,
  waNumber,
  onNotify,
}: {
  base: ShellBase;
  d: boolean;
  role: Role;
  waNumber: string;
  onNotify: (m: string) => void;
}) {
  const [values, setValues] = useState<Record<string, boolean>>({ wa: true, backup: true, "2fa": false, maint: false });
  const readOnly = role !== "Owner";
  return (
    <>
      {readOnly && (
        <p className="kw-accent-soft kw-btn px-3 py-2 text-xs font-semibold">Peran Admin hanya dapat melihat pengaturan. Perubahan khusus Owner.</p>
      )}
      <div className="kw-surface kw-card border kw-border">
        {SETTINGS.map(([key, label, hint]) => (
          <div key={key} className="px-4 py-3.5 border-b kw-border last:border-0 flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold">{label}</span>
              <span className="block kw-muted text-[11px] leading-snug">{hint}</span>
            </span>
            <Toggle
              checked={values[key]}
              disabled={readOnly}
              label={label}
              onChange={() => {
                setValues((v) => ({ ...v, [key]: !v[key] }));
                onNotify(`Simulasi: "${label}" ${values[key] ? "dimatikan" : "diaktifkan"}.`);
              }}
            />
          </div>
        ))}
      </div>
      <div className="kw-surface kw-card border kw-border p-4 space-y-3">
        <p className="text-sm font-semibold">Profil Bisnis</p>
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {[
            ["Nama Bisnis", base.ctx.nama],
            ["Kota", base.ctx.kota],
            ["WhatsApp", waNumber],
          ].map(([label, value]) => (
            <label key={label} className="block">
              <span className="block text-[11px] kw-muted mb-1">{label}</span>
              <input defaultValue={value} readOnly={readOnly} className="kw-input kw-btn w-full h-9 px-3 text-[13px] outline-none tabular-nums" />
            </label>
          ))}
        </div>
        <button
          type="button"
          disabled={readOnly}
          onClick={() => onNotify("Simulasi: pengaturan tersimpan.")}
          className="kw-primary kw-btn h-9 px-4 text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Simpan Perubahan
        </button>
      </div>
    </>
  );
}

function Toggle({ checked, disabled, label, onChange }: { checked: boolean; disabled?: boolean; label: string; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className="relative w-10 h-6 rounded-full shrink-0 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      style={{ background: checked ? "var(--pv-accent-fill)" : "color-mix(in srgb, var(--pv-text) 18%, transparent)" }}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-[left] duration-200 ${checked ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

// ── Halaman Login Staf ───────────────────────────────────────────────────────

function LoginScreen({
  base,
  d,
  logoUrl,
  onLogin,
  onNotify,
}: {
  base: ShellBase;
  d: boolean;
  logoUrl: string | null;
  onLogin: () => void;
  onNotify: (m: string) => void;
}) {
  const email = `admin@${toDomainSlug(base.ctx.nama)}.id`;
  return (
    <div className="kw-root relative flex-1 kw-grad-soft flex items-center justify-center px-5 py-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onLogin();
        }}
        className={`kw-surface kw-card border kw-border shadow-xl kw-pop ${dm(d, "w-[400px] p-8", "w-full p-6")}`}
      >
        <div className="flex flex-col items-center text-center">
          <PreviewLogo url={logoUrl} name={base.ctx.nama} size={52} />
          <p className="kw-head font-bold text-xl mt-4">Masuk ke Dashboard</p>
          <p className="kw-muted text-[13px] mt-1">
            {base.ctx.nama} · Sistem {base.preset.dashboard.entity}
          </p>
        </div>
        <div className="space-y-3 mt-6">
          <label className="block">
            <span className="block text-xs font-semibold mb-1">Email</span>
            <input defaultValue={email} className="kw-input kw-btn w-full h-11 px-3 text-sm outline-none" />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold mb-1">Kata Sandi</span>
            <input type="password" defaultValue="demo1234" className="kw-input kw-btn w-full h-11 px-3 text-sm outline-none" />
          </label>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 kw-muted">
              <ShieldCheck className="w-3.5 h-3.5 kw-primary-text" /> Koneksi terenkripsi
            </span>
            <button type="button" onClick={() => onNotify("Simulasi: tautan atur ulang kata sandi dikirim ke email.")} className="kw-primary-text font-semibold cursor-pointer">
              Lupa kata sandi?
            </button>
          </div>
          <button type="submit" className="kw-primary kw-btn w-full h-11 text-sm font-semibold cursor-pointer">
            Masuk ke Dashboard
          </button>
        </div>
        <p className="kw-muted text-[11px] text-center mt-4">Akun demo · khusus tim internal</p>
      </form>
    </div>
  );
}
