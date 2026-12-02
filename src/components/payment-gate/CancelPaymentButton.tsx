"use client";

import React, { useState } from "react";
import { XCircle, AlertTriangle, Loader2, X } from "lucide-react";

interface CancelPaymentButtonProps {
  orderCode: string;
  portalToken?: string;
  onCancelled: (reason: string) => void;
  variant?: "button" | "banner";
  className?: string;
}

const PRESET_REASONS = [
  "Ingin mengubah paket / metode layanan",
  "Salah mengisi data kontak atau nominal",
  "Menunda rencana pemesanan proyek",
  "Lainnya (tulis alasan)",
];

export function CancelPaymentButton({
  orderCode,
  portalToken,
  onCancelled,
  variant = "banner",
  className = "",
}: CancelPaymentButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(PRESET_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const finalReason =
      selectedPreset === "Lainnya (tulis alasan)"
        ? customReason.trim() || "Dibatalkan oleh klien"
        : selectedPreset;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/public/orders/${orderCode}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: finalReason,
          portalToken,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal membatalkan pembayaran.");
      }

      setIsOpen(false);
      onCancelled(finalReason);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan saat membatalkan pembayaran."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {variant === "banner" ? (
        <div
          className={`rounded-2xl bg-white border border-red-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs ${className}`}
        >
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-gray-900">
              Berubah pikiran atau salah memilih paket?
            </p>
            <p className="text-[11px] text-gray-500">
              Selama pembayaran belum diverifikasi sah oleh CFO, Anda dapat membatalkan tagihan tiket{" "}
              <span className="font-mono font-semibold text-gray-700">{orderCode}</span> kapan saja.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold border border-red-300 text-red-700 bg-red-50/70 hover:bg-red-100 transition-all flex items-center justify-center gap-1.5 shrink-0"
          >
            <XCircle className="w-4 h-4" />
            <span>Batalkan Pembayaran</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold border border-red-300 text-red-700 bg-white hover:bg-red-50 transition-all inline-flex items-center justify-center gap-1.5 ${className}`}
        >
          <XCircle className="w-4 h-4" />
          <span>Batalkan Pembayaran</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-red-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-red-50 border-b border-red-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-900">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                <h3 className="text-sm font-bold">Konfirmasi Batalkan Pembayaran</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-red-500 hover:bg-red-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancel} className="p-5 space-y-4 text-xs">
              <p className="text-gray-600 leading-relaxed">
                Apakah Anda yakin ingin membatalkan pembayaran dan tagihan untuk pesanan{" "}
                <b className="font-mono text-gray-900">{orderCode}</b>? Tautan pembayaran untuk
                tiket ini akan dinonaktifkan.
              </p>

              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Pilih Alasan Pembatalan:
                </label>
                <div className="space-y-1.5">
                  {PRESET_REASONS.map((reason) => (
                    <label
                      key={reason}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                        selectedPreset === reason
                          ? "border-red-400 bg-red-50/70 text-red-950 font-semibold"
                          : "border-gray-200 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancelReason"
                        value={reason}
                        checked={selectedPreset === reason}
                        onChange={() => setSelectedPreset(reason)}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span>{reason}</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedPreset === "Lainnya (tulis alasan)" && (
                <div>
                  <textarea
                    rows={2}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Tuliskan alasan pembatalan Anda..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-50"
                  />
                </div>
              )}

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl font-bold text-gray-700 border border-gray-300 hover:bg-gray-50 transition"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Membatalkan...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Ya, Batalkan Pembayaran</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
