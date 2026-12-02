"use client";

import React, { useEffect, useState } from "react";
import { Clock, AlertTriangle, RefreshCw, Timer } from "lucide-react";
import {
  formatDeadlineWib,
  getRemainingTimeParts,
  getMethodExpiryMinutes,
} from "@/lib/payment/expiry";
import { PaymentMethodCode } from "@/config/payment-methods";

interface PaymentCountdownTimerProps {
  orderCode: string;
  expiresAtIso: string;
  methodCode: PaymentMethodCode;
  methodShortName?: string;
  onRenewed?: (newExpiresAt: string) => void;
  className?: string;
}

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

export function PaymentCountdownTimer({
  orderCode,
  expiresAtIso,
  methodCode,
  methodShortName = "BSI Direct",
  onRenewed,
  className = "",
}: PaymentCountdownTimerProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [isRenewing, setIsRenewing] = useState(false);
  const [renewError, setRenewError] = useState<string | null>(null);

  useEffect(() => {
    const initTick = setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      clearTimeout(initTick);
      clearInterval(interval);
    };
  }, [expiresAtIso]);

  const effectiveNowMs = nowMs ?? new Date(expiresAtIso).getTime() - 1000;
  const remaining = getRemainingTimeParts(expiresAtIso, effectiveNowMs);
  const totalWindowMinutes = getMethodExpiryMinutes(methodCode);
  const totalWindowMs = totalWindowMinutes * 60 * 1000;
  const progressPercent = remaining.isExpired
    ? 0
    : Math.min(100, Math.max(4, Math.round((remaining.totalMs / totalWindowMs) * 100)));

  const isUrgent = !remaining.isExpired && remaining.totalMs <= 15 * 60 * 1000;
  const isWarning =
    !remaining.isExpired && !isUrgent && remaining.totalMs <= 2 * 60 * 60 * 1000;

  const handleRenewExpiry = async () => {
    setIsRenewing(true);
    setRenewError(null);
    try {
      const res = await fetch(`/api/public/orders/${orderCode}/gateway`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          methodCode,
          renewExpiry: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal memperbarui batas waktu pembayaran.");
      }
      if (json.instructions?.expiresAt && onRenewed) {
        onRenewed(json.instructions.expiresAt);
      }
    } catch (err: unknown) {
      setRenewError(
        err instanceof Error ? err.message : "Gagal memperbarui batas waktu."
      );
    } finally {
      setIsRenewing(false);
    }
  };

  if (remaining.isExpired) {
    return (
      <div
        className={`rounded-xl border border-red-300 bg-red-50 p-4 space-y-3 ${className}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-red-900 uppercase tracking-wider">
                Batas Waktu Pembayaran Berakhir (Expired)
              </p>
              <p className="text-[11px] text-red-700 mt-0.5">
                Tenggat bayar berakhir pada <b>{formatDeadlineWib(expiresAtIso)}</b>. Perbarui batas waktu jika Anda tetap ingin menyelesaikan pembayaran ini.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRenewExpiry}
            disabled={isRenewing}
            className="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white transition flex items-center justify-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRenewing ? "animate-spin" : ""}`} />
            <span>
              {isRenewing ? "Memperbarui..." : "Perbarui Batas Waktu"}
            </span>
          </button>
        </div>

        {renewError && (
          <p className="text-[11px] text-red-700 font-semibold">{renewError}</p>
        )}
      </div>
    );
  }

  const containerStyle = isUrgent
    ? "bg-red-50/90 border-red-300 text-red-950"
    : isWarning
    ? "bg-amber-50/90 border-amber-300 text-amber-950"
    : "bg-[#EEF5F2] border-[#CFE0D8] text-[#0F4C3A]";

  const barStyle = isUrgent
    ? "bg-red-600"
    : isWarning
    ? "bg-amber-500"
    : "bg-[#0F4C3A]";

  const digitBoxStyle = isUrgent
    ? "bg-red-600 text-white"
    : isWarning
    ? "bg-amber-600 text-white"
    : "bg-[#0F4C3A] text-white";

  return (
    <div
      className={`rounded-xl border p-4 space-y-2.5 transition-colors ${containerStyle} ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-white/80 border border-black/5 shrink-0 mt-0.5">
            {isUrgent ? (
              <Timer className="w-4 h-4 text-red-600 animate-pulse" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider">
                Batas Waktu Pembayaran ({methodShortName})
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/80 border border-black/10">
                {totalWindowMinutes === 60 ? "Berlaku 1 Jam" : "Berlaku 24 Jam"}
              </span>
            </div>
            <p className="text-[11px] opacity-85 mt-0.5">
              Selesaikan sebelum <b>{formatDeadlineWib(expiresAtIso)}</b>
            </p>
          </div>
        </div>

        {/* Live HH : MM : SS Countdown */}
        <div className="flex items-center gap-1.5 font-mono self-start sm:self-center shrink-0">
          <div className={`px-2.5 py-1.5 rounded-lg text-sm font-extrabold tabular-nums shadow-2xs ${digitBoxStyle}`}>
            {pad2(remaining.hours)}
            <span className="text-[10px] font-normal ml-0.5 opacity-80">j</span>
          </div>
          <span className="font-bold text-sm">:</span>
          <div className={`px-2.5 py-1.5 rounded-lg text-sm font-extrabold tabular-nums shadow-2xs ${digitBoxStyle}`}>
            {pad2(remaining.minutes)}
            <span className="text-[10px] font-normal ml-0.5 opacity-80">m</span>
          </div>
          <span className="font-bold text-sm">:</span>
          <div className={`px-2.5 py-1.5 rounded-lg text-sm font-extrabold tabular-nums shadow-2xs ${digitBoxStyle}`}>
            {pad2(remaining.seconds)}
            <span className="text-[10px] font-normal ml-0.5 opacity-80">d</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-white/70 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barStyle}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
