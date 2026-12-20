import { DEFAULT_BANK_SYARIAH } from "@/types/payment-gate";
import { contacts } from "@/config/contacts";

/** Rekening resmi KaryaKita untuk proyek jasa (DP 50% & pelunasan 50%). */
export const OFFICIAL_BANK = {
  bankName: DEFAULT_BANK_SYARIAH.bankName,
  accountNo: DEFAULT_BANK_SYARIAH.accountNo,
  accountHolder: DEFAULT_BANK_SYARIAH.accountHolder.replace(/\s*\(CEO\)\s*$/, ""),
};

export type PaymentStage = "DP 50%" | "Pelunasan 50%";

export function paymentConfirmationWaUrl(stage: PaymentStage = "DP 50%"): string {
  const text = [
    "Assalamu'alaikum Tim KaryaKita, saya ingin konfirmasi pembayaran:",
    "",
    "Nama: ",
    "Paket yang Dipilih: ",
    `Jenis Pembayaran: ${stage}`,
    "Nominal Transfer: Rp",
    `Rekening Tujuan: ${OFFICIAL_BANK.bankName} ${OFFICIAL_BANK.accountNo} a.n. ${OFFICIAL_BANK.accountHolder}`,
    "",
    "Bukti transfer saya lampirkan setelah pesan ini. Terima kasih.",
  ].join("\n");
  return `https://wa.me/${contacts.whatsappB2BNumber}?text=${encodeURIComponent(text)}`;
}
