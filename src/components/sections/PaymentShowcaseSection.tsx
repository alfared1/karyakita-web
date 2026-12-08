"use client";

import React from "react";
import Link from "next/link";
import {
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Clock,
  FileCheck2,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/config/contacts";

export function PaymentShowcaseSection() {
  return (
    <section
      id="pembayaran"
      className="py-20 bg-[#F8FAF9] border-b border-[#CFE0D8] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F4C3A]" />
            METODE PEMBAYARAN RESMI KARYAKITA
          </span>
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1F2937]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Pembayaran Mudah &amp; Langsung via WhatsApp Resmi Studio
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563]">
            Seluruh transaksi layanan B2B maupun pendaftaran AI Academy dipandu langsung melalui WhatsApp resmi KaryaKita (+62 852-1564-5719) untuk verifikasi cepat, amanah, dan bebas riba.
          </p>
        </div>

        {/* Grid 3 Keunggulan Pembayaran Langsung via WhatsApp */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-[#0F4C3A] text-white p-6 shadow-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-[#FCD34D]" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FCD34D] text-[#0F4C3A]">
                  HOTLINE RESMI
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold">
                  WhatsApp Resmi KaryaKita
                </h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Terhubung langsung dengan tim admin &amp; keuangan studio.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/20 space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-emerald-200">
                  Nomor Resmi Studio
                </p>
                <p className="font-mono text-lg font-extrabold tracking-wider text-white">
                  +62 852-1564-5719
                </p>
                <p className="text-xs text-emerald-100">
                  Respon cepat untuk invoice &amp; konfirmasi pembayaran
                </p>
              </div>
            </div>
            <p className="text-[11px] text-emerald-100 leading-relaxed">
              Transaksi lebih personal, aman dari salah transfer, dan bebas biaya gateway tambahan.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8]">
                  SYARIAH DP 50%
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  Skema Transparan Tanpa Bunga
                </h3>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Untuk layanan B2B berlaku akad syariah DP 50% di awal dan pelunasan 50% setelah hasil pekerjaan disetujui bersama (Zero Riba &amp; Zero Gharar).
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#4B5563]">
              Untuk KaryaKita AI Academy Batch 1 cukup lunas Rp25.000 di awal.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#B45309] border border-amber-200 flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                  TERCATAT HUB OS
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  Tiket Order &amp; Monitoring Real-Time
                </h3>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Setiap pembayaran terkonfirmasi dicatat di KaryaKita Hub OS agar klien dapat memantau progres pengerjaan atau menerima link kelas secara resmi.
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#4B5563]">
              Disahkan oleh CFO &amp; tim keuangan dengan jejak audit transparan.
            </p>
          </div>
        </div>

        {/* Action CTA */}
        <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-base font-bold text-[#1F2937] flex items-center justify-center sm:justify-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0F4C3A]" />
              <span>Siap Melakukan Pemesanan atau Pembayaran?</span>
            </h3>
            <p className="text-xs text-[#4B5563]">
              Klik tombol WhatsApp untuk langsung terhubung dengan tim kami atau isi formulir pendaftaran resmi terlebih dahulu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
            <a
              href={buildWhatsAppUrl(
                undefined,
                "Halo tim KaryaKita, saya ingin berkonsultasi sekaligus melakukan pembayaran layanan KaryaKita."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] text-white shadow-sm flex items-center justify-center gap-1.5 transition"
            >
              <MessageCircle className="w-4 h-4 text-[#FCD34D]" />
              <span>Hubungi WhatsApp Pembayaran</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/daftar/ai-academy"
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold border border-[#0F4C3A] text-[#0F4C3A] bg-white hover:bg-[#EEF5F2] flex items-center justify-center gap-1.5 transition"
            >
              <span>Daftar AI Academy (Rp25rb)</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
