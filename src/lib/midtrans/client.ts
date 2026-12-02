/**
 * KaryaKita Midtrans Snap Backend Client (Pure fetch + node:crypto)
 * Mematuhi prinsip Syariah (Zero Riba / Non-Paylater) & Keamanan Webhook SHA-512
 */

import crypto from "node:crypto";

/**
 * Daftar kanal pembayaran tunai / debit / VA yang diizinkan (Bebas Riba).
 * DILARANG menyertakan credit_card, akulaku, kredivo, atau paylater berbunga.
 */
export const SHARIA_ALLOWED_ENABLED_PAYMENTS = [
  "other_qris",
  "gopay",
  "shopeepay",
  "bca_va",
  "bni_va",
  "bri_va",
  "permata_va",
  "echannel",
  "cimb_va",
] as const;

export class MidtransApiError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = "MIDTRANS_API_ERROR") {
    super(message);
    this.name = "MidtransApiError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface MidtransConfig {
  isProduction: boolean;
  snapApiUrl: string;
  snapScriptUrl: string;
  statusApiBaseUrl: string;
  serverKey: string;
  signatureSecretKey: string;
  clientKey: string;
  appUrl: string;
}

export function getMidtransConfig(): MidtransConfig {
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || "";
  const signatureSecretKey =
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() || serverKey;
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() || "";
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://karyakita-ai.vercel.app"
  ).replace(/\/+$/, "");

  return {
    isProduction,
    snapApiUrl: isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    snapScriptUrl: isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js",
    statusApiBaseUrl: isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2",
    serverKey,
    signatureSecretKey,
    clientKey,
    appUrl,
  };
}

export interface CreateSnapTransactionParams {
  orderCode: string;
  midtransOrderId?: string;
  grossAmountIdr: number;
  itemId?: string;
  itemName: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  expiryMinutes?: number;
}

export interface SnapTransactionResult {
  snapToken: string;
  redirectUrl: string;
  midtransOrderId: string;
}

export async function createSnapTransaction(
  params: CreateSnapTransactionParams
): Promise<SnapTransactionResult> {
  const config = getMidtransConfig();
  if (!config.serverKey) {
    throw new MidtransApiError(
      "MIDTRANS_SERVER_KEY belum dikonfigurasi pada environment server.",
      503,
      "MIDTRANS_NOT_CONFIGURED"
    );
  }

  const grossAmount = Math.round(params.grossAmountIdr);
  if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
    throw new MidtransApiError("Nominal gross_amount transaksi tidak valid.", 400, "INVALID_AMOUNT");
  }

  const midtransOrderId = params.midtransOrderId || params.orderCode;
  const authHeader = Buffer.from(`${config.serverKey}:`).toString("base64");

  const payload = {
    transaction_details: {
      order_id: midtransOrderId,
      gross_amount: grossAmount,
    },
    item_details: [
      {
        id: (params.itemId || params.orderCode).slice(0, 50),
        price: grossAmount,
        quantity: 1,
        name: params.itemName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: params.customerName.slice(0, 50),
      email: params.customerEmail,
      phone: params.customerWhatsapp,
    },
    enabled_payments: [...SHARIA_ALLOWED_ENABLED_PAYMENTS],
    callbacks: {
      finish: `${config.appUrl}/status/${encodeURIComponent(params.orderCode)}`,
    },
    custom_field1: params.orderCode,
    ...(params.expiryMinutes
      ? {
          expiry: {
            unit: "minute",
            duration: params.expiryMinutes,
          },
        }
      : {}),
  };

  const response = await fetch(config.snapApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.token || !data?.redirect_url) {
    const errDetail = Array.isArray(data?.error_messages)
      ? data.error_messages.join("; ")
      : data?.status_message || data?.error || `HTTP ${response.status}`;

    if (response.status === 401) {
      console.error(
        `[Midtrans Snap 401 Unauthorized]: Mode=${
          config.isProduction ? "PRODUCTION" : "SANDBOX"
        }, Detail=${errDetail}. Periksa kecocokan MIDTRANS_SERVER_KEY dengan environment dan status aktivasi KYB merchant di Midtrans MAP.`
      );
      throw new MidtransApiError(
        "Pembayaran otomatis Midtrans sedang menunggu aktivasi kredensial Server Key / KYB merchant. Silakan gunakan Transfer Manual Bank Syariah (BSI 7350300672) terlebih dahulu.",
        502,
        "MIDTRANS_UNAUTHORIZED"
      );
    }

    throw new MidtransApiError(
      `Midtrans Snap API gagal: ${errDetail}`,
      response.status || 502,
      "MIDTRANS_API_ERROR"
    );
  }

  return {
    snapToken: String(data.token),
    redirectUrl: String(data.redirect_url),
    midtransOrderId,
  };
}

export async function getMidtransTransactionStatus(
  midtransOrderId: string
): Promise<Record<string, unknown>> {
  const config = getMidtransConfig();
  if (!config.serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY belum dikonfigurasi.");
  }

  const authHeader = Buffer.from(`${config.serverKey}:`).toString("base64");
  const res = await fetch(
    `${config.statusApiBaseUrl}/${encodeURIComponent(midtransOrderId)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${authHeader}`,
      },
    }
  );

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (json?.status_message as string) ||
        `Gagal memeriksa status transaksi Midtrans (HTTP ${res.status})`
    );
  }

  return json as Record<string, unknown>;
}

/**
 * Verifikasi tanda tangan webhook Midtrans SHA-512 secara aman terhadap timing attack.
 * Rumus resmi: SHA512(order_id + status_code + gross_amount + signatureSecretKey)
 */
export function verifyMidtransSignature(payload: {
  order_id?: string | null;
  status_code?: string | number | null;
  gross_amount?: string | number | null;
  signature_key?: string | null;
}): boolean {
  const { signatureSecretKey } = getMidtransConfig();
  if (!signatureSecretKey) return false;

  const orderId = payload.order_id ? String(payload.order_id) : "";
  const statusCode =
    payload.status_code !== undefined && payload.status_code !== null
      ? String(payload.status_code)
      : "";
  const grossAmount =
    payload.gross_amount !== undefined && payload.gross_amount !== null
      ? String(payload.gross_amount)
      : "";
  const providedSig = payload.signature_key
    ? String(payload.signature_key).trim().toLowerCase()
    : "";

  if (!orderId || !statusCode || !grossAmount || !providedSig) {
    return false;
  }

  const rawString = `${orderId}${statusCode}${grossAmount}${signatureSecretKey}`;
  const expectedSig = crypto
    .createHash("sha512")
    .update(rawString, "utf8")
    .digest("hex")
    .toLowerCase();

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const providedBuf = Buffer.from(providedSig, "utf8");

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
