"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  FileText,
  Award,
  Video,
  ExternalLink,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { KaryaKitaLogo } from "@/components/brand/KaryaKitaLogo";
import { buildWhatsAppUrl, OFFICIAL_WA } from "@/config/contacts";
import { AcademySettings, DEFAULT_ACADEMY_SETTINGS } from "@/config/academy";

export default function MayarThankYouPage() {
  const [settings, setSettings] = useState<AcademySettings>(
    DEFAULT_ACADEMY_SETTINGS
  );

  useEffect(() => {
    let active = true;
    fetch("/api/public/academy-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && json.waGroupLink) {
          setSettings(json);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const waSupportUrl =
    buildWhatsAppUrl("Konfirmasi Pembayaran Mayar AI Academy Batch 1") ||
    `https://wa.me/${OFFICIAL_WA.number}`;

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#1F2937] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#CFE0D8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <KaryaKitaLogo variant="light" iconSize={32} />
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-[#4B5563] hover:text-[#0F4C3A] flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {/* Hero Status Card */}
        <section className="rounded-2xl bg-white border-2 border-[#0F4C3A] p-6 sm:p-8 shadow-md space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF5F2] border border-[#CFE0D8] text-[#0F4C3A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#10B981]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Pembayaran Diproses / Terverifikasi</span>
              </span>
              <h1
                className="text-xl sm:text-3xl font-extrabold text-[#1F2937]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Jazakumullahu Khairan! Pendaftaran Anda Diterima
              </h1>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                Terima kasih telah mendaftar di <b>KaryaKita AI Academy — Batch 1</b>. Pembayaran Anda melalui <b>Mayar</b> sedang diproses/terverifikasi oleh sistem keuangan kami (Akad <em>Ijarah</em> bebas riba).
              </p>
            </div>
          </div>

          {/* Primary Action: Grup WhatsApp Peserta Batch 1 */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#0F4C3A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FCD34D]">
                Langkah Wajib Peserta Batch 1
              </p>
              <p className="text-sm sm:text-base font-bold">
                Gabung Grup WhatsApp Resmi Peserta AI Academy
              </p>
              <p className="text-xs text-emerald-100">
                Seluruh pengingat jadwal, tautan sesi live, dan diskusi praktik dibagikan di grup ini.
              </p>
            </div>
            <a
              href={settings.waGroupLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shrink-0 shadow"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Gabung Grup WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Materi, Kelas Live, & E-Sertifikat */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 space-y-3 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EEF5F2] text-[#0F4C3A] flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-[#1F2937]">
                Ruang Kelas Live Interaktif
              </h2>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                {settings.scheduleLabel} melalui Google Meet bersama praktisi R&amp;D AI KaryaKita.
              </p>
            </div>
            <a
              href={settings.zoomLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] hover:bg-[#EEF5F2] text-[#0F4C3A] text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <span>Tautan Google Meet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 space-y-3 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#B45309] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-[#1F2937]">
                Template Prompt Pack AI
              </h2>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                Kumpulan <em>prompt engineering template</em> siap pakai untuk produktivitas studi, riset skripsi, dan bisnis UMKM.
              </p>
            </div>
            <a
              href={settings.promptPackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] hover:bg-[#EEF5F2] text-[#0F4C3A] text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <span>Akses Prompt Pack</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 space-y-3 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0F4C3A] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-[#1F2937]">
                E-Sertifikat Resmi KaryaKita
              </h2>
              <p className="text-xs text-[#4B5563] leading-relaxed">
                E-Sertifikat resmi terverifikasi akan diterbitkan dan dikirimkan ke email/WhatsApp Anda setelah sesi workshop selesai.
              </p>
            </div>
            <a
              href={waSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] hover:bg-[#EEF5F2] text-[#0F4C3A] text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <span>Konfirmasi ke Admin WA</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
