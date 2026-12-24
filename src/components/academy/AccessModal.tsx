"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSitePathname } from "@/lib/useSitePathname";
import { KeyRound, Loader2, MessageCircle } from "lucide-react";
import { AcademyModal, inputClass } from "@/components/academy/AcademyModal";
import { useToast } from "@/components/ui/ToastProvider";
import { ACADEMY_WORKSHOP_PRICE_LABEL, academyHelpWaUrl } from "@/data/academy";

interface AccessModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  onRegister: () => void;
}

function AccessModal({ open, onClose, onVerified, onRegister }: AccessModalProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (!email.trim() || !code.trim()) {
      setError("Isi email dan kode akses yang Anda terima dari admin.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/academy/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, accessCode: code }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; name?: string; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Kode akses belum bisa diverifikasi. Coba lagi.");
        return;
      }
      showToast(`Akses aktif. Selamat belajar, ${json.name ?? "Peserta"}!`);
      setCode("");
      onVerified();
    } catch {
      setError("Koneksi terputus. Periksa internet Anda lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AcademyModal
      open={open}
      onClose={onClose}
      labelId="academy-access-title"
      title="Masuk Akses Peserta"
      subtitle="Masukkan email terdaftar & kode akses dari WhatsApp admin."
    >
      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <label className="block">
          <span className="mb-1 block text-[13px] font-medium text-[#3A403D]">Email Terdaftar</span>
          <input
            className={inputClass}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            maxLength={160}
            name="email"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-medium text-[#3A403D]">Kode Akses</span>
          <input
            className={`${inputClass} font-mono uppercase tracking-[0.12em]`}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="KK-AI-XXXX"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={24}
            name="accessCode"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-[13px] font-medium text-[#B42318]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0F4C3A] text-[15px] font-semibold text-white hover:bg-[#0B3D2E] disabled:opacity-70 apple-press"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          {busy ? "Memeriksa…" : "Buka Akses Materi"}
        </button>
      </form>

      <div className="mt-5 space-y-2 border-t border-[#0F4C3A]/[0.08] pt-4 text-[13px] text-[#5F6662]">
        <p>
          Belum punya kode?{" "}
          <button type="button" onClick={onRegister} className="font-semibold text-[#0F4C3A] underline underline-offset-2">
            Daftar Workshop {ACADEMY_WORKSHOP_PRICE_LABEL}
          </button>
        </p>
        <a
          href={academyHelpWaUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[#0F4C3A]"
        >
          <MessageCircle className="w-4 h-4" /> Kode hilang atau tidak bisa masuk? Hubungi admin
        </a>
      </div>
    </AcademyModal>
  );
}

/**
 * Membaca ?akses=login dari URL (harus berada di dalam <Suspense>).
 * Saat ditutup, parameter dihapus agar tautan "Masuk Akses" di menu bisa membukanya lagi.
 */
export function AccessGate({
  manualOpen,
  onClose,
  onVerified,
  onRegister,
}: {
  manualOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
  onRegister: () => void;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = useSitePathname();
  const fromQuery = params.get("akses") === "login";

  const clearQuery = () => {
    if (fromQuery) router.replace(pathname, { scroll: false });
  };

  return (
    <AccessModal
      open={manualOpen || fromQuery}
      onClose={() => {
        clearQuery();
        onClose();
      }}
      onVerified={() => {
        clearQuery();
        onVerified();
      }}
      onRegister={() => {
        clearQuery();
        onRegister();
      }}
    />
  );
}
