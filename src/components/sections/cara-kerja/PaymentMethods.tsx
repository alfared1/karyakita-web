"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap, Handshake, Landmark, MessageCircle, ShieldCheck, Zap } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { SegmentedControl } from "@/components/sections/harga/shared";
import {
  OFFICIAL_BANK,
  paymentConfirmationWaUrl,
  type PaymentStage,
} from "@/config/official-payment";

export function PaymentMethods() {
  const [stage, setStage] = useState<PaymentStage>("DP 50%");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
      {/* Kartu 1: Transfer bank resmi */}
      <article className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-[#1D1D1F] leading-snug">Transfer Bank Resmi</h3>
            <p className="text-xs text-[#5F6662] mt-0.5">Proyek jasa · DP 50% di awal · 50% pelunasan</p>
          </div>
        </div>

        <dl className="mt-5 rounded-2xl bg-white/85 border border-slate-200/80 divide-y divide-slate-200/80">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-xs text-[#5F6662]">Bank</dt>
            <dd className="text-xs font-semibold text-[#1D1D1F] text-right">{OFFICIAL_BANK.bankName}</dd>
          </div>
          <div className="px-4 py-3.5">
            <dt className="text-xs text-[#5F6662]">Nomor Rekening</dt>
            <dd className="mt-1 flex flex-wrap items-center justify-between gap-2.5">
              <span className="font-display text-[26px] sm:text-[28px] font-bold tracking-tight text-[#1D1D1F] tabular-nums leading-none">
                {OFFICIAL_BANK.accountNo}
              </span>
              <CopyButton
                value={OFFICIAL_BANK.accountNo}
                label="Salin Nomor Rekening"
                successMessage="Nomor rekening berhasil disalin!"
                className="bg-[#0F4C3A]/[0.07] hover:bg-[#0F4C3A]/[0.12] text-[#0F4C3A]"
              />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-xs text-[#5F6662]">Atas Nama</dt>
            <dd className="text-xs font-semibold text-[#1D1D1F] text-right">{OFFICIAL_BANK.accountHolder}</dd>
          </div>
        </dl>

        <div className="mt-5 space-y-2.5 mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1D1D1F]">Konfirmasi untuk</p>
            <SegmentedControl<PaymentStage>
              ariaLabel="Jenis pembayaran yang dikonfirmasi"
              size="sm"
              value={stage}
              onChange={setStage}
              options={[
                { value: "DP 50%", label: "DP 50%" },
                { value: "Pelunasan 50%", label: "Pelunasan 50%" },
              ]}
            />
          </div>
          <a
            href={paymentConfirmationWaUrl(stage)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] rounded-full btn-emerald-grad text-white px-5 text-xs font-semibold flex items-center justify-center gap-2 apple-press"
          >
            <MessageCircle className="w-4 h-4" />
            Konfirmasi Pembayaran via WhatsApp
          </a>
          <p className="text-[11px] text-[#5F6662] leading-relaxed">
            Pesan berisi format konfirmasi (nama, paket, jenis & nominal pembayaran). Lampirkan bukti transfer
            setelah pesan terkirim.
          </p>
        </div>
      </article>

      {/* Kartu 2: Pembayaran instan & skema khusus */}
      <article className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#B45309]/10 text-[#B45309] flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-[#1D1D1F] leading-snug">Pembayaran Instan & Skema Khusus</h3>
            <p className="text-xs text-[#5F6662] mt-0.5">Untuk kelas publik dan kerja sama afiliasi</p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-2xl bg-white/85 border border-slate-200/80 p-4">
            <div className="flex items-start gap-3">
              <GraduationCap className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1D1D1F]">Kelas Publik AI Academy</p>
                <p className="text-xs text-[#5F6662] leading-relaxed mt-0.5">
                  Lunas 100% di muka lewat transfer BSI atau QRIS resmi (0% biaya admin), lalu bukti dikonfirmasi via WhatsApp.
                </p>
                <Link
                  href="/daftar/ai-academy"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 mt-2.5 text-xs font-semibold text-[#0F4C3A] hover:underline"
                >
                  Daftar kelas &amp; lihat cara bayar <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/85 border border-slate-200/80 p-4">
            <div className="flex items-start gap-3">
              <Handshake className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1D1D1F]">Kerja Sama Afiliasi</p>
                <p className="text-xs text-[#5F6662] leading-relaxed mt-0.5 tabular-nums">
                  Bagi hasil 10%–25% per penjualan yang berhasil, tanpa biaya di muka.
                </p>
                <Link
                  href="/kontak?service=media&package=Dedicated%20Affiliate%20Co-Selling"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 mt-2.5 text-xs font-semibold text-[#0F4C3A] hover:underline"
                >
                  Ajukan kerja sama <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <div className="rounded-2xl bg-[#B45309]/[0.07] border border-[#B45309]/20 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#92400E]">Catatan Keamanan</p>
              <p className="text-xs text-[#92400E]/90 leading-relaxed mt-0.5">
                KaryaKita hanya menerima pembayaran melalui rekening resmi {OFFICIAL_BANK.bankName.replace(/\s*\(BSI\)/, "")}{" "}
                a.n. {OFFICIAL_BANK.accountHolder} dan QRIS resmi KaryaKita. Abaikan permintaan transfer ke rekening lain.
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
