"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Server,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  RefreshCw,
  Landmark,
} from "lucide-react";
import {
  PAYMENT_PROVIDERS,
  PAYMENT_METHODS,
  INTEGRATION_CHANNELS,
  GATEWAY_ACTIVATION_STAGES,
  estimateGatewayFee,
  PaymentMethodCode,
} from "@/config/payment-methods";
import { PublicOrderDTO, formatRupiah } from "@/types/payment-gate";

interface GatewayStatusData {
  operationalState: string;
  activeGatewayProvider: string;
  isMayarConfigured: boolean;
  isMayarProduction: boolean;
  mayarMode?: string;
  isXenditConfigured: boolean;
  isDokuConfigured: boolean;
  isFaspayConfigured: boolean;
  webhookEndpoint: string;
  settlementAccount: {
    bankName: string;
    accountNo: string;
    accountHolder: string;
  };
}

interface AdminGatewayConsoleProps {
  cfoPin: string;
  orders: PublicOrderDTO[];
  onSimulated: () => void;
}

export function AdminGatewayConsole({
  cfoPin,
  orders,
  onSimulated,
}: AdminGatewayConsoleProps) {
  const [status, setStatus] = useState<GatewayStatusData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Calculator State
  const [calcAmount, setCalcAmount] = useState("1250000");
  const [calcMethod, setCalcMethod] = useState<PaymentMethodCode>("GOPAY");

  // Sandbox Simulator State
  const waitingOrders = orders.filter(
    (o) =>
      o.paymentGateStatus === "WAITING_FULL_100" ||
      o.paymentGateStatus === "LOCKED_WAITING_DP" ||
      o.paymentGateStatus === "WAITING_FINAL_50" ||
      o.paymentGateStatus === "VERIFYING_PROOF"
  );
  const [selectedOrderCode, setSelectedOrderCode] = useState("");
  const effectiveOrderCode = selectedOrderCode || waitingOrders[0]?.orderCode || "";
  const [simMethod, setSimMethod] = useState<PaymentMethodCode>("GOPAY");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const loadGatewayStatus = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/gateway", {
        headers: { "x-cfo-pin": cfoPin },
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setStatus(json.status);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/gateway", {
      headers: { "x-cfo-pin": cfoPin },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (active && ok && json.status) {
          setStatus(json.status);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cfoPin]);

  const handleRunSandboxTest = async () => {
    if (!effectiveOrderCode) return;
    setIsSimulating(true);
    setSimResult(null);
    try {
      const res = await fetch("/api/admin/gateway", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cfo-pin": cfoPin,
        },
        body: JSON.stringify({
          orderCode: effectiveOrderCode,
          methodCode: simMethod,
          pin: cfoPin,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Simulasi gagal.");
      }
      setSimResult({
        ok: true,
        message: `Sandbox Settlement Sukses untuk ${effectiveOrderCode} (${simMethod}) → Status: ${json.afterStatus}. Tersinkron ke KaryaKita Hub!`,
      });
      onSimulated();
    } catch (err: unknown) {
      setSimResult({
        ok: false,
        message: err instanceof Error ? err.message : "Gagal menjalankan simulasi",
      });
    } finally {
      setIsSimulating(false);
    }
  };

  const feePreview = estimateGatewayFee(
    Math.max(0, parseInt(calcAmount.replace(/\D/g, ""), 10) || 0),
    calcMethod
  );

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5EBE8] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F4C3A] text-white flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#1F2937]">
                Pusat Konfigurasi Payment Gateway &amp; Mode Sandbox
              </h2>
              <p className="text-xs text-[#4B5563]">
                Monitoring kesiapan Mayar (Payment Link &amp; Headless API V2) &amp; Rekening Settlement BSI.
              </p>
            </div>
          </div>
          <button
            onClick={loadGatewayStatus}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] hover:bg-[#D8EAE2] flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Cek Env Server</span>
          </button>
        </div>

        {status && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#EEF5F2] border border-[#CFE0D8] space-y-1">
              <span className="text-[11px] font-bold text-[#6B7280] uppercase">
                Rekening Settlement Utama
              </span>
              <p className="font-bold text-[#0F4C3A] text-sm">
                {status.settlementAccount.bankName}
              </p>
              <p className="font-mono font-extrabold text-gray-900">
                {status.settlementAccount.accountNo}
              </p>
              <p className="text-[11px] text-gray-700">
                a.n. {status.settlementAccount.accountHolder}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] space-y-1">
              <span className="text-[11px] font-bold text-[#6B7280] uppercase">
                Status Operasional &amp; Webhook
              </span>
              <p className="font-bold text-gray-900">
                Mode:{" "}
                <span className="text-[#0F4C3A]">{status.operationalState}</span>
              </p>
              <p className="text-[11px] text-gray-600">
                Endpoint Webhook: <code className="font-mono bg-white px-1.5 py-0.5 rounded border">{status.webhookEndpoint}</code>
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold">
                Webhook Guard &amp; Idempotensi Aktif
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] space-y-1.5">
              <span className="text-[11px] font-bold text-[#6B7280] uppercase">
                Koneksi Env Penyedia Gateway
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="flex items-center gap-1">
                  {status.isMayarConfigured ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>Mayar {status.isMayarProduction ? "(Prod)" : "(Sandbox)"}</span>
                </div>
                <div className="flex items-center gap-1">
                  {status.isXenditConfigured ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>Xendit</span>
                </div>
                <div className="flex items-center gap-1">
                  {status.isDokuConfigured ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-gray-400" />
                  )}
                  <span>DOKU</span>
                </div>
                <div className="flex items-center gap-1">
                  {status.isFaspayConfigured ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-gray-400" />
                  )}
                  <span>Faspay</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tahap 2: Interactive Sandbox Webhook Tester + Kalkulator MDR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sandbox Simulator */}
        <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">
                Uji Coba Mode Sandbox (Simulasi Webhook Settlement)
              </h3>
              <p className="text-[11px] text-[#6B7280]">
                Simulasikan notifikasi sukses dari E-Wallet / Virtual Account untuk menguji sinkronisasi ke KaryaKita Hub.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#374151] mb-1">
                Pilih Order Tiket (Menunggu Bayar / Verifikasi):
              </label>
              <select
                value={effectiveOrderCode}
                onChange={(e) => setSelectedOrderCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] font-mono"
              >
                {waitingOrders.length === 0 ? (
                  <option value="">Tidak ada order menunggu bayar</option>
                ) : (
                  waitingOrders.map((o) => (
                    <option key={o.orderCode} value={o.orderCode}>
                      {o.orderCode} · {o.customerName} ({formatRupiah(o.requiredAmountIdr)})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#374151] mb-1">
                Simulasi Kanal Pembayaran:
              </label>
              <select
                value={simMethod}
                onChange={(e) => setSimMethod(e.target.value as PaymentMethodCode)}
                className="w-full px-3 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9]"
              >
                {PAYMENT_METHODS.filter((m) => m.code !== "BSI_DIRECT").map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name} ({m.feeLabel})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleRunSandboxTest}
              disabled={!effectiveOrderCode || isSimulating}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 transition shadow-sm"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menjalankan Webhook Sandbox...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Simulasikan Pembayaran Sukses (Mode Sandbox)</span>
                </>
              )}
            </button>

            {simResult && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  simResult.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-900"
                }`}
              >
                {simResult.message}
              </div>
            )}
          </div>
        </div>

        {/* Kalkulator Potongan MDR */}
        <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#0F4C3A]" />
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">
                Kalkulator Estimasi MDR &amp; Settlement Bersih
              </h3>
              <p className="text-[11px] text-[#6B7280]">
                Hitung estimasi potongan Merchant Discount Rate (MDR) untuk E-Wallet 1,5%–2% &amp; VA Rp4.000–Rp4.500.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  Nominal Kontrak / DP (Rp):
                </label>
                <input
                  type="number"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  Kanal Pembayaran:
                </label>
                <select
                  value={calcMethod}
                  onChange={(e) => setCalcMethod(e.target.value as PaymentMethodCode)}
                  className="w-full px-3 py-2 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9]"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.shortName} ({m.feeLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Estimasi Biaya MDR / VA:</span>
                <span className="font-mono font-bold text-amber-800">
                  {formatRupiah(feePreview.feeIdr)} ({feePreview.label})
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="font-semibold text-gray-800">
                  Total Bayar (Jika dibebankan ke Klien):
                </span>
                <span className="font-mono font-extrabold text-[#0F4C3A]">
                  {formatRupiah(feePreview.totalPayIdr)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-800">
                  Dana Settlement Masuk ke BSI 7350300672 (H+1 s/d H+3):
                </span>
                <span className="font-mono font-bold text-emerald-700">
                  {formatRupiah(
                    Math.max(
                      0,
                      (parseInt(calcAmount.replace(/\D/g, ""), 10) || 0) - feePreview.feeIdr
                    )
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Referensi Penyedia & 4 Tahapan Aktivasi */}
      <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-5">
        <h3 className="text-sm font-bold text-[#1F2937] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
          <span>Perbandingan Penyedia Gateway, Integrasi &amp; Panduan Aktivasi KYB/KYC</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PAYMENT_PROVIDERS.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] space-y-2 text-xs"
            >
              <div>
                <p className="font-extrabold text-[#0F4C3A] text-sm">{p.name}</p>
                <p className="text-[10px] text-gray-500">{p.ecosystem}</p>
              </div>
              <p className="text-[11px] text-[#374151] leading-snug">
                {p.strength}
              </p>
              <div className="pt-2 border-t border-gray-200 text-[10px] space-y-0.5 text-gray-600">
                <p>• E-Wallet: <b>{p.mdrRates.ewallet}</b></p>
                <p>• VA Bank: <b>{p.mdrRates.virtualAccount}</b></p>
                <p>• Settlement: <b>{p.settlementSla}</b></p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-[#0F4C3A]">
              Matriks Metode Integrasi
            </h4>
            {INTEGRATION_CHANNELS.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] text-xs space-y-0.5">
                <div className="font-bold text-gray-900">{c.method} — <span className="text-[#0F4C3A]">{c.complexity}</span></div>
                <div className="text-[11px] text-gray-600">{c.platform}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-[#0F4C3A]">
              Roadmap Go-Live (4 Tahapan)
            </h4>
            {GATEWAY_ACTIVATION_STAGES.map((s) => (
              <div key={s.step} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] text-xs space-y-0.5">
                <div className="font-bold text-gray-900">
                  {s.step}. {s.title} <span className="text-[10px] text-[#0F4C3A]">({s.duration})</span>
                </div>
                <div className="text-[11px] text-gray-600">{s.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
