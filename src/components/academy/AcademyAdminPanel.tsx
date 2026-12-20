"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Copy,
  RefreshCw,
  UserPlus,
  Search,
  Power,
  Trash2,
  Save,
  ShieldCheck,
} from "lucide-react";
import { copyText, inputClass } from "@/components/academy/AcademyModal";
import { useToast } from "@/components/ui/ToastProvider";
import { VIDEO_MODULES, accessCodeWaUrl } from "@/data/academy";

const PIN_KEY = "kk_academy_admin_pin";

type Status = "pending" | "active" | "inactive";

interface Participant {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  status: Status;
  code: string | null;
  source: "form" | "admin";
  createdAt: string;
  activatedAt: string | null;
}

interface Materials {
  introVideoUrl: string;
  videoUrls: string[];
  modulePdfUrl: string;
}

interface AdminData {
  participants: Participant[];
  materials: Materials;
}

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number };

async function callAdmin<T>(pin: string, method: "GET" | "POST", body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch("/api/academy/admin", {
      method,
      cache: "no-store",
      headers: { "Content-Type": "application/json", "x-academy-pin": pin },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: json.error || "Permintaan gagal.", status: res.status };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Koneksi terputus.", status: 0 };
  }
}

const STATUS_LABEL: Record<Status, string> = {
  pending: "Menunggu Verifikasi",
  active: "Aktif",
  inactive: "Nonaktif",
};

const STATUS_STYLE: Record<Status, string> = {
  pending: "bg-[#B45309]/10 text-[#B45309]",
  active: "bg-[#E8F5EF] text-[#0F4C3A]",
  inactive: "bg-black/[0.06] text-[#5F6662]",
};

function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

