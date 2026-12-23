"use client";

import React from "react";
import { Download, Printer } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  CONFIG,
  PERIOD_LABEL,
  PROGRAM_STATUS_LABEL,
  type ProgramStatus,
  type Txn,
  formatLongDate,
  formatShortDate,
  formatTime,
  percent,
  rupiah,
  unitNeedsAttention,
} from "./data";
import { buildCsv, csvFileName, scopeLabel } from "./engine";
import { useDashboardEngine, useDemo, useNow, useRlsUnit, useScopeFilters } from "./store";
import { LockedState } from "./RoleAccess";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { GHOST_BTN, ModuleHeader, PRIMARY_BTN } from "./ui";

function Section({ no, title, children }: { no: number; title: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid">
      <h3 className="flex items-baseline gap-2 font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">
        <span className="text-xs font-semibold tabular-nums text-[#0F4C3A]">{String(no).padStart(2, "0")}</span>
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function CompositionTable({ rows, total }: { rows: [string, number][]; total: number }) {
  if (!rows.length) return <p className="text-[13px] text-neutral-600">Tidak ada data pada cakupan ini.</p>;
  return (
    <table className="w-full text-[13px]">
      <tbody className="divide-y divide-neutral-100">
        {rows.map(([name, value]) => (
          <tr key={name}>
            <td className="py-2 text-neutral-600">{name}</td>
            <td className="py-2 text-right tabular-nums text-neutral-500">{percent(total ? value / total : 0)}</td>
            <td className="w-40 py-2 text-right font-semibold tabular-nums text-[#1D1D1F]">{rupiah(value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ModuleLaporan() {
  const { state } = useDemo();
  if (state.role === "staf") {
    const cfg = CONFIG[state.ctx];
    return (
      <div className="space-y-5">
        <ModuleHeader title={cfg.modules.laporan.title} desc={cfg.modules.laporan.desc} />
        <LockedState
          title="Akses Laporan Terbatas"
          desc="Ekspor laporan PDF/CSV memuat data keuangan, sehingga hanya tersedia untuk Pimpinan / Owner dan Kepala Unit sesuai cakupannya."
        />
      </div>
    );
  }
  return <LaporanContent />;
}

function LaporanContent() {
  const { state } = useDemo();
  const rls = useRlsUnit();
  const scopeF = useScopeFilters();
  const { showToast } = useToast();
  const now = useNow();
  const { ctx } = state;
  const cfg = CONFIG[ctx];
  const view = useDashboardEngine();
  const { win, metrics: m } = view;
  const f = state.filters;
  const net = m.net.value;
  const byCat = (type: Txn["type"]) => {
    const rec = new Map<string, number>();
    for (const t of view.txns) if (t.type === type) rec.set(t.category, (rec.get(t.category) ?? 0) + t.amount);
    return [...rec.entries()].sort((a, b) => b[1] - a[1]);
  };
  const countIn = view.txns.filter((t) => t.type === "masuk").length;
  const countOut = view.txns.length - countIn;
  const statuses: ProgramStatus[] = ["menunggu", "berjalan", "selesai"];
  const watchUnits = view.units.filter((u) => unitNeedsAttention(ctx, u));
  const latest = view.txns.slice(0, 10);
  const scope = scopeLabel(state.period, scopeF);
  const periodPhrase = state.period === "hari" ? "Hari ini" : state.period === "minggu" ? "Dalam 7 hari terakhir" : "Dalam 30 hari terakhir";

  const downloadCsv = () => {
    const stamp = Date.now();
    const blob = new Blob([buildCsv(ctx, view, scopeF, state.period, stamp, rls)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = csvFileName(ctx, stamp);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("File CSV berhasil diunduh");
  };

  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <ModuleHeader
          title={cfg.modules.laporan.title}
          desc={cfg.modules.laporan.desc}
          right={
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={downloadCsv} className={`${GHOST_BTN} h-10 px-4 text-[13px]`} data-download-csv="">
                <Download className="h-4 w-4" />
                Unduh CSV (Excel)
              </button>
              <button type="button" onClick={() => window.print()} className={`${PRIMARY_BTN} h-10 px-4 text-[13px]`}>
                <Printer className="h-4 w-4" />
                Cetak / Simpan PDF
              </button>
            </div>
          }
        />
      </div>

      <article
        data-report-doc=""
        className="dd-print-doc mx-auto max-w-[860px] rounded-2xl border border-[rgba(15,76,58,0.08)] bg-white px-5 py-7 shadow-[0_1px_2px_rgba(15,76,58,0.04),0_16px_40px_-20px_rgba(15,76,58,0.18)] sm:px-10 sm:py-10"
      >
        <header className="flex flex-col gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo variant="icon" size={40} roundedClass="rounded-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F4C3A]">Laporan Ringkas · {PERIOD_LABEL[state.period]}</p>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#1D1D1F]">{cfg.orgName}</h2>
            </div>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs sm:text-right">
            <dt className="text-neutral-500">Periode</dt>
            <dd className="font-medium tabular-nums text-[#1D1D1F]">{win.rangeLabel}</dd>
            <dt className="text-neutral-500">Cakupan</dt>
            <dd className="font-medium text-[#1D1D1F]" data-report-scope="">
              {scope}
            </dd>
            {rls && (
              <>
                <dt className="text-neutral-500">Terkunci RLS</dt>
                <dd className="font-medium text-[#92400E]" data-report-rls="">
                  {rls}
                </dd>
              </>
            )}
            {f.cross && (
              <>
                <dt className="text-neutral-500">Tersaring</dt>
                <dd className="font-medium text-[#0F4C3A]" data-report-cross="">
                  {f.cross.label}
                </dd>
              </>
            )}
            <dt className="text-neutral-500">Dibuat</dt>
            <dd className="font-medium tabular-nums text-[#1D1D1F]">
              {formatLongDate(now)}, {formatTime(now)} WIB
            </dd>
          </dl>
        </header>

        <div className="mt-7 space-y-8">
          <Section no={1} title="Ringkasan Keuangan">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: cfg.kpi.masuk, value: m.masuk.value },
                { label: cfg.kpi.keluar, value: m.keluar.value },
                { label: cfg.kpi.net, value: net },
              ].map((k) => (
                <div key={k.label} className="rounded-xl bg-[#F8FAF9] px-4 py-3">
                  <p className="text-xs text-neutral-500">{k.label}</p>
                  <p className="font-display text-lg font-bold tabular-nums text-[#1D1D1F]" data-report-value="">
                    {rupiah(k.value)}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-neutral-600">
              {periodPhrase} tercatat <span className="font-semibold tabular-nums">{countIn}</span> transaksi masuk dan{" "}
              <span className="font-semibold tabular-nums">{countOut}</span> transaksi keluar, dengan margin{" "}
              <span className="font-semibold tabular-nums">{percent(m.masuk.value ? net / m.masuk.value : 0)}</span>.{" "}
              {m.masuk.ratio !== null && (
                <>
                  Capaian {cfg.measureLabel.masuk.toLowerCase()} terhadap target{" "}
                  <span className="font-semibold tabular-nums">{percent(m.masuk.ratio)}</span>.
                </>
              )}
            </p>
          </Section>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Section no={2} title={ctx === "usaha" ? "Komposisi Omzet" : "Komposisi Pemasukan"}>
              <CompositionTable rows={byCat("masuk")} total={m.masuk.value} />
            </Section>
            <Section no={3} title="Komposisi Pengeluaran">
              <CompositionTable rows={byCat("keluar")} total={m.keluar.value} />
            </Section>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Section no={4} title={`Status ${cfg.program.noun}`}>
              <table className="w-full text-[13px]">
                <tbody className="divide-y divide-neutral-100">
                  {statuses.map((s) => {
                    const list = view.programs.filter((p) => p.status === s);
                    return (
                      <tr key={s}>
                        <td className="py-2 text-neutral-600">{PROGRAM_STATUS_LABEL[s]}</td>
                        <td className="py-2 text-right tabular-nums text-neutral-500">{list.length}</td>
                        <td className="w-40 py-2 text-right font-semibold tabular-nums text-[#1D1D1F]">
                          {rupiah(list.reduce((t, p) => t + p.amount, 0))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Section>
            <Section no={5} title={ctx === "usaha" ? "Stok Perlu Dipantau" : "Unit Perlu Dipantau"}>
              {watchUnits.length === 0 ? (
                <p className="text-[13px] text-neutral-600">Seluruh {ctx === "usaha" ? "stok" : "unit"} berstatus Aman.</p>
              ) : (
                <ul className="divide-y divide-neutral-100 text-[13px]">
                  {watchUnits.map((u) => (
                    <li key={u.id} className="flex justify-between gap-3 py-2">
                      <span className="text-neutral-600">{u.name}</span>
                      <span className="font-semibold tabular-nums text-[#92400E]">
                        {ctx === "usaha" ? `${u.value} / min ${u.min}` : !u.reported ? "Belum lapor" : `${u.value}%`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          <Section no={6} title="10 Transaksi Terakhir">
            {latest.length === 0 && <p className="text-[13px] text-neutral-600">Belum ada transaksi pada cakupan ini.</p>}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-500">
                    <th className="py-2 pr-3 font-medium">Tanggal</th>
                    <th className="py-2 pr-3 font-medium">Keterangan</th>
                    <th className="py-2 pr-3 font-medium">Unsur</th>
                    <th className="py-2 text-right font-medium">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {latest.map((t) => (
                    <tr key={t.id}>
                      <td className="whitespace-nowrap py-2 pr-3 tabular-nums text-neutral-500">
                        {formatShortDate(t.at)} {formatTime(t.at)}
                      </td>
                      <td className="py-2 pr-3 text-[#1D1D1F]">{t.desc}</td>
                      <td className="py-2 pr-3 text-neutral-600">{t.category}</td>
                      <td
                        className={`whitespace-nowrap py-2 text-right font-semibold tabular-nums ${
                          t.type === "masuk" ? "text-[#0F4C3A]" : "text-[#92400E]"
                        }`}
                      >
                        {t.type === "masuk" ? "+" : "−"}
                        {rupiah(t.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </div>

        <footer className="mt-10 border-t border-neutral-200 pt-4 text-[11px] leading-relaxed text-neutral-500">
          Dokumen ini dihasilkan otomatis dari data contoh simulasi Demo Dashboard KaryaKita. Dashboard sungguhan dapat
          disesuaikan penuh dengan unsur, format laporan, dan alur persetujuan organisasi Anda.
        </footer>
      </article>
    </div>
  );
}
