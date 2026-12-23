"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { CONFIG, type Ctx, type TxnType, categoriesOf, formatNumber, rlsUnitOf } from "./data";
import { useDemo, useDemoActions } from "./store";
import { GHOST_BTN, ICON_BTN, PRIMARY_BTN, Segmented } from "./ui";

const FIELD =
  "h-10 w-full rounded-xl border border-[rgba(15,76,58,0.14)] bg-white px-3 text-[13.5px] text-[#1D1D1F] outline-none transition-shadow focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15";

function InputForm({ ctx, onClose }: { ctx: Ctx; onClose: () => void }) {
  const { addTxn } = useDemoActions();
  const { state } = useDemo();
  const cfg = CONFIG[ctx];
  const uid = useId();
  const [type, setType] = useState<TxnType>("masuk");
  const [category, setCategory] = useState(categoriesOf(ctx, "masuk")[0]);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const rls = rlsUnitOf(ctx, state.role);
  const [unit, setUnit] = useState(rls ?? state.filters.division ?? cfg.divisions[0]);
  const [error, setError] = useState<string | null>(null);
  const descRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    descRef.current?.focus();
  }, []);

  const value = Number(amount.replace(/\D/g, ""));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim()) {
      setError("Isi keterangan transaksi terlebih dahulu.");
      descRef.current?.focus();
      return;
    }
    if (!value || value < 1000) {
      setError("Nominal minimal Rp1.000.");
      return;
    }
    if (value > 1_000_000_000) {
      setError("Nominal maksimal Rp1.000.000.000 untuk simulasi ini.");
      return;
    }
    addTxn({ type, category, desc: desc.trim(), unit, amount: value });
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-5 pt-4 sm:px-6">
      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-neutral-600">Jenis</span>
        <Segmented<TxnType>
          ariaLabel="Jenis transaksi"
          value={type}
          onChange={(t) => {
            setType(t);
            setCategory(categoriesOf(ctx, t)[0]);
          }}
          className="w-full"
          options={[
            { value: "masuk", label: ctx === "usaha" ? "Masuk (Omzet)" : "Masuk" },
            { value: "keluar", label: "Keluar" },
          ]}
        />
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-neutral-600">Keterangan</span>
        <input
          ref={descRef}
          value={desc}
          onChange={(e) => {
            setDesc(e.target.value);
            setError(null);
          }}
          maxLength={80}
          placeholder={ctx === "usaha" ? "Contoh: Pesanan grosir Toko Makmur" : "Contoh: Donasi program beasiswa"}
          className={FIELD}
          aria-describedby={error ? `${uid}-err` : undefined}
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-neutral-600">Kategori</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={FIELD}>
            {categoriesOf(ctx, type).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-neutral-600">{cfg.divisionLabel}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} className={`${FIELD} disabled:bg-[#F8FAF9] disabled:text-neutral-500`} disabled={Boolean(rls)} title={rls ? "Dikunci Row-Level Security" : undefined}>
            {(rls ? [rls] : cfg.divisions).map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-neutral-600">Nominal</span>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13.5px] font-semibold text-neutral-500">Rp</span>
          <input
            inputMode="numeric"
            value={amount}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
              setAmount(digits ? formatNumber(Number(digits)) : "");
              setError(null);
            }}
            placeholder="0"
            className={`${FIELD} pl-10 font-semibold tabular-nums`}
            aria-describedby={error ? `${uid}-err` : undefined}
          />
        </div>
      </label>

      <p id={`${uid}-err`} role="alert" className={`min-h-[18px] text-xs font-medium text-[#B45309] ${error ? "" : "invisible"}`}>
        {error ?? "-"}
      </p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={`${GHOST_BTN} h-10 px-4 text-[13px]`}>
          Batal
        </button>
        <button type="submit" className={`${PRIMARY_BTN} h-10 px-5 text-[13px]`}>
          Simpan Data
        </button>
      </div>
    </form>
  );
}

const REPORT_KINDS = ["Laporan harian", "Absensi", "Kendala lapangan"] as const;
type ReportKind = (typeof REPORT_KINDS)[number];

/** Staf / Operasional: input laporan non-keuangan saja. */
function ReportForm({ ctx, onClose }: { ctx: Ctx; onClose: () => void }) {
  const { submitReport } = useDemoActions();
  const [kind, setKind] = useState<ReportKind>("Laporan harian");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);
  const uid = useId();
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 5) {
      setError("Tulis isi laporan minimal 5 karakter.");
      ref.current?.focus();
      return;
    }
    submitReport(text.trim(), kind);
    onClose();
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-5 pt-4 sm:px-6">
      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-neutral-600">Jenis laporan</span>
        <Segmented<ReportKind> ariaLabel="Jenis laporan" value={kind} onChange={setKind} className="w-full" options={REPORT_KINDS.map((k) => ({ value: k, label: k }))} />
      </div>
      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-neutral-600">Isi laporan</span>
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          rows={3}
          maxLength={160}
          placeholder={ctx === "usaha" ? "Contoh: 12 pesanan grosir sudah dikemas dan siap kirim" : "Contoh: Rekap kehadiran siswa kelas 4 sudah diinput"}
          className="w-full resize-none rounded-xl border border-[rgba(15,76,58,0.14)] bg-white px-3 py-2.5 text-[13.5px] text-[#1D1D1F] outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15"
          aria-describedby={error ? `${uid}-err` : undefined}
        />
      </label>
      <p className="text-xs text-neutral-500">Unit: {CONFIG[ctx].rlsUnit} · tanpa data keuangan</p>
      <p id={`${uid}-err`} role="alert" className={`min-h-[18px] text-xs font-medium text-[#B45309] ${error ? "" : "invisible"}`}>
        {error ?? "-"}
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={`${GHOST_BTN} h-10 px-4 text-[13px]`}>
          Batal
        </button>
        <button type="submit" className={`${PRIMARY_BTN} h-10 px-5 text-[13px]`}>
          Kirim Laporan
        </button>
      </div>
    </form>
  );
}

export function InputDataModal() {
  const { state, dispatch } = useDemo();
  const open = state.inputOpen;
  const titleId = useId();
  const close = () => dispatch({ type: "input", open: false });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch({ type: "input", open: false });
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, dispatch]);

  if (!open) return null;
  const cfg = CONFIG[state.ctx];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4 print:hidden">
      <div className="dd-fade absolute inset-0 bg-black/30" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="dd-pop relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-[480px] sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 pb-4 pt-5 sm:px-6">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold tracking-tight text-[#1D1D1F]">
              {state.role === "staf" ? "Input Laporan Harian" : "Input Data Baru"}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              {cfg.switchLabel} · langsung tersinkron ke seluruh modul
            </p>
          </div>
          <button type="button" onClick={close} className={ICON_BTN} aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
        {state.role === "staf" ? (
          <ReportForm key={state.ctx} ctx={state.ctx} onClose={close} />
        ) : (
          <InputForm key={`${state.ctx}-${state.role}`} ctx={state.ctx} onClose={close} />
        )}
      </div>
    </div>
  );
}
