/**
 * KaryaKita Mayar Headless API V2 Client (Pure fetch + node:crypto)
 * Mendukung Production (https://api.mayar.id/hl/v2) & Sandbox (https://api.mayar.io/hl/v2)
 */

import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { getMayarConfig } from "@/config/mayar";

export class MayarApiError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = "MAYAR_API_ERROR") {
    super(message);
    this.name = "MayarApiError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface CreateMayarPaymentParams {
  amount: number;
  name: string;
  email: string;
  mobile: string;
  description: string;
  redirectUrl: string;
  expiredAt?: string;
}

export interface MayarPaymentResult {
  mayarTransactionId: string;
  checkoutUrl: string;
  raw?: unknown;
}

/**
 * Membuat Single Payment Request / Invoice dinamis via Mayar Headless API V2
 * Endpoint: POST {apiBaseUrl}/payment/create
 */
export async function createMayarPaymentRequest(
  params: CreateMayarPaymentParams
): Promise<MayarPaymentResult> {
  const config = getMayarConfig();
  if (!config.apiKey) {
    throw new MayarApiError(
      "MAYAR_API_KEY belum dikonfigurasi pada environment server.",
      503,
      "MAYAR_NOT_CONFIGURED"
    );
  }

  const amountInt = Math.round(params.amount);
  if (!Number.isFinite(amountInt) || amountInt <= 0) {
    throw new MayarApiError(
      "Nominal pembayaran tidak valid.",
      400,
      "INVALID_AMOUNT"
    );
  }

  // Format expiredAt default 24 jam ke depan sesuai ISO string
  const expiredAt =
    params.expiredAt ||
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  // Normalisasi nomor HP ke format 08xx / 628xx bersih
  const cleanMobile = params.mobile.replace(/[^\d]/g, "");

  const res = await fetch(`${config.apiBaseUrl}/payment/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      name: params.name.slice(0, 100),
      email: params.email,
      amount: amountInt,
      mobile: cleanMobile,
      redirectUrl: params.redirectUrl,
      description: params.description.slice(0, 255),
      expiredAt,
    }),
  });

  const json = await res.json().catch(() => ({}));
  const dataObj = (json?.data || json) as Record<string, unknown>;
  const checkoutUrl = String(
    dataObj?.link ||
      dataObj?.paymentUrl ||
      dataObj?.url ||
      json?.link ||
      ""
  ).trim();
  const mayarTransactionId = String(
    dataObj?.transactionId || dataObj?.id || json?.id || ""
  ).trim();

  if (!res.ok || !checkoutUrl) {
    const detail =
      (json?.messages as string) ||
      (json?.message as string) ||
      (json?.error as string) ||
      `HTTP ${res.status}`;

    if (res.status === 401 || res.status === 403) {
      console.error(
        `[Mayar API V2 Unauthorized]: Mode=${
          config.isProduction ? "PRODUCTION" : "SANDBOX"
        }, Detail=${detail}`
      );
      throw new MayarApiError(
        "Kredensial MAYAR_API_KEY belum aktif atau tidak cocok dengan mode Sandbox/Production. Silakan gunakan Transfer Manual Bank Syariah (BSI 7350300672).",
        502,
        "MAYAR_UNAUTHORIZED"
      );
    }

    throw new MayarApiError(
      `Mayar API V2 gagal (${detail}). Silakan gunakan Transfer Manual BSI 7350300672.`,
      res.status || 502,
      "MAYAR_API_ERROR"
    );
  }

  return {
    mayarTransactionId: mayarTransactionId || `mayar-${Date.now()}`,
    checkoutUrl,
    raw: json,
  };
}

/**
 * Verifikasi opsional secret token Mayar Webhook
 * Mendukung query param (?secret=... / ?token=...) maupun header (x-mayar-secret / x-webhook-secret / x-callback-token)
 */
export function verifyMayarWebhookSecret(req: NextRequest): boolean {
  const { webhookSecret } = getMayarConfig();
  if (!webhookSecret) {
    // Jika MAYAR_WEBHOOK_SECRET tidak diset, izinkan payload webhook resmi Mayar
    return true;
  }

  const candidate =
    req.nextUrl.searchParams.get("secret") ||
    req.nextUrl.searchParams.get("token") ||
    req.headers.get("x-mayar-secret") ||
    req.headers.get("x-webhook-secret") ||
    req.headers.get("x-callback-token") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";

  if (!candidate) return false;

  const expectedBuf = Buffer.from(webhookSecret, "utf8");
  const providedBuf = Buffer.from(candidate.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
