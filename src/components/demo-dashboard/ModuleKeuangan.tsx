"use client";

import React, { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Plus, Scale, Search } from "lucide-react";
import { CONFIG, type Txn, type TxnType, formatShortDate, formatTime, rupiah } from "./data";
import { scopeLabel } from "./engine";
import { useDashboardEngine, useDemo, useScopeFilters } from "./store";
import { LockedState } from "./RoleAccess";
import { Badge, Card, FilteredBadge, ModuleHeader, PRIMARY_BTN, UnderlineTabs, useFresh } from "./ui";

type TypeFilter = "semua" | TxnType;
const PAGE = 20;

function SummaryCard({ label, value, icon, tone, sub }: { label: string; value: number; icon: React.ReactNode; tone: "emerald" | "amber" | "mint"; sub: string }) {
  const iconBg = tone === "emerald" ? "bg-[#0F4C3A]/[0.08] text-[#0F4C3A]" : tone === "amber" ? "bg-[#B45309]/[0.10] text-[#B45309]" : "bg-[#EEF5F2] text-[#0F4C3A]";
  return (
    <Card as="article" className="flex items-center gap-4 p-5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[#5F6662]">{label}</p>
        <p className="truncate font-display text-[22px] font-bold tracking-tight tabular-nums text-[#1D1D1F]" data-summary-value="">
          {rupiah(value)}
        </p>
        <p className="text-xs tabular-nums text-neutral-500">{sub}</p>
      </div>
    </Card>
  );
}

export function ModuleKeuangan() {
  const { state } = useDemo();
  const cfg = CONFIG[state.ctx];
  if (state.role === "staf") {
    return (
      <div className="space-y-5">
        <ModuleHeader title={cfg.modules.keuangan.title} desc={cfg.modules.keuangan.desc} />
        <LockedState
          title="Akses Keuangan Terbatas"
          desc="Peran Staf / Operasional tidak menampilkan data keuangan. Modul ini terbuka untuk Pimpinan / Owner (semua unit) dan Kepala Unit (unitnya sendiri)."
        />
      </div>
    );
  }
  return <KeuanganContent />;
}

