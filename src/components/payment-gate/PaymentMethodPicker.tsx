"use client";

import React, { useEffect } from "react";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { PaymentMethodCode } from "@/config/payment-methods";
import { formatRupiah } from "@/types/payment-gate";
import { OFFICIAL_WA } from "@/config/contacts";

interface PaymentMethodPickerProps {
  value: PaymentMethodCode;
  onChange: (code: PaymentMethodCode) => void;
  amountIdr: number;
}

export function PaymentMethodPicker({
  value,
  onChange,
  amountIdr,
}: PaymentMethodPickerProps) {
  useEffect(() => {
    if (value !== "BSI_DIRECT") {
      onChange("BSI_DIRECT");
    }
  }, [value, onChange]);

  return (
    <div className="rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] p-4 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span className="text-xs font-bold text-[#1F2937] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
          <span>Metode Pembayaran Resmi:</span>
        </span>
        <span className="text-[11px] font-semibold text-[#0F4C3A]">
          Langsung via WhatsApp Admin
        </span>
      </div>

      <div className="p-3 rounded-xl bg-white border border-[#CFE0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EEF5F2] text-[#0F4C3A] flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-[#1F2937]">
              WhatsApp Resmi KaryaKita ({OFFICIAL_WA.display})
            </p>
            <p className="text-[11px] text-[#4B5563]">
              Detail invoice &amp; pembayaran langsung dipandu admin resmi via chat WhatsApp (Akad Syariah, Bebas Riba).
            </p>
          </div>
        </div>
        <span className="font-mono font-bold text-[#0F4C3A] shrink-0">
          Tagihan: {formatRupiah(amountIdr)}
        </span>
      </div>
    </div>
  );
}
