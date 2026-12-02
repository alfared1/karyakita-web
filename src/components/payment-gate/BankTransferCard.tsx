"use client";

import React, { useState, useEffect } from "react";
import {
  Copy,
  Check,
  Building2,
  ShieldCheck,
  Wallet,
  Landmark,
  ExternalLink,
  Loader2,
  Info,
  Sparkles,
} from "lucide-react";
import { DEFAULT_BANK_SYARIAH, BankConfig, formatRupiah } from "@/types/payment-gate";
import {
  PAYMENT_METHODS,
  PaymentCategoryId,
  PaymentMethodCode,
  estimateGatewayFee,
  getPaymentMethodByCode,
} from "@/config/payment-methods";
import { PaymentCountdownTimer } from "./PaymentCountdownTimer";
import { computePaymentExpiresAt, getMethodExpiryMinutes } from "@/lib/payment/expiry";

interface GatewaySessionResponse {
  mode: string;
  operationalState: string;
  provider: string;
  isLiveGateway: boolean;
  paymentLinkUrl?: string;
  vaNumber?: string;
  expiresAt?: string;
  message: string;
  steps: string[];
}

interface BankTransferCardProps {
  requiredAmountIdr: number;
  orderCode: string;
  bankConfig?: BankConfig;
  title?: string;
  allowGatewayTab?: boolean;
  initialMethodCode?: string | null;
  initialExpiresAt?: string | null;
  onExpiryRenewed?: () => void;
}

const CATEGORY_TABS: Array<{
  id: PaymentCategoryId;
  label: string;
  subLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "bsi_direct",
    label: "BSI Direct",
    subLabel: "0% Admin",
    icon: Building2,
  },
  {
    id: "ewallet",
    label: "E-Wallet",
    subLabel: "GoPay/DANA/OVO",
    icon: Wallet,
  },
  {
    id: "va_bank",
    label: "VA / Bank",
    subLabel: "BRI/BCA/Mandiri",
    icon: Landmark,
  },
];

