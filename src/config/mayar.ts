/**
 * Konfigurasi Terpusat Payment Gateway Mayar (Payment Link & Headless API V2)
 * Mendukung Mode A (Fast Launch Payment Link) & Mode B (Full Headless API V2 + Webhook)
 */

export type MayarExecutionMode = "PAYMENT_LINK" | "HEADLESS_API";

export const MAYAR_API_BASE_URLS = {
  PRODUCTION: "https://api.mayar.id/hl/v2",
  SANDBOX: "https://api.mayar.io/hl/v2",
} as const;

export const MAYAR_THANK_YOU_PATH = "/status/terima-kasih";

export const MAYAR_SHARIA_CHANNELS_NOTE =
  "Hanya aktifkan QRIS, E-Wallet, dan Virtual Account Bank pada dashboard Mayar (matikan opsi PayLater / Akulaku agar tetap bebas riba).";

export const MAYAR_ACADEMY_BATCH_CATALOG: Record<
  string,
  { price: number; label: string }
> = {
  batch1_promo: {
    price: 25000,
    label: "Tiket AI Academy Batch 1 (Early Bird Promo)",
  },
  regular: {
    price: 75000,
    label: "Tiket AI Academy (Reguler)",
  },
};

export interface MayarConfig {
  mode: MayarExecutionMode;
  isProduction: boolean;
  apiBaseUrl: string;
  apiKey: string;
  webhookSecret: string;
  academyPaymentLinkUrl: string;
  appUrl: string;
}

export function getMayarMode(): MayarExecutionMode {
  const raw = (
    process.env.MAYAR_MODE ||
    process.env.NEXT_PUBLIC_MAYAR_MODE ||
    "PAYMENT_LINK"
  )
    .trim()
    .toUpperCase();
  return raw === "HEADLESS_API" ? "HEADLESS_API" : "PAYMENT_LINK";
}

export function getMayarConfig(): MayarConfig {
  const mode = getMayarMode();
  const isProduction = process.env.MAYAR_IS_PRODUCTION === "true";
  const apiBaseUrl = isProduction
    ? MAYAR_API_BASE_URLS.PRODUCTION
    : MAYAR_API_BASE_URLS.SANDBOX;
  const apiKey = process.env.MAYAR_API_KEY?.trim() || "";
  const webhookSecret = process.env.MAYAR_WEBHOOK_SECRET?.trim() || "";
  const academyPaymentLinkUrl =
    process.env.NEXT_PUBLIC_MAYAR_ACADEMY_URL?.trim() || "";
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://karyakita-ai.vercel.app"
  ).replace(/\/+$/, "");

  return {
    mode,
    isProduction,
    apiBaseUrl,
    apiKey,
    webhookSecret,
    academyPaymentLinkUrl,
    appUrl,
  };
}
