"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  ShieldCheck,
  Loader2,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { formatRupiah } from "@/types/payment-gate";
import { MAYAR_SHARIA_CHANNELS_NOTE } from "@/config/mayar";

export interface MayarCreateOrderPayload {
  scheme: "PUBLIC_FULL_100" | "B2B_SPLIT_50_50";
  unitCode: string;
  customerName: string;
  customerWhatsapp: string;
  customerEmail: string;
  organization?: string | null;
  notes?: string | null;
  batchId?: string;
  packageId?: string;
  contractValueIdr?: number;
}

interface MayarPayButtonProps {
  orderCode?: string;
  portalToken?: string;
  createOrderPayload?: MayarCreateOrderPayload;
  validateBeforeSubmit?: () => string | null;
  amountIdr?: number;
  label?: string;
  onFallbackToManual?: () => void;
  className?: string;
}

export function MayarPayButton({
  orderCode,
  portalToken,
  createOrderPayload,
  validateBeforeSubmit,
  amountIdr,
  label,
  onFallbackToManual,
  className = "",
}: MayarPayButtonProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [activeOrderCode, setActiveOrderCode] = useState<string | null>(
    orderCode || null
  );

  const mayarMode = (
    process.env.NEXT_PUBLIC_MAYAR_MODE || "PAYMENT_LINK"
  ).toUpperCase();
  const academyPaymentLinkUrl =
    process.env.NEXT_PUBLIC_MAYAR_ACADEMY_URL?.trim() || "";

  const isPublicAcademy =
    !createOrderPayload ||
    createOrderPayload.scheme === "PUBLIC_FULL_100" ||
    createOrderPayload.unitCode === "academy";

  const handlePayViaMayar = async () => {
    setInfoMsg(null);

    if (validateBeforeSubmit) {
      const validationErr = validateBeforeSubmit();
      if (validationErr) {
        setInfoMsg(validationErr);
        return;
      }
    }

    // Mode A Fast Launch (PAYMENT_LINK) tanpa API Key jika link produk Academy tersedia & belum ada form lengkap
    if (
      mayarMode === "PAYMENT_LINK" &&
      isPublicAcademy &&
      !academyPaymentLinkUrl
    ) {
      if (onFallbackToManual) {
        onFallbackToManual();
        return;
      }
      setInfoMsg(
        "Tautan Mayar Payment Link belum dipasang. Silakan gunakan Transfer Manual Bank Syariah (BSI 7350300672)."
      );
      return;
    }

    // Jika Mode PAYMENT_LINK dan user klik langsung tanpa API, atau API create membalikkan checkoutUrl
    setIsProcessing(true);
    try {
      const res = await fetch("/api/payment/mayar/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(portalToken ? { portalToken } : {}),
          ...(orderCode ? { orderCode } : {}),
          ...(createOrderPayload || {}),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        // Jika Mode A punya NEXT_PUBLIC_MAYAR_ACADEMY_URL untuk AI Academy, buka langsung
        if (
          json.code === "MAYAR_NOT_CONFIGURED" &&
          isPublicAcademy &&
          academyPaymentLinkUrl
        ) {
          setCheckoutUrl(academyPaymentLinkUrl);
          window.open(academyPaymentLinkUrl, "_blank", "noopener,noreferrer");
          return;
        }
        throw new Error(
          json.error ||
            "Gagal menyiapkan pembayaran Mayar. Silakan gunakan Transfer Manual BSI 7350300672."
        );
      }

      const targetCheckoutUrl: string = json.checkoutUrl;
      const targetOrderCode: string = json.orderCode;
      setCheckoutUrl(targetCheckoutUrl);
      setActiveOrderCode(targetOrderCode);

      if (targetCheckoutUrl) {
        const opened = window.open(
          targetCheckoutUrl,
          "_blank",
          "noopener,noreferrer"
        );
        if (!opened) {
          window.location.href = targetCheckoutUrl;
          return;
        }
        if (targetOrderCode && json.mode === "HEADLESS_API") {
          router.push(`/status/${targetOrderCode}?payment=verifying`);
        }
      }
    } catch (err: unknown) {
      setInfoMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat menyiapkan pembayaran Mayar."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const buttonText =
    label ||
    (amountIdr
      ? `Bayar Instan via Mayar (QRIS / VA / E-Wallet · ${formatRupiah(amountIdr)})`
      : "Bayar Instan via Mayar (QRIS / VA / E-Wallet)");

  return (
    <div className={`space-y-3 ${className}`}>
      <button
        type="button"
        onClick={handlePayViaMayar}
        disabled={isProcessing}
        className="w-full min-h-[46px] py-3 px-5 rounded-xl text-xs sm:text-sm font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] disabled:opacity-50 text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Menyiapkan Checkout Mayar...</span>
          </>
        ) : (
          <>
            <Zap className="w-4 h-4 text-[#FCD34D] shrink-0" />
            <span>{buttonText}</span>
          </>
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
        <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{MAYAR_SHARIA_CHANNELS_NOTE}</span>
        </span>
      </div>

      {checkoutUrl && (
        <div className="p-3 rounded-xl bg-[#EEF5F2] border border-[#CFE0D8] text-xs text-[#0F4C3A] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Halaman pembayaran Mayar siap. Klik tombol di kanan bila jendela checkout belum terbuka:
          </span>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0F4C3A] text-white font-bold text-[11px] inline-flex items-center gap-1 hover:bg-[#1A6B52]"
            >
              <span>Buka Checkout Mayar</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            {activeOrderCode && (
              <button
                type="button"
                onClick={() =>
                  router.push(`/status/${activeOrderCode}?payment=verifying`)
                }
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-[#CFE0D8] text-[#0F4C3A] font-bold text-[11px] hover:bg-gray-50"
              >
                Pantau Status #{activeOrderCode}
              </button>
            )}
          </div>
        </div>
      )}

      {infoMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>

          {onFallbackToManual && (
            <div className="pl-6">
              <button
                type="button"
                onClick={onFallbackToManual}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-emerald-700 text-white font-bold text-[11px] hover:bg-emerald-800 transition"
              >
                Lanjut via Transfer Manual BSI 7350300672 (0% Admin)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