export function BankTransferCard({
  requiredAmountIdr,
  orderCode,
  bankConfig = DEFAULT_BANK_SYARIAH,
  title = "Instruksi Pembayaran Resmi KaryaKita",
  allowGatewayTab = true,
  initialMethodCode = "BSI_DIRECT",
  initialExpiresAt = null,
  onExpiryRenewed,
}: BankTransferCardProps) {
  const initialDef = getPaymentMethodByCode(initialMethodCode);
  const [activeCategory, setActiveCategory] = useState<PaymentCategoryId>(
    initialDef.category
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodCode>(
    initialDef.code
  );
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [isLoadingGateway, setIsLoadingGateway] = useState(false);
  const [gatewaySession, setGatewaySession] =
    useState<GatewaySessionResponse | null>(null);
  const [expiresAtIso, setExpiresAtIso] = useState<string>(
    () =>
      initialExpiresAt ||
      computePaymentExpiresAt(getMethodExpiryMinutes(initialDef.code))
  );

  const activeDef = getPaymentMethodByCode(selectedMethod);
  const feeInfo = estimateGatewayFee(requiredAmountIdr, selectedMethod);
  const formattedAccountNo = bankConfig.accountNo.replace(
    /(\d{4})(?=\d)/g,
    "$1 "
  );

  useEffect(() => {
    const def = getPaymentMethodByCode(initialMethodCode);
    setActiveCategory(def.category);
    setSelectedMethod(def.code);
  }, [initialMethodCode]);

  useEffect(() => {
    if (initialExpiresAt) {
      setExpiresAtIso(initialExpiresAt);
    }
  }, [initialExpiresAt]);

  const syncMethodWithGateway = async (methodCode: PaymentMethodCode) => {
    setSelectedMethod(methodCode);
    if (!orderCode) {
      setGatewaySession(null);
      return;
    }

    setIsLoadingGateway(true);
    try {
      const res = await fetch(`/api/public/orders/${orderCode}/gateway`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ methodCode }),
      });
      const json = await res.json();
      if (res.ok && json.instructions) {
        setGatewaySession(json.instructions);
        if (json.instructions.expiresAt) {
          setExpiresAtIso(json.instructions.expiresAt);
        }
      } else {
        setGatewaySession(null);
      }
    } catch {
      setGatewaySession(null);
    } finally {
      setIsLoadingGateway(false);
    }
  };

  const handleCategoryChange = (cat: PaymentCategoryId) => {
    setActiveCategory(cat);
    const firstInCat = PAYMENT_METHODS.find((m) => m.category === cat);
    if (firstInCat) {
      syncMethodWithGateway(firstInCat.code);
    }
  };

  const handleCopy = async (
    text: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {}
  };

  const categoryMethods = PAYMENT_METHODS.filter(
    (m) => m.category === activeCategory
  );

  return (
    <div className="w-full rounded-2xl bg-white border border-[#CFE0D8] shadow-xs overflow-hidden">
      {/* Header Card */}
      <div className="bg-[#EEF5F2] px-5 py-4 border-b border-[#CFE0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0F4C3A]">{title}</h3>
            <p className="text-[11px] text-[#4B5563]">
              Rekening Utama BSI · GoPay, DANA, OVO, ShopeePay, LinkAja · VA Bank Negara &amp; Swasta
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-[#065F46] border border-emerald-200 inline-flex items-center gap-1 self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
          Akad Amanah &amp; Zero Gharar
        </span>
      </div>

      {/* Category Switch Tabs */}
      {allowGatewayTab && (
        <div className="grid grid-cols-3 border-b border-[#CFE0D8] bg-[#F8FAF9]">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleCategoryChange(tab.id)}
                className={`py-3 px-2 text-center transition-all flex flex-col items-center justify-center gap-0.5 border-b-2 ${
                  isActive
                    ? "bg-white text-[#0F4C3A] border-[#0F4C3A] font-bold"
                    : "border-transparent text-[#6B7280] hover:text-[#1F2937] hover:bg-white/60 font-medium"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </div>
                <span className="text-[10px] opacity-75">{tab.subLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Body Card */}
      <div className="p-5 sm:p-6 space-y-5">
        {/* Sub-pilihan metode untuk kategori E-Wallet & VA Bank */}
        {allowGatewayTab && categoryMethods.length > 1 && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#374151] block">
              Pilih Kanal{" "}
              {activeCategory === "ewallet"
                ? "Dompet Digital (E-Wallet)"
                : "Bank Negara & Swasta"}
              :
            </label>
            <div className="flex flex-wrap gap-2">
              {categoryMethods.map((method) => {
                const isSelected = selectedMethod === method.code;
                return (
                  <button
                    key={method.code}
                    type="button"
                    onClick={() => syncMethodWithGateway(method.code)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-[#0F4C3A] text-white border-[#0F4C3A] shadow-xs"
                        : "bg-[#F8FAF9] text-[#374151] border-[#CFE0D8] hover:border-[#0F4C3A]"
                    }`}
                  >
                    <span>{method.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Live Payment Expiry / Countdown Timer */}
        {orderCode && (
          <PaymentCountdownTimer
            orderCode={orderCode}
            expiresAtIso={expiresAtIso}
            methodCode={selectedMethod}
            methodShortName={activeDef.shortName}
            onRenewed={(newExpiresAt) => {
              setExpiresAtIso(newExpiresAt);
              onExpiryRenewed?.();
            }}
          />
        )}

        {/* Box Nominal Wajib Transfer */}
        <div className="rounded-xl bg-[#F8FAF9] border border-[#CFE0D8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#6B7280]">
              Nominal Tagihan Proyek ({activeDef.shortName}):
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0F4C3A] tabular-nums tracking-tight">
              {formatRupiah(requiredAmountIdr)}
            </p>
            {activeCategory !== "bsi_direct" ? (
              <p className="text-[11px] text-[#4B5563] mt-0.5">
                Transfer langsung ke BSI: <b>Rp0 biaya gateway</b> · Via Payment Gateway:{" "}
                <span className="text-amber-800 font-semibold">{feeInfo.label}</span>
              </p>
            ) : (
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                Bebas potongan MDR (0% Admin) · Masuk penuh 100% ke kas Syirkah.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(requiredAmountIdr.toString(), setCopiedAmount)
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border border-[#CFE0D8] bg-white hover:bg-[#EEF5F2] text-[#0F4C3A] transition-all flex items-center justify-center gap-1.5 self-start sm:self-center shrink-0"
          >
            {copiedAmount ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">✓ Nominal Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#0F4C3A]" />
                <span>Salin Nominal</span>
              </>
            )}
          </button>
        </div>

        {/* Status Loading Gateway */}
        {isLoadingGateway && (
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-center gap-2 text-xs text-sky-900">
            <Loader2 className="w-4 h-4 animate-spin text-sky-700" />
            <span>Menyiapkan sesi kanal pembayaran {activeDef.shortName}...</span>
          </div>
        )}

        {/* Jika Live Payment Gateway (Midtrans / Xendit) Aktif */}
        {gatewaySession?.isLiveGateway && gatewaySession.paymentLinkUrl && (
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-[#0F4C3A] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F4C3A] text-white inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#FCD34D]" />
                {gatewaySession.provider}
              </span>
              <span className="text-[11px] font-semibold text-emerald-800">
                Verifikasi Otomatis Instan
              </span>
            </div>
            <p className="text-xs text-[#1F2937] leading-relaxed">
              {gatewaySession.message}
            </p>
            <a
              href={gatewaySession.paymentLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-[#0F4C3A] hover:bg-[#1A6B52] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
            >
              <span>Buka Payment Link {activeDef.shortName} Sekarang</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Rincian Rekening BSI Utama (Selalu Ditampilkan untuk Transfer Langsung / E-Wallet ke Bank / BI-FAST) */}
        <div className="rounded-xl border border-[#CFE0D8] p-4 space-y-3 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F4C3A] uppercase tracking-wider">
              {activeCategory === "bsi_direct"
                ? "Rekening Resmi Tujuan (BSI)"
                : `Bayar via ${activeDef.shortName} ke Rekening BSI Utama`}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8]">
              Kode Bank: 451
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-[#E5E7EB] gap-1">
            <span className="text-xs text-[#6B7280]">Bank Tujuan:</span>
            <span className="text-sm font-bold text-[#1F2937]">
              {bankConfig.bankName}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-[#E5E7EB] gap-2">
            <div>
              <span className="text-xs text-[#6B7280]">Nomor Rekening BSI:</span>
              <p className="font-mono text-lg sm:text-xl font-extrabold text-[#1F2937] tracking-wider">
                {formattedAccountNo}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopy(
                  bankConfig.accountNo.replace(/\s+/g, ""),
                  setCopiedAccount
                )
              }
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] text-white shadow-2xs transition-all flex items-center justify-center gap-1.5 self-start sm:self-center"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>✓ Rekening Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Rekening</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-xs text-[#6B7280]">Atas Nama Rekening:</span>
            <span className="text-sm font-bold text-[#1F2937]">
              {bankConfig.accountHolder}
            </span>
          </div>
        </div>

        {/* Langkah Pembayaran Sesuai Metode Terpilih */}
        <div className="rounded-xl bg-[#EEF5F2]/70 border border-[#CFE0D8] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F4C3A] flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              <span>Cara Pembayaran via {activeDef.shortName}:</span>
            </span>
            {activeCategory !== "bsi_direct" && !gatewaySession?.isLiveGateway && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Mode Hybrid / BI-FAST Aktif
              </span>
            )}
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#374151] leading-relaxed">
            {(gatewaySession?.isLiveGateway
              ? activeDef.stepsGatewayAuto
              : activeDef.stepsDirectFallback
            ).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Berita Transfer Catatan */}
        <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-200/60 text-xs text-blue-900 flex items-center justify-between gap-2">
          <span>
            Cantumkan kode order pada berita/catatan transfer:{" "}
            <b className="font-mono">{orderCode}</b>
          </span>
          <button
            type="button"
            onClick={() => handleCopy(orderCode, setCopiedCode)}
            className="px-2.5 py-1 rounded-md bg-white border border-blue-200 text-[11px] font-bold text-blue-800 hover:bg-blue-100 transition shrink-0"
          >
            {copiedCode ? "✓ Tersalin" : "Salin Kode"}
          </button>
        </div>
      </div>
    </div>
  );
}