function KeuanganContent() {
  const { state, dispatch } = useDemo();
  const scope = useScopeFilters();
  const view = useDashboardEngine();
  const isFresh = useFresh();
  const cfg = CONFIG[state.ctx];
  const [type, setType] = useState<TypeFilter>("semua");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const inScope = view.txns;
  let masuk = 0;
  let keluar = 0;
  let nIn = 0;
  for (const t of inScope) {
    if (t.type === "masuk") {
      masuk += t.amount;
      nIn++;
    } else keluar += t.amount;
  }
  const nOut = inScope.length - nIn;

  const q = query.trim().toLowerCase();
  const rows = inScope.filter((t) => (type === "semua" || t.type === type) && (!q || `${t.desc} ${t.category} ${t.unit}`.toLowerCase().includes(q)));
  const shown = rows.slice(0, limit);
  const open = (t: Txn) => dispatch({ type: "drillOpen", node: { kind: "txn", id: t.id, label: t.desc } });
  const onRowKey = (e: React.KeyboardEvent, t: Txn) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(t);
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title={cfg.modules.keuangan.title}
        desc={cfg.modules.keuangan.desc}
        right={<p className="text-xs text-neutral-500 md:text-right">Cakupan: {scopeLabel(state.period, scope)}</p>}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard label={state.ctx === "usaha" ? "Total Omzet" : "Total Pemasukan"} value={masuk} tone="emerald" icon={<ArrowDownLeft className="h-5 w-5" />} sub={`${nIn} transaksi masuk`} />
        <SummaryCard label="Total Pengeluaran" value={keluar} tone="amber" icon={<ArrowUpRight className="h-5 w-5" />} sub={`${nOut} transaksi keluar`} />
        <SummaryCard label="Saldo Bersih" value={masuk - keluar} tone="mint" icon={<Scale className="h-5 w-5" />} sub="Dihitung otomatis mengikuti filter aktif" />
      </div>

      <Card className="min-w-0">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <UnderlineTabs<TypeFilter>
              ariaLabel="Filter jenis transaksi"
              value={type}
              onChange={(v) => {
                setType(v);
                setLimit(PAGE);
              }}
              options={[
                { value: "semua", label: "Semua", count: inScope.length },
                { value: "masuk", label: "Masuk", count: nIn },
                { value: "keluar", label: "Keluar", count: nOut },
              ]}
              className="border-b-0"
            />
            <span className="pb-2.5">
              <FilteredBadge />
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block sm:w-72">
              <span className="sr-only">Cari transaksi</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(PAGE);
                }}
                placeholder="Cari keterangan, unsur, atau unit"
                className="h-10 w-full rounded-xl border border-[rgba(15,76,58,0.14)] bg-white pl-9 pr-3 text-[13px] text-[#1D1D1F] placeholder:text-neutral-400 outline-none transition-shadow focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15"
              />
            </label>
            <button type="button" onClick={() => dispatch({ type: "input", open: true })} className={`${PRIMARY_BTN} h-10 px-4 text-[13px]`}>
              <Plus className="h-4 w-4" />
              Catat Transaksi
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-neutral-500">
            Tidak ada transaksi yang cocok{q ? ` dengan “${query.trim()}”` : ""} pada cakupan ini.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[13px]" data-txn-table="">
                <thead>
                  <tr className="text-xs text-neutral-500">
                    <th className="px-5 py-3 font-medium">Tanggal</th>
                    <th className="px-3 py-3 font-medium">Keterangan</th>
                    <th className="px-3 py-3 font-medium">Unsur</th>
                    <th className="px-3 py-3 font-medium">Jenis</th>
                    <th className="px-3 py-3 text-right font-medium">Nominal</th>
                    <th className="w-8 pr-4" aria-hidden="true" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {shown.map((t) => (
                    <tr
                      key={t.id}
                      data-txn-row={t.id}
                      tabIndex={0}
                      onClick={() => open(t)}
                      onKeyDown={(e) => onRowKey(e, t)}
                      aria-label={`Rincian ${t.desc}`}
                      className={`group cursor-pointer transition-colors hover:bg-[#F8FAF9] focus-visible:bg-[#EEF5F2] focus-visible:outline-none ${isFresh(t.id) ? "dd-flash" : ""}`}
                    >
                      <td className="whitespace-nowrap px-5 py-3 tabular-nums text-neutral-500">
                        {formatShortDate(t.at)} · {formatTime(t.at)}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-[#1D1D1F]">{t.desc}</p>
                        <p className="text-xs text-neutral-500">{t.unit}</p>
                      </td>
                      <td className="px-3 py-3 text-neutral-600">{t.category}</td>
                      <td className="px-3 py-3">
                        <Badge tone={t.type === "masuk" ? "emerald" : "amber"}>{t.type === "masuk" ? "Masuk" : "Keluar"}</Badge>
                      </td>
                      <td className={`whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums ${t.type === "masuk" ? "text-[#0F4C3A]" : "text-[#92400E]"}`}>
                        {t.type === "masuk" ? "+" : "−"}
                        {rupiah(t.amount)}
                      </td>
                      <td className="pr-4 text-neutral-300 transition-colors group-hover:text-[#0F4C3A]">
                        <ChevronRight className="h-4 w-4" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-neutral-100 md:hidden">
              {shown.map((t) => (
                <li key={t.id} data-txn-row={t.id} className={isFresh(t.id) ? "dd-flash" : ""}>
                  <button type="button" onClick={() => open(t)} className="flex w-full items-start gap-3 px-4 py-3 text-left cursor-pointer">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium leading-snug text-[#1D1D1F]">{t.desc}</p>
                      <p className="mt-0.5 text-xs tabular-nums text-neutral-500">
                        {formatShortDate(t.at)} · {formatTime(t.at)} · {t.unit}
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

            <div className="flex flex-col items-center gap-2 border-t border-neutral-100 px-5 py-3 text-xs text-neutral-500 sm:flex-row sm:justify-between">
              <span className="tabular-nums">
                Menampilkan {shown.length} dari {rows.length} transaksi
              </span>
              {rows.length > shown.length && (
                <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="rounded-lg px-3 py-1.5 font-semibold text-[#0F4C3A] transition-colors hover:bg-[#EEF5F2] cursor-pointer">
                  Tampilkan lebih banyak
                </button>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
