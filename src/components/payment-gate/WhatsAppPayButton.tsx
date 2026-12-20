"use client";

import React, { useState } from "react";
import {
  MessageCircle,
  ShieldCheck,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { formatRupiah } from "@/types/payment-gate";
import { buildWhatsAppUrl, OFFICIAL_WA } from "@/config/contacts";

interface WhatsAppPayButtonProps {
  orderCode?: string;
  serviceTitle?: string;
  customerName?: string;
  amountIdr?: number;
  customGreeting?: string;
  validateBeforeSubmit?: () => string | null;
  label?: string;
  className?: string;
}

export function WhatsAppPayButton({
  orderCode,
  serviceTitle,
  customerName,
  amountIdr,
  customGreeting,
  validateBeforeSubmit,
  label,
  className = "",
}: WhatsAppPayButtonProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [openedUrl, setOpenedUrl] = useState<string | null>(null);

  const buildMessage = (): string => {
    if (customGreeting) return customGreeting;
    const lines = [
      "Halo tim KaryaKita, saya ingin melakukan pembayaran melalui WhatsApp resmi:",
      ...(orderCode ? [`• Kode Order: ${orderCode}`] : []),
      ...(serviceTitle ? [`• Layanan / Paket: ${serviceTitle}`] : []),
      ...(customerName ? [`• Nama: ${customerName}`] : []),
      ...(amountIdr ? [`• Nominal Tagihan: ${formatRupiah(amountIdr)}`] : []),
      "",
      "Mohon instruksi atau konfirmasi pembayarannya. Terima kasih.",
    ];
    return lines.join("\n");
  };

  const handleOpenWhatsApp = () => {
    setErrorMsg(null);
    if (validateBeforeSubmit) {
      const validationErr = validateBeforeSubmit();
      if (validationErr) {
        setErrorMsg(validationErr);
        return;
      }
    }

    const waUrl = buildWhatsAppUrl(undefined, buildMessage());
    setOpenedUrl(waUrl);

    const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = waUrl;
    }
  };

  const buttonText =
    label ||
    (amountIdr
      ? `Bayar & Hubungi WhatsApp Resmi (${formatRupiah(amountIdr)})`
      : `Bayar & Hubungi WhatsApp Resmi (${OFFICIAL_WA.display})`);

  return (
    <div className={`space-y-3 ${className}`}>
      <button
        type="button"
        onClick={handleOpenWhatsApp}
        className="w-full min-h-[46px] py-3 px-5 rounded-xl text-xs sm:text-sm font-bold bg-[#0F4C3A] hover:bg-[#1A6B52] text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 text-[#FCD34D] shrink-0" />
        <span>{buttonText}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
        <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            Pembayaran &amp; konfirmasi langsung ke WhatsApp Resmi Studio (
            <b className="font-mono">{OFFICIAL_WA.display}</b>) · Bebas Riba
          </span>
        </span>
      </div>

      {openedUrl && (
        <div className="p-3 rounded-xl bg-[#EEF5F2] border border-[#CFE0D8] text-xs text-[#0F4C3A] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Jika aplikasi WhatsApp tidak terbuka otomatis, klik tombol di kanan:
          </span>
          <a
            href={openedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0F4C3A] text-white font-bold text-[11px] inline-flex items-center justify-center gap-1.5 hover:bg-[#1A6B52] shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Buka Chat WhatsApp</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
