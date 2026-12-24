"use client";

import React, { useState } from "react";
import { Copy, Check, MessageCircle, Landmark, QrCode, Clock, KeyRound } from "lucide-react";
import { AcademyModal, copyText, inputClass } from "@/components/academy/AcademyModal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  ACADEMY_ADMIN_HOURS,
  ACADEMY_BANK,
  ACADEMY_WORKSHOP_PRICE_LABEL,
  academyPaymentWaUrl,
} from "@/data/academy";
import { useHubQris } from "@/components/academy/useHubQris";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(name: string, email: string, wa: string) {
  const digits = wa.replace(/\D/g, "");
  return {
    name: name.trim().length >= 2 ? "" : "Isi nama lengkap Anda.",
    email: EMAIL_RE.test(email.trim()) ? "" : "Isi email aktif yang valid.",
    whatsapp: digits.length >= 9 && digits.length <= 15 ? "" : "Isi nomor WhatsApp aktif (contoh: 0812-3456-7890).",
  };
}

function Step({ n, title, children, last }: { n: number; title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <li className="relative flex gap-3.5">
      {!last && <span aria-hidden="true" className="absolute left-[13px] top-8 bottom-0 w-px bg-[#0F4C3A]/12" />}
      <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F4C3A] text-[12px] font-bold text-white tabular-nums">
        {n}
      </span>
      <div className="min-w-0 flex-1 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]">Langkah {n}</p>
        <h3 className="mt-0.5 text-[15px] font-bold text-[#1D1D1F]">{title}</h3>
        <div className="mt-3">{children}</div>
      </div>
    </li>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium text-[#3A403D]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[12px] font-medium text-[#B42318]">{error}</span>}
    </label>
  );
}

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAccess: () => void;
}

