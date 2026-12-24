"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Calendar,
  Clock,
  Video,
  CheckCircle,
  MessageCircle,
} from "lucide-react";
import { KaryaKitaLogo } from "@/components/brand/KaryaKitaLogo";
import { WhatsAppPayButton } from "@/components/payment-gate";
import { formatRupiah } from "@/types/payment-gate";
import { AcademySettings, DEFAULT_ACADEMY_SETTINGS } from "@/config/academy";
import {
  ACADEMY_WORKSHOP_ORIGINAL,
  ACADEMY_WORKSHOP_PRICE,
  ACADEMY_WORKSHOP_PRICE_LABEL,
  ACADEMY_WORKSHOP_REGULAR_PRICE,
} from "@/data/academy";

export default function DaftarAIAcademyPage() {
  // Form State
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [institution, setInstitution] = useState("Mahasiswa");
  const [ticketOption, setTicketOption] = useState<"batch1_promo" | "regular">("batch1_promo");
  const [academySettings, setAcademySettings] = useState<AcademySettings>(
    DEFAULT_ACADEMY_SETTINGS
  );

  useEffect(() => {
    let active = true;
    fetch("/api/public/academy-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && json.workshopTitle) {
          setAcademySettings(json);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const ticketPrice = ticketOption === "batch1_promo" ? ACADEMY_WORKSHOP_PRICE : ACADEMY_WORKSHOP_REGULAR_PRICE;

  const validateFormFields = (): string | null => {
    if (name.trim().length < 2) {
      return "Nama lengkap wajib diisi minimal 2 karakter.";
    }
    const cleanWa = whatsapp.trim().replace(/[-\s]/g, "");
    if (!cleanWa.startsWith("08") && !cleanWa.startsWith("628") && !cleanWa.startsWith("+628")) {
      return "Nomor WhatsApp wajib menggunakan format Indonesia (contoh: 081234567890).";
    }
    if (!email.trim().includes("@")) {
      return "Alamat email aktif wajib diisi dengan benar.";
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#1F2937] flex flex-col">
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#CFE0D8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <KaryaKitaLogo variant="light" iconSize={32} />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-[#065F46] border border-emerald-200 items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Jalur Pendaftaran Cepat (&lt; 2 Menit)
            </span>
            <Link
              href="/#academy"
              className="text-xs font-semibold text-[#4B5563] hover:text-[#0F4C3A]"
            >
              Kembali ke Web &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] inline-flex items-center gap-1.5">
                {academySettings.batchBadge}
              </span>
              <h1
                className="text-2xl sm:text-4xl font-extrabold text-[#1F2937]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Pendaftaran &amp; Checkout Cepat Workshop AI
              </h1>
              <p className="text-sm text-[#4B5563]">
                Kuasai AI praktis untuk automasi tugas kuliah, riset skripsi, dan efisiensi kerja harian dalam 1 sesi live hands-on interaktif.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Kolom Kiri: Rincian Manfaat & Jadwal (5 Kolom) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="border-b border-[#CFE0D8] pb-4">
                    <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
                      Jadwal Workshop Live
                    </span>
                    <h3 className="text-base font-bold text-[#1F2937] mt-1">
                      {academySettings.workshopTitle}
                    </h3>
                  </div>

                  <div className="space-y-3 text-xs text-[#374151]">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                      <span><b>Hari &amp; Tanggal:</b> {academySettings.workshopDate}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                      <span><b>Waktu:</b> {academySettings.workshopTime}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Video className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                      <span><b>Platform:</b> {academySettings.workshopPlatform}</span>
                    </div>
                  </div>

                  <div className="border-t border-[#CFE0D8] pt-4 space-y-2.5">
                    <span className="text-xs font-bold text-[#0F4C3A] block">
                      Paket yang Anda Dapatkan:
                    </span>
                    <ul className="space-y-2 text-xs text-[#4B5563]">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Akses Rekaman Kelas Sepuasnya (Lifetime)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Template Prompt Pack Siap Pakai KaryaKita</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>E-Sertifikat Resmi Terverifikasi KaryaKita AI Academy</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Grup Diskusi &amp; Networking Eksklusif</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Sharia Trust Box */}
                <div className="p-4 rounded-xl bg-[#EEF5F2] border border-[#CFE0D8] text-xs text-[#0F4C3A] space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Akad Ijarah (Upah Edukasi Sah &amp; Halal)</span>
                  </p>
                  <p className="text-[11px] text-[#4B5563] leading-relaxed">
                    Biaya yang dibayarkan murni untuk jasa pendampingan edukasi tanpa biaya tersembunyi (<em>zero gharar</em>).
                  </p>
                </div>
              </div>

              {/* Kolom Kanan: Form Pendaftaran (7 Kolom) */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 sm:p-8 shadow-xs space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#1F2937]">
                      Lengkapi Data Peserta
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Tautan akses Google Meet dan materi akan dikirimkan ke nomor WhatsApp dan email ini.
                    </p>
                  </div>

                  {/* Pilihan Tiket */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#374151]">
                      Pilih Kategori Tiket:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => setTicketOption("batch1_promo")}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          ticketOption === "batch1_promo"
                            ? "border-[#0F4C3A] bg-[#EEF5F2] ring-2 ring-[#0F4C3A]/20"
                            : "border-[#CFE0D8] bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B45309] text-white">
                            Early Bird
                          </span>
                          <span className="text-xs text-gray-400 line-through">{ACADEMY_WORKSHOP_ORIGINAL}</span>
                        </div>
                        <p className="text-base font-extrabold text-[#0F4C3A] tabular-nums">
                          {ACADEMY_WORKSHOP_PRICE_LABEL}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">Early bird 30 kursi pertama</p>
                      </div>

                      <div
                        onClick={() => setTicketOption("regular")}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          ticketOption === "regular"
                            ? "border-[#0F4C3A] bg-[#EEF5F2] ring-2 ring-[#0F4C3A]/20"
                            : "border-[#CFE0D8] bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-200 text-gray-700">
                            Reguler
                          </span>
                        </div>
                        <p className="text-base font-extrabold text-[#1F2937] tabular-nums">
                          {ACADEMY_WORKSHOP_ORIGINAL}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">Harga normal workshop</p>
                      </div>
                    </div>
                  </div>

                    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        Nama Lengkap (Sesuai E-Sertifikat) *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Muhammad Fulan"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] bg-[#F8FAF9]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#374151] mb-1">
                          Nomor WhatsApp Aktif *
                        </label>
                        <input
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="081234567890"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] bg-[#F8FAF9]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#374151] mb-1">
                          Alamat Email Aktif *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="fulan@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] bg-[#F8FAF9]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1">
                        Status / Instansi *
                      </label>
                      <select
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] bg-[#F8FAF9]"
                      >
                        <option value="Mahasiswa">Mahasiswa / Pelajar</option>
                        <option value="UMKM">Pelaku Usaha / UMKM</option>
                        <option value="Profesional">Karyawan / Profesional</option>
                        <option value="Umum">Umum / Pencari Kerja</option>
                      </select>
                    </div>

                    {/* Pembayaran & Pendaftaran Langsung via WhatsApp Resmi */}
                    <div className="pt-2 space-y-3">
                      <div className="rounded-xl bg-[#EEF5F2] border border-[#CFE0D8] p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0F4C3A] flex items-center gap-1.5">
                            <MessageCircle className="w-4 h-4 text-[#B45309]" />
                            <span>Pendaftaran &amp; Pembayaran Langsung via WhatsApp Resmi</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0F4C3A] text-white">
                            Respon Cepat
                          </span>
                        </div>
                        <WhatsAppPayButton
                          amountIdr={ticketPrice}
                          serviceTitle={`${academySettings.batchBadge} (${
                            ticketOption === "batch1_promo" ? `Early Bird ${ACADEMY_WORKSHOP_PRICE_LABEL}` : `Reguler ${ACADEMY_WORKSHOP_ORIGINAL}`
                          })`}
                          customerName={name.trim()}
                          label={`Daftar & Bayar via WhatsApp (${formatRupiah(ticketPrice)})`}
                          validateBeforeSubmit={validateFormFields}
                          customGreeting={`Assalamu'alaikum / Halo tim KaryaKita, saya ingin mendaftar & membayar workshop:\n• Program: ${academySettings.batchBadge}\n• Topik: ${academySettings.workshopTitle}\n• Jadwal Live: ${academySettings.workshopDate} · ${academySettings.workshopTime}\n• Paket Tiket: ${ticketOption === "batch1_promo" ? "Batch 1 Early Bird (Rp25.000)" : "Reguler (Rp75.000)"}\n• Nama Lengkap: ${name.trim()}\n• No. WhatsApp: ${whatsapp.trim().replace(/[-\s]/g, "")}\n• Email: ${email.trim().toLowerCase()}\n• Status/Instansi: ${institution}\n\nMohon info instruksi pembayarannya. Terima kasih.`}
                        />
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
      </main>
    </div>
  );
}
