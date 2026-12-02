"use client";

import React, { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  Zap,
  ShieldCheck,
  Loader2,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { formatRupiah } from "@/types/payment-gate";

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

export interface MidtransCreateOrderPayload {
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

interface MidtransPayButtonProps {
  orderCode?: string;
  portalToken?: string;
  createOrderPayload?: MidtransCreateOrderPayload;
  validateBeforeSubmit?: () => string | null;
  amountIdr?: number;
  label?: string;
  onFallbackToManual?: () => void;
  className?: string;
}

export function MidtransPayButton({
  orderCode,
  portalToken,
  createOrderPayload,
  validateBeforeSubmit,
  amountIdr,
  label,
  onFallbackToManual,
  className = "",
}: MidtransPayButtonProps) {
  const router = useRouter();
  const [isScriptReady, setIsScriptReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isNotConfigured, setIsNotConfigured] = useState(false);
  const [fallbackRedirectUrl, setFallbackRedirectUrl] = useState<string | null>(
    null
  );
  const [activeOrderCode, setActiveOrderCode] = useState<string | null>(
    orderCode || null
  );

  const isProd = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
  const snapScriptUrl = isProd
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "";

  const handlePayNow = async () => {
    setErrorMsg(null);
    setIsNotConfigured(false);

    if (validateBeforeSubmit) {
      const validationErr = validateBeforeSubmit();
      if (validationErr) {
        setErrorMsg(validationErr);
        return;
      }
    }

    setIsProcessing(true);
    try {
      const res = await fetch("/api/payment/midtrans/create", {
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
        if (
          json.code === "MIDTRANS_NOT_CONFIGURED" ||
          json.code === "MIDTRANS_UNAUTHORIZED"
        ) {
          setIsNotConfigured(true);
        }
        throw new Error(json.error || "Gagal memulai pembayaran Midtrans Snap.");
      }

      const targetOrderCode: string = json.orderCode;
      const snapToken: string = json.snapToken;
      const redirectUrl: string = json.redirectUrl;

      setActiveOrderCode(targetOrderCode);
      setFallbackRedirectUrl(redirectUrl);

      if (typeof window !== "undefined" && window.snap?.pay) {
        window.snap.pay(snapToken, {
          onSuccess: () => {
            // Jangan percaya callback browser sebagai bukti lunas:
            // Arahkan ke /status/[orderCode] untuk verifikasi webhook server.
            router.push(`/status/${targetOrderCode}?payment=verifying`);
          },
          onPending: () => {
            router.push(`/status/${targetOrderCode}?payment=pending`);
          },
          onError: () => {
            setErrorMsg(
              "Transaksi Midtrans tidak berhasil diproses. Silakan coba lagi atau gunakan tautan pembayaran cadangan di bawah."
            );
          },
          onClose: () => {
            setErrorMsg(
              "Jendela pembayaran ditutup sebelum selesai. Anda dapat melanjutkan pembayaran lewat tombol di bawah atau memantau status pesanan."
            );
          },
        });
      } else if (redirectUrl) {
        // Fallback otomatis jika popup Snap diblokir browser atau snap.js gagal dimuat
        window.location.href = redirectUrl;
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungi Midtrans."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const buttonText =
    label ||
    (amountIdr
      ? `Bayar Instan via Midtrans (${formatRupiah(amountIdr)})`
      : "Bayar Instan Sekarang (Midtrans Snap)");

  return (
    <div className={`space-y-3 ${className}`}>
      <Script
        src={snapScriptUrl}
        data-client-key={clientKey}
        strategy="afterInteractive"
        onLoad={() => setIsScriptReady(true)}
      />

      <button
        type="button"
        onClick={handlePayNow}
        disabled={isProcessing}
        className="w-full min-h-[46px] py-3 px-5 rounded-xl text-xs sm:text-sm font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] disabled:opacity-50 text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Menyiapkan Midtrans Snap Popup...</span>
          </>
        ) : (
          <>
            <Zap className="w-4 h-4 text-[#FCD34D]" />
            <span>{buttonText}</span>
          </>
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
        <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>QRIS · GoPay · ShopeePay · VA BCA/BNI/BRI/Mandiri/Permata/CIMB</span>
        </span>
        <span className="text-[10px] text-gray-500">
          {isScriptReady ? "Snap Siap · Zero Paylater/Riba" : "Memuat Snap JS..."}
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>

          <div className="flex flex-wrap gap-2 pl-6">
            {fallbackRedirectUrl && (
              <a
                href={fallbackRedirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#0F4C3A] text-white font-bold text-[11px] inline-flex items-center gap-1 hover:bg-[#1A6B52]"
              >
                <span>Buka Halaman Bayar Midtrans</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {activeOrderCode && (
              <button
                type="button"
                onClick={() => router.push(`/status/${activeOrderCode}?payment=pending`)}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold text-[11px] hover:bg-amber-100"
              >
                Pantau Status Order #{activeOrderCode}
              </button>
            )}
            {(isNotConfigured || onFallbackToManual) && onFallbackToManual && (
              <button
                type="button"
                onClick={onFallbackToManual}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-[11px] hover:bg-emerald-800"
              >
                Lanjut via Transfer Manual BSI 7350300672
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
