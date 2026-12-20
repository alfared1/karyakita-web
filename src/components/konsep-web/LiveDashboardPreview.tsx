"use client";

import React, { useState } from "react";
import {
  ChartColumn,
  Eye,
  EyeOff,
  FileText,
  LayoutDashboard,
  Search,
  Table2,
  TrendingUp,
  UserCog,
} from "lucide-react";
import { fillText, getPreset } from "@/data/webConceptPresets";
import type { WebConceptState } from "@/lib/web-concept/recommendation";
import { previewContext } from "./LiveWebsitePreview";
import { dm } from "./shared";

type DashTab = "ringkasan" | "data" | "konten" | "akun";
type RowStatus = "Baru" | "Diproses" | "Selesai";

interface LiveDashboardPreviewProps {
  state: WebConceptState;
  desktop: boolean;
  onNotify: (message: string) => void;
}

const CUSTOMERS = [
  "Andi Pratama",
  "Siti Rahmawati",
  "Budi Santoso",
  "Dewi Lestari",
  "Rizky Maulana",
  "Nur Aisyah",
  "Fajar Hidayat",
  "Maya Sari",
];
const STATUSES: RowStatus[] = ["Baru", "Diproses", "Selesai", "Selesai", "Diproses", "Baru", "Selesai", "Diproses"];

/** Angka semu yang stabil per bidang agar grafik tidak berubah tiap render. */
function seededSeries(seed: string, length: number): number[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return Array.from({ length }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    const base = 40 + ((h >>> 8) % 45);
    return Math.min(100, base + Math.round(i * (35 / length)));
  });
}

