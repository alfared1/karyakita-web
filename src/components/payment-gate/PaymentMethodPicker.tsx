"use client";

import React from "react";
import { Building2, QrCode, Wallet, Landmark, ShieldCheck } from "lucide-react";
import {
  PAYMENT_METHODS,
  PaymentMethodCode,
  estimateGatewayFee,
} from "@/config/payment-methods";
import { DEFAULT_BANK_SYARIAH, formatRupiah } from "@/types/payment-gate";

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
  const selected = PAYMENT_METHODS.find((m) => m.code === value) || PAYMENT_METHODS[0];
  const feeInfo = estimateGatewayFee(amountIdr, selected.code);

  const getIcon = (cat: string) => {
    switch (cat) {
      case "bsi_direct":
        return Building2;
      case "qris":
        return QrCode;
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
          <span>Pilih Metode Pembayaran Pilihan Anda:</span>
        </label>
        <span className="text-[11px] font-semibold text-[#0F4C3A]">
          {feeInfo.label}
        </span>
      </div>

      {/* Pilihan Kanal */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {PAYMENT_METHODS.map((method) => {
          const Icon = getIcon(method.category);
          const isSelected = method.code === value;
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

      {/* Ringkasan Rekening & Estimasi */}
      <div className="p-2.5 rounded-lg bg-white border border-[#CFE0D8] text-[11px] text-[#4B5563] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span>
          Rekening Penyelesaian Utama:{" "}
          <b className="text-[#0F4C3A]">
            BSI {DEFAULT_BANK_SYARIAH.accountNo}
          </b>{" "}
          a.n. {DEFAULT_BANK_SYARIAH.accountHolder}
        </span>
        <span className="font-mono font-bold text-[#0F4C3A] shrink-0">
          Tagihan: {formatRupiah(amountIdr)}
        </span>
      </div>
    </div>
  );
}
