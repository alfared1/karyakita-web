"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Clock3, Crown, Info, Lock, LogIn, LogOut, Send, ShieldCheck, UserCog, Users, X } from "lucide-react";
import { CONFIG, ROLE_LABEL, ROLE_ORDER, ROLE_SHORT, type Role, formatTime, percent } from "./data";
import { ATTENDANCE_TARGET, type AttendanceView } from "./engine";
import { useDemo, useDemoActions } from "./store";
import { Card, GHOST_BTN, ICON_BTN, PRIMARY_BTN } from "./ui";

/* ------------------------------------------------------------------ */
/* Pemilih peran                                                        */
/* ------------------------------------------------------------------ */

function RoleIcon({ role, className = "h-3.5 w-3.5" }: { role: Role; className?: string }) {
  if (role === "pimpinan") return <Crown className={className} />;
  if (role === "kepala") return <ShieldCheck className={className} />;
  return <UserCog className={className} />;
}

export function RoleMenu({ className = "" }: { className?: string }) {
  const { state, dispatch } = useDemo();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const cfg = CONFIG[state.ctx];
  const desc: Record<Role, string> = {
    pimpinan: "Akses penuh · semua unit",
    kepala: `Terkunci 1 unit · ${cfg.rlsUnit}`,
    staf: "Absensi & laporan harian",
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const choose = (role: Role) => {
    dispatch({ type: "role", role });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        aria-label="Simulasi hak akses"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-role-menu={state.role}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C3A]/[0.06] px-3 text-[12.5px] font-semibold text-[#0F4C3A] transition-colors hover:bg-[#0F4C3A]/[0.1] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
      >
        <RoleIcon role={state.role} />
        <span className="sm:hidden">{ROLE_SHORT[state.role]}</span>
        <span className="hidden sm:inline">{ROLE_LABEL[state.role]}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Pilih peran simulasi"
          className="dd-pop absolute right-0 z-40 mt-1.5 w-[268px] rounded-2xl border border-[rgba(15,76,58,0.1)] bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(15,76,58,0.28)] max-md:left-0 max-md:right-auto"
        >
          {ROLE_ORDER.map((role) => {
            const active = role === state.role;
            return (
              <li key={role}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-role-option={role}
                  onClick={() => choose(role)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${active ? "bg-[#EEF5F2]" : "hover:bg-[#F8FAF9]"}`}
                >
                  <span className={`mt-0.5 ${active ? "text-[#0F4C3A]" : "text-neutral-400"}`}>
                    <RoleIcon role={role} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] font-semibold ${active ? "text-[#0F4C3A]" : "text-[#1D1D1F]"}`}>{ROLE_LABEL[role]}</span>
                    <span className="block text-xs text-neutral-500">{desc[role]}</span>
                  </span>
                  {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C3A]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function AccessInfoButton({ compact = false }: { compact?: boolean }) {
  const { dispatch } = useDemo();
  return (
    <button
      type="button"
      onClick={() => dispatch({ type: "access", open: true })}
      aria-label="Info Hak Akses"
      title="Info Hak Akses"
      data-access-info=""
      className={
        compact
          ? ICON_BTN
          : "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-[12.5px] font-semibold text-neutral-600 transition-colors hover:bg-[#0F4C3A]/[0.06] hover:text-[#0F4C3A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
      }
    >
      <Info className="h-4 w-4" />
      {!compact && <span className="hidden 2xl:inline">Info Hak Akses</span>}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Modal Matriks Hak Akses                                              */
/* ------------------------------------------------------------------ */

type Cell = { ok: boolean | "partial"; text: string };

export function AccessMatrixModal() {
  const { state, dispatch } = useDemo();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = state.accessOpen;
  const cfg = CONFIG[state.ctx];
  const close = () => dispatch({ type: "access", open: false });

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dispatch({ type: "access", open: false });
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prev;
    };
  }, [open, dispatch]);

  if (!open) return null;
  const finance = state.ctx === "usaha" ? "Lihat Omzet & Keuangan" : "Lihat Keuangan";
  const rows: { label: string; cells: Record<Role, Cell> }[] = [
    {
      label: "Cakupan Data (RLS)",
      cells: {
        pimpinan: { ok: true, text: "Semua unit" },
        kepala: { ok: "partial", text: `Hanya ${cfg.rlsUnit}` },
        staf: { ok: "partial", text: `Hanya ${cfg.rlsUnit}` },
      },
    },
    {
      label: "Check-In Absensi & Input Harian",
      cells: {
        pimpinan: { ok: true, text: "Input data & pantau semua unit" },
        kepala: { ok: true, text: "Input data & verifikasi absensi unit" },
        staf: { ok: true, text: "Absen masuk/pulang & laporan harian" },
      },
    },
    {
      label: finance,
      cells: {
        pimpinan: { ok: true, text: "Seluruh unit" },
        kepala: { ok: "partial", text: "Unit sendiri" },
        staf: { ok: false, text: "Disembunyikan" },
      },
    },
    {
      label: "Persetujuan Pimpinan (Approval)",
      cells: {
        pimpinan: { ok: true, text: "Setujui 1 klik" },
        kepala: { ok: false, text: "Menunggu Pimpinan" },
        staf: { ok: false, text: "Tidak tersedia" },
      },
    },
    {
      label: "Ekspor Laporan (PDF/CSV)",
      cells: {
        pimpinan: { ok: true, text: "Laporan penuh" },
        kepala: { ok: "partial", text: "Unit sendiri" },
        staf: { ok: false, text: "Tidak tersedia" },
      },
    },
  ];

  const mark = (c: Cell) =>
    c.ok === true ? (
      <Check className="h-3.5 w-3.5 shrink-0 text-[#0F4C3A]" />
    ) : c.ok === "partial" ? (
      <Lock className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
    ) : (
      <X className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
    );

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-4 print:hidden">
      <div className="dd-fade absolute inset-0 bg-black/30" onClick={close} data-access-backdrop="" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-access-modal=""
        className="dd-pop relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-[760px] sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 pb-4 pt-5 sm:px-6">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold tracking-tight text-[#1D1D1F]">
              Matriks Hak Akses
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">Perbandingan 3 peran pada simulasi {cfg.switchLabel}</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} className={ICON_BTN} aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-x-auto px-5 py-4 sm:px-6">
          <table className="w-full min-w-[600px] text-left text-[13px]">
            <thead>
              <tr className="text-xs text-neutral-500">
                <th className="w-[30%] py-2.5 pr-3 font-medium">Atribut</th>
                {ROLE_ORDER.map((r) => (
                  <th key={r} className={`px-3 py-2.5 font-semibold ${r === state.role ? "rounded-t-xl bg-[#EEF5F2] text-[#0F4C3A]" : "text-[#1D1D1F]"}`}>
                    <span className="inline-flex items-center gap-1.5">
                      <RoleIcon role={r} />
                      {ROLE_LABEL[r]}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="py-3 pr-3 font-medium text-neutral-600">
                    {row.label}
                  </th>
                  {ROLE_ORDER.map((r) => (
                    <td key={r} className={`px-3 py-3 ${r === state.role ? "bg-[#EEF5F2]/70" : ""}`}>
                      <span className="flex items-start gap-1.5 text-[#1D1D1F]">
                        <span className="mt-0.5">{mark(row.cells[r])}</span>
                        {row.cells[r].text}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">
            Pada sistem produksi, struktur izin dapat disesuaikan hingga 4 tingkat (termasuk peran Analis/Creator atau pembagian multi-cabang regional) sesuai SOP organisasi Anda.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Banner peran & tampilan terkunci                                     */
/* ------------------------------------------------------------------ */

export function RoleBanner() {
  const { state } = useDemo();
  if (state.role === "pimpinan") return null;
  const cfg = CONFIG[state.ctx];
  const text =
    state.role === "kepala" ? (
      <>
        <span className="font-semibold">Mode Kepala Unit:</span> Data otomatis disaring hanya untuk {cfg.rlsUnit} (Row-Level Security).
      </>
    ) : (
      <>
        <span className="font-semibold">Mode Staf Operasional:</span> Fokus pada absensi &amp; laporan harian. Data keuangan dan unit lain disembunyikan otomatis.
      </>
    );
  return (
    <div
      role="status"
      data-role-banner={state.role}
      className="flex items-start gap-2.5 rounded-xl border border-[#B45309]/15 bg-[#B45309]/[0.05] px-3.5 py-2.5 text-[12.5px] leading-snug text-[#7C2D12] print:hidden"
    >
      {state.role === "kepala" ? <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-[#B45309]" /> : <Info className="mt-px h-4 w-4 shrink-0 text-[#B45309]" />}
      <span>{text}</span>
    </div>
  );
}

export function LockedState({ title, desc }: { title: string; desc: string }) {
  const { dispatch } = useDemo();
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center" data-locked-state="">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5F2] text-[#0F4C3A]">
        <Lock className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-[#1D1D1F]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-neutral-500">{desc}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => dispatch({ type: "access", open: true })} className={`${GHOST_BTN} h-9 px-4 text-[13px]`}>
          <Info className="h-4 w-4" />
          Lihat Matriks Hak Akses
        </button>
        <button type="button" onClick={() => dispatch({ type: "module", module: "ringkasan" })} className={`${PRIMARY_BTN} h-9 px-4 text-[13px]`}>
          Kembali ke Ringkasan
        </button>
      </div>
    </Card>
  );
}

/** Kartu pengganti KPI keuangan untuk peran Staf. */
export function LockedFinanceCard({ className = "" }: { className?: string }) {
  return (
    <div
      data-locked-finance=""
      className={`flex min-h-[176px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#0F4C3A]/15 bg-white/60 px-6 py-6 text-center ${className}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#0F4C3A]">
        <Lock className="h-4 w-4" />
      </span>
      <p className="font-display text-[15px] font-bold text-[#1D1D1F]">Data Keuangan Khusus Pimpinan &amp; Kepala Unit</p>
      <p className="max-w-sm text-xs leading-relaxed text-neutral-500">Pemasukan, pengeluaran, dan saldo disembunyikan otomatis sesuai hak akses Staf / Operasional.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Check-In Absensi (peran Staf)                                        */
/* ------------------------------------------------------------------ */

export function CheckInPanel() {
  const { state } = useDemo();
  const { checkIn, checkOut, submitReport } = useDemoActions();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const cfg = CONFIG[state.ctx];
  const ci = state.data[state.ctx].checkIn;
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 5) {
      setError("Tulis laporan singkat minimal 5 karakter.");
      return;
    }
    submitReport(text.trim());
    setText("");
    setError(null);
  };

  return (
    <Card className="p-5" data-checkin-panel="">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#0F4C3A]">
            <Clock3 className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">Check-In Absensi Hari Ini</h2>
            <p className="text-xs text-neutral-500">
              {cfg.staff.name} · {cfg.staff.title}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2" data-checkin-state={ci.outAt ? "pulang" : ci.inAt ? "hadir" : "belum"}>
          {!ci.inAt ? (
            <button type="button" onClick={checkIn} className={`${PRIMARY_BTN} h-10 px-5 text-[13px]`} data-checkin-in="">
              <LogIn className="h-4 w-4" />
              Absen Masuk
            </button>
          ) : (
            <>
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F4C3A]/[0.08] px-3.5 text-[13px] font-semibold tabular-nums text-[#0F4C3A]">
                <Check className="h-4 w-4" />
                Sudah Hadir · {formatTime(ci.inAt)} WIB
              </span>
              {ci.outAt ? (
                <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-neutral-100 px-3.5 text-[13px] font-semibold tabular-nums text-neutral-600">
                  Pulang · {formatTime(ci.outAt)} WIB
                </span>
              ) : (
                <button type="button" onClick={checkOut} className={`${GHOST_BTN} h-10 px-4 text-[13px]`} data-checkin-out="">
                  <LogOut className="h-4 w-4" />
                  Absen Pulang
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <form onSubmit={send} noValidate className="mt-4 flex flex-col gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:items-start">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Laporan harian singkat</span>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            maxLength={120}
            placeholder={state.ctx === "usaha" ? "Laporan harian, mis. 12 pesanan grosir sudah dikemas" : "Laporan harian, mis. rekap kehadiran siswa kelas 4 sudah diinput"}
            className="h-10 w-full rounded-xl border border-[rgba(15,76,58,0.14)] bg-white px-3 text-[13px] text-[#1D1D1F] placeholder:text-neutral-400 outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15"
            data-report-input=""
            aria-invalid={Boolean(error)}
          />
          {error && (
            <span role="alert" className="mt-1 block text-xs font-medium text-[#B45309]">
              {error}
            </span>
          )}
        </label>
        <button type="submit" className={`${GHOST_BTN} h-10 px-4 text-[13px]`} data-report-send="">
          <Send className="h-4 w-4" />
          Kirim Laporan
        </button>
      </form>
      {ci.reports > 0 && <p className="mt-2 text-xs tabular-nums text-neutral-500">{ci.reports} laporan harian terkirim hari ini.</p>}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Rekap absensi                                                        */
/* ------------------------------------------------------------------ */

export function AttendanceSummary({ att, onOpen }: { att: AttendanceView; onOpen: () => void }) {
  const { state } = useDemo();
  const good = att.rate >= ATTENDANCE_TARGET;
  const showGroups = state.ctx === "usaha" && att.groups.length > 1;
  const parts = [
    { label: "Hadir", value: att.present, tone: "bg-[#0F4C3A]" },
    { label: "Izin", value: att.izin, tone: "bg-[#8DBBA6]" },
    { label: "Sakit", value: att.sakit, tone: "bg-[#E0A867]" },
    { label: "Belum absen", value: att.belum, tone: "bg-neutral-300" },
  ];
  return (
    <Card className="p-5" data-attendance-summary="">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#0F4C3A]">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F]">
              {state.ctx === "usaha" ? "Kehadiran Tim Hari Ini" : "Rekap Absen Harian"}
            </h2>
            <p className="text-xs tabular-nums text-neutral-500">
              {att.present} dari {att.staff} personel hadir · target {ATTENDANCE_TARGET}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className={`font-display text-2xl font-bold tabular-nums ${good ? "text-[#0F4C3A]" : "text-[#B45309]"}`} data-attendance-rate="">
            {percent(att.rate / 100)}
          </p>
          <button type="button" onClick={onOpen} className={`${GHOST_BTN} h-9 px-3.5 text-[13px]`}>
            Rincian
          </button>
        </div>
      </div>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
        {parts.map((p) => (
          <div key={p.label} className={`${p.tone} transition-[width] duration-700`} style={{ width: `${att.staff ? (p.value / att.staff) * 100 : 0}%` }} />
        ))}
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
        {parts.map((p) => (
          <div key={p.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${p.tone}`} />
            <dt className="text-neutral-500">{p.label}</dt>
            <dd className="font-semibold tabular-nums text-[#1D1D1F]">{p.value}</dd>
          </div>
        ))}
      </dl>
      {showGroups && (
        <ul className="mt-4 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 xl:grid-cols-4">
          {att.groups.map((g) => {
            const r = g.staff ? (g.present / g.staff) * 100 : 0;
            return (
              <li key={g.id} className="min-w-0" data-team-row={g.id}>
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <span className="truncate font-medium text-[#1D1D1F]">{g.name}</span>
                  <span className="shrink-0 tabular-nums text-neutral-500">
                    {g.present}/{g.staff}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF5F2]">
                  <div className={`h-full rounded-full ${r >= ATTENDANCE_TARGET ? "bg-[#0F4C3A]" : "bg-[#B45309]"}`} style={{ width: `${Math.max(3, r)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
