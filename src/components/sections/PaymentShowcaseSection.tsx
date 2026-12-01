"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  QrCode,
  Wallet,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Zap,
  Layers,
} from "lucide-react";
import { DEFAULT_BANK_SYARIAH } from "@/types/payment-gate";
import {
  PAYMENT_PROVIDERS,
  PAYMENT_METHODS,
  INTEGRATION_CHANNELS,
  GATEWAY_ACTIVATION_STAGES,
} from "@/config/payment-methods";

export function PaymentShowcaseSection() {
  const ewalletList = PAYMENT_METHODS.filter((m) => m.category === "ewallet");
  const bankList = PAYMENT_METHODS.filter((m) => m.category === "va_bank");

  return (
    <section
      id="pembayaran"
      className="py-20 bg-[#F8FAF9] border-b border-[#CFE0D8] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F4C3A]" />
            METODE PEMBAYARAN &amp; ARSITEKTUR GATEWAY RESMI
          </span>
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1F2937]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Kemudahan Pembayaran Multi-Kanal Berstandar Amanah
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563]">
            Bayar langsung ke rekening syariah resmi studio (0% biaya admin) atau pilih QRIS, E-Wallet populer, dan Virtual Account bank negara maupun swasta.
          </p>
        </div>

        {/* Grid 4 Pilar Kanal Pembayaran */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. Rekening BSI Utama */}
          <div className="rounded-2xl bg-[#0F4C3A] text-white p-6 shadow-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#FCD34D]" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FCD34D] text-[#0F4C3A]">
                  UTAMA · 0% MDR
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold">
                  {DEFAULT_BANK_SYARIAH.bankName}
                </h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Transfer Langsung / BI-FAST (Kode 451)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/20 space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-emerald-200">
                  Nomor Rekening Resmi
                </p>
                <p className="font-mono text-lg font-extrabold tracking-wider text-white">
                  {DEFAULT_BANK_SYARIAH.accountNo}
                </p>
                <p className="text-xs text-emerald-100">
                  a.n. <b>{DEFAULT_BANK_SYARIAH.accountHolder}</b>
                </p>
              </div>
            </div>
            <p className="text-[11px] text-emerald-100 leading-relaxed">
              Cocok untuk transfer antar BSI maupun BI-FAST tanpa potongan gateway.
            </p>
          </div>

          {/* 2. QRIS Nasional */}
          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                  MDR ~0,7%
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  QRIS Nasional All-Payment
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Mendukung seluruh aplikasi pembayaran QRIS Indonesia.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["GoPay", "DANA", "OVO", "ShopeePay", "LinkAja", "m-Banking"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F8FAF9] border border-[#CFE0D8] text-[#374151]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
            <p className="text-[11px] text-[#4B5563]">
              Terintegrasi Payment Link &amp; Webhook status otomatis.
            </p>
          </div>

          {/* 3. Dompet Digital (E-Wallet) */}
          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                  MDR ~1,5% – 2%
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  Dompet Digital (E-Wallet)
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  5 kanal dompet digital terpopuler di Indonesia.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ewalletList.map((ew) => (
                  <span
                    key={ew.code}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${ew.accentBg} ${ew.accentText} ${ew.accentBorder}`}
                  >
                    {ew.shortName}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[#4B5563]">
              Dapat langsung checkout deeplink atau transfer ke BSI 7350300672.
            </p>
          </div>

          {/* 4. Bank Negara & Swasta */}
          <div className="rounded-2xl bg-white border border-[#CFE0D8] p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center">
                  <Landmark className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  VA ~Rp4.000–4.500
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F2937]">
                  Bank Negara &amp; Bank Swasta
                </h3>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Dukungan Virtual Account &amp; BI-FAST lintas bank nasional.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {bankList.map((bk) => (
                  <span
                    key={bk.code}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F8FAF9] border border-[#CFE0D8] text-[#374151]"
                  >
                    {bk.shortName}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[#4B5563]">
              Mendukung BRI, Mandiri, BNI, BTN, BCA, Permata, BSI, &amp; Bank Daerah.
            </p>
          </div>
        </div>

        {/* Arsitektur Hybrid Payment Gateway (3 Pilar User) */}
        <div className="rounded-3xl bg-white border border-[#CFE0D8] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5EBE8] pb-5">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1F2937] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#0F4C3A]" />
                <span>Arsitektur Sistem Payment Gateway KaryaKita</span>
              </h3>
              <p className="text-xs text-[#4B5563] mt-1">
                Dirancang adaptif: mendukung Transfer Syariah langsung sekaligus siap terhubung otomatis dengan ekosistem gateway Indonesia.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_PROVIDERS.map((p) => (
                <span
                  key={p.id}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8]"
                >
                  ✓ Ready: {p.name}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Metode Integrasi */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F4C3A] flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>Kanal Integrasi Tersedia</span>
              </h4>
              <div className="space-y-2.5">
                {INTEGRATION_CHANNELS.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1F2937]">
                        {ch.method}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-900">
                        {ch.complexity}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#0F4C3A]">
                      Platform: {ch.platform}
                    </p>
                    <p className="text-[11px] text-[#4B5563] leading-relaxed">
                      {ch.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Tahap Aktivasi & Settlement */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F4C3A] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>4 Tahap Aktivasi hingga Settlement</span>
              </h4>
              <div className="space-y-2.5">
                {GATEWAY_ACTIVATION_STAGES.map((st) => (
                  <div
                    key={st.step}
                    className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] flex items-start gap-3"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#0F4C3A] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {st.step}
                    </div>
                    <div className="space-y-0.5 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[#1F2937]">
                          {st.title}
                        </span>
                        <span className="text-[10px] font-semibold text-[#0F4C3A] bg-[#EEF5F2] px-2 py-0.5 rounded">
                          {st.duration}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4B5563] leading-relaxed">
                        {st.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E5EBE8]">
            <p className="text-xs text-[#4B5563]">
              Seluruh transaksi tercatat otomatis di <b>KaryaKita Hub OS</b> dan dilengkapi halaman monitoring klien real-time.
            </p>
            <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
              <Link
                href="/order"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] text-white shadow-sm flex items-center justify-center gap-1.5 transition"
              >
                <span>Pesan Proyek &amp; Pilih Pembayaran</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/daftar/ai-academy"
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold border border-[#0F4C3A] text-[#0F4C3A] bg-white hover:bg-[#EEF5F2] flex items-center justify-center gap-1.5 transition"
              >
                <span>Daftar AI Academy (Rp25rb)</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