export function PaymentModal({ open, onClose, onOpenAccess }: PaymentModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [method, setMethod] = useState<"bsi" | "qris">("bsi");
  // QRIS diambil dari Hub saat modal dibuka; gagal dimuat → kembali ke Transfer BSI.
  const [qris, markQrisFailed] = useHubQris(open);
  const [showErrors, setShowErrors] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const errors = validate(name, email, whatsapp);
  const valid = !errors.name && !errors.email && !errors.whatsapp;
  const waHref = academyPaymentWaUrl(name, email);

  const handleCopy = async () => {
    const ok = await copyText(ACADEMY_BANK.accountNo);
    if (ok) {
      setCopied(true);
      showToast("Nomor rekening BSI berhasil disalin!");
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      showToast("Gagal menyalin. Salin manual: " + ACADEMY_BANK.accountNo, "error");
    }
  };

  const handleSend = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!valid) {
      e.preventDefault();
      setShowErrors(true);
      showToast("Lengkapi data peserta di Langkah 1 dulu.", "error");
      return;
    }
    // Simpan data pendaftar (tidak menghalangi pembukaan WhatsApp).
    fetch("/api/academy/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, whatsapp, website: honeypot }),
      keepalive: true,
    }).catch(() => {});
    setSent(true);
  };

  return (
    <AcademyModal
      open={open}
      onClose={onClose}
      labelId="academy-payment-title"
      title="Daftar Workshop Publik Batch 1"
      subtitle={`${ACADEMY_WORKSHOP_PRICE_LABEL} · sekali bayar, akses materi sepuasnya`}
    >
      <ol className="list-none">
        <Step n={1} title="Isi Data Peserta">
          <div className="space-y-3">
            <Field label="Nama Lengkap" error={showErrors ? errors.name : ""}>
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                maxLength={80}
                placeholder="Sesuai nama untuk e-sertifikat"
                name="name"
              />
            </Field>
            <Field label="Email Aktif" error={showErrors ? errors.email : ""}>
              <input
                className={inputClass}
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={160}
                placeholder="nama@email.com"
                name="email"
              />
              <span className="mt-1 block text-[12px] text-[#5F6662]">Dipakai untuk aktivasi akses & e-sertifikat.</span>
            </Field>
            <Field label="Nomor WhatsApp" error={showErrors ? errors.whatsapp : ""}>
              <input
                className={`${inputClass} tabular-nums`}
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                autoComplete="tel"
                maxLength={20}
                placeholder="0812-3456-7890"
                name="whatsapp"
              />
            </Field>
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              name="website"
            />
          </div>
        </Step>

        <Step n={2} title={`Lakukan Pembayaran (${ACADEMY_WORKSHOP_PRICE_LABEL})`}>
          <div role="tablist" aria-label="Metode pembayaran" className="mb-3 inline-flex rounded-full bg-[#0F4C3A]/[0.06] p-1">
            {(
              [
                { id: "bsi", label: "Transfer BSI", icon: Landmark },
                { id: "qris", label: "Bayar via QRIS", icon: QrCode },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={method === tab.id}
                onClick={() => setMethod(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 h-8 text-[13px] font-semibold transition ${
                  method === tab.id ? "bg-white text-[#0F4C3A] shadow-sm" : "text-[#5F6662]"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {method === "bsi" ? (
            <div className="rounded-2xl border border-[#0F4C3A]/15 bg-[#F8FAF9] p-4 tabular-nums" data-academy-bank>
              <p className="text-[13px] font-semibold text-[#0F4C3A]">{ACADEMY_BANK.bankName}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#5F6662]">Nomor Rekening</p>
                  <p className="font-display text-2xl font-bold tracking-wide text-[#1D1D1F]">{ACADEMY_BANK.accountNo}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#0F4C3A]/20 bg-white px-3.5 h-9 text-[13px] font-semibold text-[#0F4C3A] hover:bg-[#E8F5EF] apple-press"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Tersalin" : "Salin Nomor"}
                </button>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-[13px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5F6662]">Atas Nama</dt>
                  <dd className="text-right font-semibold text-[#1D1D1F]">{ACADEMY_BANK.accountHolder}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#0F4C3A]/10 pt-2">
                  <dt className="text-[#5F6662]">Nominal Transfer</dt>
                  <dd className="text-right">
                    <span className="block font-display text-lg font-bold text-[#0F4C3A]">{ACADEMY_WORKSHOP_PRICE_LABEL}</span>
                    <span className="block text-[11px] text-[#B45309] font-semibold">Early Bird — 0% biaya admin</span>
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#0F4C3A]/15 bg-[#F8FAF9] p-4 text-center">
              {qris.status === "loading" ? (
                <div className="py-6" data-academy-qris="loading">
                  <div className="mx-auto h-[200px] w-[200px] animate-pulse rounded-xl bg-white" aria-hidden="true" />
                  <p className="mt-2 text-[13px] text-[#5F6662]">Memuat QRIS resmi…</p>
                </div>
              ) : qris.status === "ready" ? (
                <div data-academy-qris="ready">
                  {/* eslint-disable-next-line @next/next/no-img-element -- QRIS dari KaryaKita Hub; ukuran asli dipertahankan agar mudah dipindai */}
                  <img
                    src={qris.qris.imageUrl}
                    alt={`Kode QRIS ${qris.qris.merchantName}`}
                    width={240}
                    height={240}
                    onError={markQrisFailed}
                    className="mx-auto aspect-square h-auto w-full max-w-[240px] rounded-xl bg-white object-contain p-2"
                  />
                  <p className="mt-2 text-[13px] text-[#5F6662]">
                    Pindai dengan aplikasi bank atau dompet digital, lalu bayar{" "}
                    <strong className="text-[#0F4C3A] tabular-nums">{ACADEMY_WORKSHOP_PRICE_LABEL}</strong>.
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#5F6662]">
                    Pastikan nama merchant yang muncul: <strong className="text-[#1D1D1F]">{qris.qris.merchantName}</strong>
                  </p>
                </div>
              ) : (
                <p className="py-4 text-[13px] text-[#5F6662]" data-academy-qris="unavailable">
                  QRIS belum tersedia saat ini. Gunakan transfer BSI untuk proses tercepat.
                  <button
                    type="button"
                    onClick={() => setMethod("bsi")}
                    className="mt-2 block w-full font-semibold text-[#0F4C3A] underline underline-offset-2"
                  >
                    Lihat rekening BSI
                  </button>
                </p>
              )}
            </div>
          )}
        </Step>

        <Step n={3} title="Kirim Bukti Transfer ke WhatsApp Bisnis">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleSend}
            data-academy-send
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0F4C3A] px-5 py-3 text-center text-[14px] font-semibold text-white shadow-md hover:bg-[#0B3D2E] apple-press"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-[#FCD34D]" />
            Saya Sudah Transfer — Kirim Bukti ke WhatsApp
          </a>
          <p className="mt-2 text-[12px] text-[#5F6662]">
            WhatsApp akan terbuka dengan pesan berisi nama & email Anda. Lampirkan foto/tangkapan layar bukti transfer.
          </p>
        </Step>

        <Step n={4} title="Terima Kode Akses & Buka Materi" last>
          <div className="rounded-2xl bg-[#E8F5EF] p-4 text-[13px] leading-relaxed text-[#1D3B30]">
            <p className="flex items-center gap-1.5 font-semibold text-[#0F4C3A]">
              <Clock className="w-4 h-4" /> Verifikasi {ACADEMY_ADMIN_HOURS}
            </p>
            <p className="mt-1.5">
              Admin akan memverifikasi bukti transfer Anda dan langsung mengirimkan <strong>Kode Akses Pribadi</strong> ke
              WhatsApp Anda. Masukkan kode tersebut di tombol <strong>Masuk Akses</strong> untuk membuka seluruh Video
              Webinar & Prompt Pack sepuasnya.
            </p>
          </div>
          {sent && (
            <button
              type="button"
              onClick={onOpenAccess}
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F4C3A] underline underline-offset-2"
            >
              <KeyRound className="w-4 h-4" /> Sudah menerima kode? Masukkan di sini
            </button>
          )}
        </Step>
      </ol>
    </AcademyModal>
  );
}
