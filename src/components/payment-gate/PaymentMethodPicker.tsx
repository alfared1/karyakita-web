"use client";

import React from "react";
import { Wallet, Landmark, ShieldCheck } from "lucide-react";
import {
  PAYMENT_METHODS,
  PaymentMethodCode,
  estimateGatewayFee,
} from "@/config/payment-methods";
import { formatRupiah } from "@/types/payment-gate";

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
  const automatedMethods = PAYMENT_METHODS.filter(
    (m) => m.category !== "bsi_direct"
  );
  const selected =
    automatedMethods.find((m) => m.code === value) || automatedMethods[0];
  const feeInfo = estimateGatewayFee(amountIdr, selected.code);

  const getIcon = (cat: string) => {
    switch (cat) {
      case "ewallet":
        return Wallet;
      default:
        return Landmark;
    }
  };

  return (
    <div className="rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <label className="text-xs font-bold text-[#1F2937] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
          <span>Pilih Kanal Pembayaran Otomatis (Mayar):</span>
        </label>
        <span className="text-[11px] font-semibold text-[#0F4C3A]">
          {feeInfo.label}
        </span>
      </div>

      {/* Pilihan Kanal */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {automatedMethods.map((method) => {
          const Icon = getIcon(method.category);
          const isSelected = method.code === selected.code;
          return (
            <button
              key={method.code}
              type="button"
              onClick={() => onChange(method.code)}
              className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
                isSelected
                  ? "bg-[#0F4C3A] text-white border-[#0F4C3A] shadow-xs"
                  : "bg-white text-[#374151] border-[#CFE0D8] hover:border-[#0F4C3A]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] font-bold truncate">{method.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Ringkasan Kanal Mayar */}
      <div className="p-2.5 rounded-lg bg-white border border-[#CFE0D8] text-[11px] text-[#4B5563] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span>
          Diproses otomatis via{" "}
          <b className="text-[#0F4C3A]">Mayar (QRIS · E-Wallet · Virtual Account)</b>{" "}
          — Zero PayLater / Bebas Riba
        </span>
        <span className="font-mono font-bold text-[#0F4C3A] shrink-0">
          Tagihan: {formatRupiah(amountIdr)}
        </span>
      </div>
    </div>
  );
}