function SendCodeLink({ p, compact }: { p: Participant; compact?: boolean }) {
  if (!p.code) return null;
  return (
    <a
      href={accessCodeWaUrl({ name: p.name, whatsapp: p.whatsapp, code: p.code, email: p.email })}
      target="_blank"
      rel="noopener noreferrer"
      data-send-code={p.id}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F4C3A] font-semibold text-white hover:bg-[#0B3D2E] apple-press ${
        compact ? "h-8 px-3 text-[12px]" : "h-10 px-4 text-[13px]"
      }`}
    >
      <MessageCircle className="w-3.5 h-3.5 text-[#FCD34D]" /> Kirim Kode ke WA Peserta
    </a>
  );
}

const ghostBtn =
  "inline-flex items-center justify-center gap-1.5 h-8 rounded-full border border-[#0F4C3A]/15 bg-white px-3 text-[12px] font-semibold text-[#3A403D] hover:border-[#0F4C3A]/35 disabled:opacity-50 apple-press";

export function AcademyAdminPanel() {
  const { showToast } = useToast();
  const [pin, setPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<Status | "all">("pending");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "" });
  const [created, setCreated] = useState<Participant | null>(null);
  const [materials, setMaterials] = useState<Materials | null>(null);
  const [rowBusy, setRowBusy] = useState<string | null>(null);

  // Pulihkan sesi admin dari tab yang sama (PIN hanya disimpan di sessionStorage).
  useEffect(() => {
    const saved = window.sessionStorage.getItem(PIN_KEY);
    if (!saved) return;
    callAdmin<AdminData>(saved, "GET").then((r) => {
      if (r.ok) {
        setPin(saved);
        setData(r.data);
        setMaterials(r.data.materials);
      } else {
        window.sessionStorage.removeItem(PIN_KEY);
      }
    });
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setBusy(true);
    const r = await callAdmin<AdminData>(pinInput, "GET");
    setBusy(false);
    if (!r.ok) {
      setLoginError(r.error);
      return;
    }
    window.sessionStorage.setItem(PIN_KEY, pinInput);
    setPin(pinInput);
    setPinInput("");
    setData(r.data);
    setMaterials(r.data.materials);
  };

  const logout = () => {
    window.sessionStorage.removeItem(PIN_KEY);
    setPin(null);
    setData(null);
    setCreated(null);
  };

  const refresh = async () => {
    if (!pin) return;
    const r = await callAdmin<AdminData>(pin, "GET");
    if (r.ok) setData(r.data);
    else showToast(r.error, "error");
  };

  const upsertLocal = (p: Participant, removed = false) => {
    setData((d) => {
      if (!d) return d;
      const rest = d.participants.filter((x) => x.id !== p.id);
      return { ...d, participants: removed ? rest : [p, ...rest].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) };
    });
  };

  const createParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;
    setBusy(true);
    const r = await callAdmin<{ participant: Participant }>(pin, "POST", { action: "create", ...form });
    setBusy(false);
    if (!r.ok) {
      showToast(r.error, "error");
      return;
    }
    upsertLocal(r.data.participant);
    setCreated(r.data.participant);
    setForm({ name: "", email: "", whatsapp: "" });
    showToast(`Kode akses ${r.data.participant.code} dibuat.`);
  };

  const act = async (p: Participant, action: "activate" | "deactivate" | "regenerate" | "remove") => {
    if (!pin) return;
    const confirmText: Partial<Record<typeof action, string>> = {
      deactivate: `Nonaktifkan akses ${p.name}? Peserta akan otomatis keluar dari materi.`,
      regenerate: `Buat ulang kode untuk ${p.name}? Kode lama langsung tidak berlaku.`,
      remove: `Hapus data ${p.name} (${p.email}) secara permanen?`,
    };
    if (confirmText[action] && !window.confirm(confirmText[action])) return;
    setRowBusy(p.id);
    const r = await callAdmin<{ participant: Participant }>(pin, "POST", { action, id: p.id });
    setRowBusy(null);
    if (!r.ok) {
      showToast(r.error, "error");
      return;
    }
    upsertLocal(r.data.participant, action === "remove");
    const msg = {
      activate: `Akses ${p.name} aktif dengan kode ${r.data.participant.code}.`,
      deactivate: `Akses ${p.name} dinonaktifkan.`,
      regenerate: `Kode baru: ${r.data.participant.code}`,
      remove: `Data ${p.name} dihapus.`,
    }[action];
    showToast(msg);
  };

  const saveMaterials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || !materials) return;
    setBusy(true);
    const r = await callAdmin<{ materials: Materials }>(pin, "POST", { action: "materials", ...materials });
    setBusy(false);
    if (!r.ok) {
      showToast(r.error, "error");
      return;
    }
    setMaterials(r.data.materials);
    showToast("Tautan materi tersimpan.");
  };

  const counts = useMemo(() => {
    const c = { pending: 0, active: 0, inactive: 0 };
    for (const p of data?.participants ?? []) c[p.status] += 1;
    return c;
  }, [data]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.participants ?? []).filter(
      (p) =>
        (tab === "all" || p.status === tab) &&
        (!q || [p.name, p.email, p.whatsapp, p.code ?? ""].some((v) => v.toLowerCase().includes(q)))
    );
  }, [data, tab, query]);

  if (!pin || !data) {
    return (
      <div className="mx-auto max-w-sm pt-10">
        <form onSubmit={login} className="rounded-3xl border border-[#0F4C3A]/10 bg-white p-6 shadow-sm">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F5EF] text-[#0F4C3A]">
            <Lock className="w-5 h-5" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-[#1D1D1F]">Panel Admin AI Academy</h1>
          <p className="mt-1 text-[13px] text-[#5F6662]">Masukkan PIN admin untuk mengelola peserta & kode akses.</p>
          <input
            className={`${inputClass} mt-4 tracking-[0.2em]`}
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="PIN Admin"
            aria-label="PIN Admin"
            name="pin"
          />
          {loginError && <p className="mt-2 text-[13px] font-medium text-[#B42318]">{loginError}</p>}
          <button
            type="submit"
            disabled={busy || !pinInput}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0F4C3A] text-[14px] font-semibold text-white disabled:opacity-60 apple-press"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            Masuk Panel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6" data-admin-ready>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#B45309]">Khusus Admin</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F]">Panel Admin AI Academy</h1>
          <p className="mt-1 text-[13px] text-[#5F6662]">Verifikasi bukti transfer, buat kode akses, dan kirim ke WhatsApp peserta.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={refresh} className={ghostBtn}>
            <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
          </button>
          <button type="button" onClick={logout} className={ghostBtn}>
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3 tabular-nums">
        {(["pending", "active", "inactive"] as const).map((s) => (
          <div key={s} className="rounded-2xl border border-[#0F4C3A]/10 bg-white p-4">
            <p className="text-[12px] text-[#5F6662]">{STATUS_LABEL[s]}</p>
            <p className="font-display text-2xl font-bold text-[#1D1D1F]" data-count={s}>
              {counts[s]}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-6 items-start">
        <section className="space-y-6">
          <form onSubmit={createParticipant} className="rounded-3xl border border-[#0F4C3A]/10 bg-white p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#1D1D1F]">
              <UserPlus className="w-4 h-4 text-[#0F4C3A]" /> Tambah Peserta Baru
            </h2>
            <p className="text-[12px] text-[#5F6662]">Untuk peserta yang sudah transfer. Kode akses dibuat otomatis.</p>
            <input className={inputClass} placeholder="Nama lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} name="name" />
            <input className={inputClass} type="email" placeholder="Email peserta" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={160} name="email" />
            <input className={`${inputClass} tabular-nums`} type="tel" placeholder="Nomor WhatsApp (08…)" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} maxLength={20} name="whatsapp" />
            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0F4C3A] text-[14px] font-semibold text-white disabled:opacity-60 apple-press"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Buat Kode Akses
            </button>

            {created?.code && (
              <div className="rounded-2xl bg-[#E8F5EF] p-4" data-created-code>
                <p className="text-[12px] text-[#0F4C3A]">Kode akses untuk {created.name}</p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-[0.12em] text-[#0F4C3A]">{created.code}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SendCodeLink p={created} />
                  <button
                    type="button"
                    className={ghostBtn}
                    onClick={async () => showToast((await copyText(created.code ?? "")) ? "Kode disalin." : "Gagal menyalin.")}
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin Kode
                  </button>
                </div>
              </div>
            )}
          </form>

          {materials && (
            <form onSubmit={saveMaterials} className="rounded-3xl border border-[#0F4C3A]/10 bg-white p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#1D1D1F]">
                <Save className="w-4 h-4 text-[#0F4C3A]" /> Tautan Materi
              </h2>
              <p className="text-[12px] text-[#5F6662]">
                Tempel tautan YouTube (unlisted), Google Drive, atau Vimeo. Tautan rekaman hanya dikirim ke peserta aktif.
              </p>
              <label className="block text-[12px] font-medium text-[#3A403D]">
                Video Cuplikan (terbuka untuk umum)
                <input
                  className={`${inputClass} mt-1`}
                  value={materials.introVideoUrl}
                  onChange={(e) => setMaterials({ ...materials, introVideoUrl: e.target.value })}
                  placeholder="https://…"
                  name="introVideoUrl"
                />
              </label>
              {VIDEO_MODULES.map((v, i) => (
                <label key={v.id} className="block text-[12px] font-medium text-[#3A403D]">
                  {v.title}
                  <input
                    className={`${inputClass} mt-1`}
                    value={materials.videoUrls[i] ?? ""}
                    onChange={(e) => {
                      const next = [...materials.videoUrls];
                      next[i] = e.target.value;
                      setMaterials({ ...materials, videoUrls: next });
                    }}
                    placeholder="https://…"
                    name={`video-${i + 1}`}
                  />
                </label>
              ))}
              <label className="block text-[12px] font-medium text-[#3A403D]">
                Modul PDF (tombol unduh muncul setelah diisi)
                <input
                  className={`${inputClass} mt-1`}
                  value={materials.modulePdfUrl}
                  onChange={(e) => setMaterials({ ...materials, modulePdfUrl: e.target.value })}
                  placeholder="https://…"
                  name="modulePdfUrl"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#0F4C3A]/20 text-[13px] font-semibold text-[#0F4C3A] hover:bg-[#E8F5EF] disabled:opacity-60 apple-press"
              >
                <Save className="w-4 h-4" /> Simpan Tautan Materi
              </button>
            </form>
          )}
        </section>

        <section className="rounded-3xl border border-[#0F4C3A]/10 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 soft-scroll" role="group" aria-label="Filter status peserta">
              {(["pending", "active", "inactive", "all"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={tab === s}
                  onClick={() => setTab(s)}
                  className={`shrink-0 rounded-full px-3 h-8 text-[12px] font-semibold tabular-nums ${
                    tab === s ? "bg-[#1D1D1F] text-white" : "bg-[#F8FAF9] text-[#3A403D]"
                  }`}
                >
                  {s === "all" ? `Semua (${data.participants.length})` : `${STATUS_LABEL[s]} (${counts[s]})`}
                </button>
              ))}
            </div>
            <label className="relative block sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-[#9AA39F]" />
              <input
                className={`${inputClass} h-9 pl-9 text-[13px]`}
                placeholder="Cari nama, email, kode"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari peserta"
                name="q"
              />
            </label>
          </div>

          {visible.length === 0 ? (
            <p className="py-12 text-center text-[13px] text-[#5F6662]">
              {tab === "pending" ? "Belum ada pendaftar yang menunggu verifikasi." : "Tidak ada peserta di daftar ini."}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#0F4C3A]/[0.07]">
              {visible.map((p) => (
                <li key={p.id} className="py-4" data-participant={p.email}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#1D1D1F]">{p.name}</p>
                      <p className="break-all text-[12px] text-[#5F6662]">
                        {p.email} · <span className="tabular-nums">{p.whatsapp}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9AA39F] tabular-nums">
                        {p.source === "form" ? "Daftar via formulir" : "Ditambah admin"} · {formatDate(p.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.code && (
                        <span className="rounded-lg bg-[#F8FAF9] px-2 py-1 font-mono text-[12px] font-bold tracking-[0.08em] text-[#1D1D1F]">
                          {p.code}
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[p.status]}`}>
                        {STATUS_LABEL[p.status]}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={rowBusy === p.id}
                          onClick={() => act(p, "activate")}
                          data-activate={p.id}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#0F4C3A] px-3 text-[12px] font-semibold text-white disabled:opacity-60 apple-press"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Aktifkan & Buat Kode
                        </button>
                        <button type="button" disabled={rowBusy === p.id} onClick={() => act(p, "remove")} className={ghostBtn}>
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </>
                    )}
                    {p.status === "active" && (
                      <>
                        <SendCodeLink p={p} compact />
                        <button
                          type="button"
                          className={ghostBtn}
                          onClick={async () => showToast((await copyText(p.code ?? "")) ? "Kode disalin." : "Gagal menyalin.")}
                        >
                          <Copy className="w-3.5 h-3.5" /> Salin Kode
                        </button>
                        <button type="button" disabled={rowBusy === p.id} onClick={() => act(p, "regenerate")} className={ghostBtn}>
                          <RefreshCw className="w-3.5 h-3.5" /> Buat Ulang Kode
                        </button>
                        <button type="button" disabled={rowBusy === p.id} onClick={() => act(p, "deactivate")} className={ghostBtn}>
                          <Power className="w-3.5 h-3.5" /> Nonaktifkan
                        </button>
                      </>
                    )}
                    {p.status === "inactive" && (
                      <>
                        <button type="button" disabled={rowBusy === p.id} onClick={() => act(p, "activate")} className={ghostBtn}>
                          <Power className="w-3.5 h-3.5" /> Aktifkan Lagi
                        </button>
                        <button type="button" disabled={rowBusy === p.id} onClick={() => act(p, "remove")} className={ghostBtn}>
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