export function LiveDashboardPreview({ state, desktop: d, onNotify }: LiveDashboardPreviewProps) {
  const preset = getPreset(state.presetId);
  const ctx = previewContext(state);
  const t = (text: string) => fillText(text, ctx);
  const appMode =
    state.archetypeId === "webapp" || state.archetypeId === "enterprise" || state.addons.includes("login");
  const hasCms = state.addons.includes("cms") || !appMode;

  const tabs: { id: DashTab; label: string; icon: typeof LayoutDashboard }[] = [
    ...(appMode
      ? ([
          { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
          { id: "data", label: `Data ${preset.dashboard.entity}`, icon: Table2 },
        ] as const)
      : []),
    ...(hasCms ? ([{ id: "konten", label: "Konten Website", icon: FileText }] as const) : []),
    { id: "akun", label: "Akun Tim", icon: UserCog },
  ];

  const [tab, setTab] = useState<DashTab>(appMode ? "ringkasan" : "konten");
  const activeTab = tabs.some((x) => x.id === tab) ? tab : tabs[0].id;
  const [period, setPeriod] = useState<7 | 30>(7);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RowStatus | "Semua">("Semua");
  const [published, setPublished] = useState<Record<string, boolean>>({});
  const [activeUsers, setActiveUsers] = useState<Record<string, boolean>>({});

  const rows = CUSTOMERS.map((customer, i) => {
    const it = preset.items[i % preset.items.length];
    return {
      code: `#${preset.id.slice(0, 3).toUpperCase()}-${1048 - i}`,
      customer,
      item: t(it.name),
      amount: it.price,
      status: STATUSES[i],
      date: `${18 - i} Des`,
    };
  });
  const filteredRows = rows.filter(
    (r) =>
      (status === "Semua" || r.status === status) &&
      (!query.trim() || `${r.customer} ${r.item} ${r.code}`.toLowerCase().includes(query.trim().toLowerCase()))
  );

  const series = seededSeries(`${preset.id}-${period}`, period === 7 ? 7 : 15);
  const contentRows = [
    { key: "beranda", title: "Halaman Beranda", type: "Halaman" },
    ...preset.items.slice(0, 3).map((it) => ({ key: it.name, title: t(it.name), type: t(it.category) })),
    { key: "artikel", title: `Kabar Terbaru ${ctx.nama}`, type: "Artikel" },
  ];
  const team = [
    { name: "Pemilik", role: "Super Admin" },
    ...preset.admins.slice(0, 2).map((a) => ({ name: a, role: "Admin" })),
  ];

  const statusClass = (s: RowStatus) =>
    s === "Selesai" ? "kw-soft kw-primary-text" : s === "Baru" ? "kw-accent-soft" : "kw-surface kw-muted border kw-border";

  const title = appMode ? "Dashboard Operasional" : "Panel Admin Konten";

  return (
    <div className={`kw-root flex-1 ${dm(d, "flex", "")}`}>
      {/* Sidebar (desktop) / tab atas (mobile) */}
      {d ? (
        <aside className="kw-surface border-r kw-border w-56 shrink-0 p-4 space-y-1">
          <p className="kw-head font-bold text-sm truncate px-2 pb-3">{ctx.nama}</p>
          {tabs.map(({ id, label, icon: TabIcon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3 h-10 kw-btn text-[13px] font-medium text-left cursor-pointer ${
                activeTab === id ? "kw-primary" : "kw-muted"
              }`}
            >
              <TabIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </aside>
      ) : (
        <div className="kw-surface border-b kw-border px-3 pt-3">
          <p className="kw-head font-bold text-sm truncate px-1">{ctx.nama}</p>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-2.5">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`shrink-0 px-3 h-8 kw-btn text-xs font-semibold cursor-pointer ${
                  activeTab === id ? "kw-primary" : "kw-bg kw-muted border kw-border"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className={`flex-1 min-w-0 ${dm(d, "p-8", "p-4")}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="kw-muted text-xs">{title}</p>
            <h2 className={`kw-head font-bold truncate ${dm(d, "text-2xl", "text-lg")}`}>
              {tabs.find((x) => x.id === activeTab)?.label}
            </h2>
          </div>
          <span className="kw-accent-soft kw-btn px-2.5 py-1 text-[10px] font-bold shrink-0">Contoh Data</span>
        </div>

        {activeTab === "ringkasan" && (
          <div className="mt-5 space-y-4">
            <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
              {preset.dashboard.kpis.map(([label, value, trend]) => (
                <div key={label} className="kw-surface kw-card border kw-border p-4">
                  <p className="kw-muted text-[11px] leading-tight">{label}</p>
                  <p className={`kw-head font-bold tabular-nums mt-1 ${dm(d, "text-2xl", "text-lg")}`}>{value}</p>
                  <p className="kw-primary-text text-[11px] font-semibold mt-1 flex items-center gap-1 tabular-nums">
                    <TrendingUp className="w-3 h-3" /> {trend}
                  </p>
                </div>
              ))}
            </div>

            <div className="kw-surface kw-card border kw-border p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <ChartColumn className="w-4 h-4 kw-primary-text" /> Tren {preset.dashboard.entity}
                </p>
                <div className="flex gap-1">
                  {([7, 30] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`px-2.5 h-7 kw-btn text-[11px] font-semibold cursor-pointer ${
                        period === p ? "kw-primary" : "kw-bg kw-muted border kw-border"
                      }`}
                    >
                      {p} hari
                    </button>
                  ))}
                </div>
              </div>
              <div className={`flex items-end gap-1.5 mt-4 ${dm(d, "h-40", "h-28")}`}>
                {series.map((v, i) => (
                  <div
                    key={i}
                    className="flex-1 kw-primary rounded-t-[4px] transition-all duration-300"
                    style={{ height: `${v}%`, opacity: 0.55 + (i / series.length) * 0.45 }}
                    title={`${v}`}
                  />
                ))}
              </div>
            </div>

            {renderTable(4)}
          </div>
        )}

        {activeTab === "data" && <div className="mt-5">{renderTable()}</div>}

        {activeTab === "konten" && (
          <div className="mt-5 space-y-2">
            {contentRows.map((row) => {
              const isOn = published[row.key] ?? true;
              return (
                <div key={row.key} className="kw-surface kw-card border kw-border flex items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{row.title}</p>
                    <p className="kw-muted text-xs">{row.type}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNotify(`Di panel asli, ${row.title} bisa diedit langsung oleh tim Anda.`)}
                      className="kw-outline kw-btn px-3 h-8 text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPublished((p) => ({ ...p, [row.key]: !isOn }))}
                      className={`kw-btn px-3 h-8 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        isOn ? "kw-primary" : "kw-bg kw-muted border kw-border"
                      }`}
                    >
                      {isOn ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {isOn ? "Tayang" : "Draf"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "akun" && (
          <div className="mt-5 space-y-2">
            {team.map((member) => {
              const isActive = activeUsers[member.name] ?? true;
              return (
                <div key={member.name} className="kw-surface kw-card border kw-border flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="kw-soft kw-primary-text w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                      {member.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{member.name}</p>
                      <p className="kw-muted text-xs">{member.role}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={member.role === "Super Admin"}
                    onClick={() => setActiveUsers((u) => ({ ...u, [member.name]: !isActive }))}
                    className={`kw-btn px-3 h-8 text-xs font-semibold shrink-0 cursor-pointer disabled:cursor-default ${
                      isActive ? "kw-soft kw-primary-text" : "kw-bg kw-muted border kw-border"
                    }`}
                  >
                    {isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );

  function renderTable(limit?: number) {
    const shown = limit ? filteredRows.slice(0, limit) : filteredRows;
    return (
      <div className="kw-surface kw-card border kw-border overflow-hidden">
        <div className={`flex gap-2 p-3 border-b kw-border ${dm(d, "items-center justify-between", "flex-col")}`}>
          <label className={`kw-input kw-btn flex items-center gap-2 px-3 h-9 ${dm(d, "w-64", "w-full")}`}>
            <Search className="w-4 h-4 kw-muted shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari ${preset.dashboard.entity.toLowerCase()}…`}
              aria-label="Cari data dashboard prototype"
              className="bg-transparent outline-none text-xs w-full min-w-0"
            />
          </label>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {(["Semua", "Baru", "Diproses", "Selesai"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`shrink-0 px-2.5 h-7 kw-btn text-[11px] font-semibold cursor-pointer ${
                  status === s ? "kw-primary" : "kw-bg kw-muted border kw-border"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        {d ? (
          <table className="w-full text-left text-xs">
            <thead className="kw-muted">
              <tr>
                {["Kode", "Nama", "Item", "Nilai", "Status", "Tanggal"].map((h) => (
                  <th key={h} className="font-semibold px-4 py-2.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.code} className="border-t kw-border">
                  <td className="px-4 py-2.5 tabular-nums font-semibold">{r.code}</td>
                  <td className="px-4 py-2.5">{r.customer}</td>
                  <td className="px-4 py-2.5 max-w-[220px] truncate">{r.item}</td>
                  <td className="px-4 py-2.5 tabular-nums">{r.amount}</td>
                  <td className="px-4 py-2.5">
                    <span className={`kw-btn px-2 py-0.5 text-[10px] font-semibold ${statusClass(r.status)}`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-2.5 kw-muted tabular-nums">{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ul>
            {shown.map((r) => (
              <li key={r.code} className="border-t kw-border px-3 py-2.5 first:border-t-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tabular-nums">{r.code}</span>
                  <span className={`kw-btn px-2 py-0.5 text-[10px] font-semibold ${statusClass(r.status)}`}>{r.status}</span>
                </div>
                <p className="text-xs mt-1">{r.customer}</p>
                <p className="kw-muted text-[11px] truncate">
                  {r.item} · <span className="tabular-nums">{r.amount}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
        {shown.length === 0 && <p className="kw-muted text-xs text-center py-6">Tidak ada data yang cocok.</p>}
      </div>
    );
  }
}
