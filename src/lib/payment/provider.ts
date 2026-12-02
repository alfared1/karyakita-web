/**
 * KaryaKita Payment Provider Abstraction (Hybrid Production & Sandbox Ready)
 * Mendukung:
 * 1. MANUAL_BANK_SYARIAH: Transfer Langsung BSI 7350300672 a.n. Syauqi Muhammad Al Fatih (CEO) - 0% MDR
 * 2. MAYAR: Payment Link & Headless API V2
 * 3. XENDIT: Invoice v2 / Payment Link & Callback Token Webhook
 * 4. SANDBOX_PREVIEW: Pratinjau & simulasi terstruktur saat proses KYB/KYC berlangsung
 */

import crypto from "crypto";
import { DEFAULT_BANK_SYARIAH, BankConfig } from "@/types/payment-gate";
import {
  PaymentMethodCode,
  GatewayProviderCode,
  getPaymentMethodByCode,
  estimateGatewayFee,
} from "@/config/payment-methods";
import {
  getMethodExpiryMinutes,
  computePaymentExpiresAt,
} from "@/lib/payment/expiry";
import { getMayarConfig } from "@/config/mayar";
import { createMayarPaymentRequest } from "@/lib/mayar/client";

export type PaymentMode = "MANUAL_BANK_SYARIAH" | "AUTO_GATEWAY";
export type GatewayOperationalState =
  | "MANUAL_BSI_PRIMARY"
  | "SANDBOX_READY"
  | "PRODUCTION_GO_LIVE";

export interface CreatePaymentParams {
  orderCode: string;
  amountIdr: number;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  description: string;
  methodCode?: PaymentMethodCode;
  preferredGateway?: GatewayProviderCode;
}

export interface PaymentInstructions {
  mode: PaymentMode;
  operationalState: GatewayOperationalState;
  provider: string;
  methodCode: PaymentMethodCode;
  methodName: string;
  isLiveGateway: boolean;
  bank: BankConfig;
  vaNumber?: string;
  paymentLinkUrl?: string;
  snapToken?: string;
  feeEstimate: {
    feeIdr: number;
    totalPayIdr: number;
    label: string;
  };
  expiryMinutes: number;
  expiresAt: string;
  message: string;
  steps: string[];
}

export interface GatewayEnvironmentStatus {
  operationalState: GatewayOperationalState;
  activeGatewayProvider: GatewayProviderCode | "manual_bsi";
  isMayarConfigured: boolean;
  isMayarProduction: boolean;
  mayarMode: string;
  isXenditConfigured: boolean;
  isDokuConfigured: boolean;
  isFaspayConfigured: boolean;
  webhookEndpoint: string;
  settlementAccount: BankConfig;
}

export function getGatewayEnvironmentStatus(): GatewayEnvironmentStatus {
  const mayar = getMayarConfig();
  const hasMayar =
    mayar.mode === "PAYMENT_LINK"
      ? Boolean(mayar.academyPaymentLinkUrl || mayar.apiKey)
      : Boolean(mayar.apiKey);
  const hasXendit = Boolean(process.env.XENDIT_SECRET_KEY?.trim());
  const hasDoku = Boolean(process.env.DOKU_SECRET_KEY?.trim());
  const hasFaspay = Boolean(process.env.FASPAY_MERCHANT_ID?.trim());

  let activeProvider: GatewayProviderCode | "manual_bsi" = "manual_bsi";
  if (hasMayar) activeProvider = "mayar";
  else if (hasXendit) activeProvider = "xendit";
  else if (hasDoku) activeProvider = "doku";
  else if (hasFaspay) activeProvider = "faspay";

  let operationalState: GatewayOperationalState = "SANDBOX_READY";
  if ((mayar.apiKey && mayar.isProduction) || (mayar.mode === "PAYMENT_LINK" && mayar.academyPaymentLinkUrl) || (hasXendit && process.env.XENDIT_IS_PRODUCTION === "true")) {
    operationalState = "PRODUCTION_GO_LIVE";
  } else if (process.env.PAYMENT_MODE === "MANUAL_BANK_SYARIAH") {
    operationalState = "MANUAL_BSI_PRIMARY";
  }

  return {
    operationalState,
    activeGatewayProvider: activeProvider,
    isMayarConfigured: hasMayar,
    isMayarProduction: mayar.isProduction,
    mayarMode: mayar.mode,
    isXenditConfigured: hasXendit,
    isDokuConfigured: hasDoku,
    isFaspayConfigured: hasFaspay,
    webhookEndpoint: "/api/webhooks/mayar",
    settlementAccount: {
      bankName: process.env.BANK_SYARIAH_NAME || DEFAULT_BANK_SYARIAH.bankName,
      accountNo: process.env.BANK_SYARIAH_ACCOUNT_NO || DEFAULT_BANK_SYARIAH.accountNo,
      accountHolder:
        process.env.BANK_SYARIAH_ACCOUNT_HOLDER || DEFAULT_BANK_SYARIAH.accountHolder,
    },
  };
}

function mapMethodToXenditMethods(methodCode: PaymentMethodCode): string[] {
  switch (methodCode) {
    case "GOPAY":
      return ["GOPAY"];
    case "DANA":
      return ["DANA"];
    case "OVO":
      return ["OVO"];
    case "SHOPEEPAY":
      return ["SHOPEEPAY"];
    case "LINKAJA":
      return ["LINKAJA"];
    case "VA_BRI":
      return ["BRI"];
    case "VA_MANDIRI":
      return ["MANDIRI"];
    case "VA_BNI":
      return ["BNI"];
    case "VA_BCA":
      return ["BCA"];
    case "VA_BSI":
      return ["BSI"];
    case "VA_PERMATA":
      return ["PERMATA"];
    default:
      return ["DANA", "OVO", "SHOPEEPAY", "LINKAJA", "BRI", "MANDIRI", "BNI", "BCA", "BSI", "PERMATA"];
  }
}

export async function createGatewayPaymentSession(
  params: CreatePaymentParams
): Promise<PaymentInstructions> {
  const methodCode: PaymentMethodCode = params.methodCode || "BSI_DIRECT";
  const methodDef = getPaymentMethodByCode(methodCode);
  const envStatus = getGatewayEnvironmentStatus();
  const feeEstimate = estimateGatewayFee(params.amountIdr, methodCode);
  const bankConfig = envStatus.settlementAccount;
  const expiryMinutes = getMethodExpiryMinutes(methodCode);
  const expiresAt = computePaymentExpiresAt(expiryMinutes);

  // 1. Jika memilih Transfer Langsung BSI (Selalu aktif 0% biaya)
  if (methodCode === "BSI_DIRECT") {
    return {
      mode: "MANUAL_BANK_SYARIAH",
      operationalState: envStatus.operationalState,
      provider: "Transfer Langsung Bank Syariah Indonesia (BSI)",
      methodCode: "BSI_DIRECT",
      methodName: methodDef.name,
      isLiveGateway: false,
      bank: bankConfig,
      feeEstimate,
      expiryMinutes,
      expiresAt,
      message: `Transfer tepat sejumlah Rp${params.amountIdr.toLocaleString(
        "id-ID"
      )} ke ${bankConfig.bankName} No. Rekening ${bankConfig.accountNo} a.n. ${bankConfig.accountHolder} (0% biaya gateway).`,
      steps: methodDef.stepsDirectFallback,
    };
  }

  // 2. Cek apakah Mayar Headless API V2 terpasang
  const mayarConfig = getMayarConfig();
  if (
    mayarConfig.apiKey &&
    (params.preferredGateway === "mayar" || !params.preferredGateway || !process.env.XENDIT_SECRET_KEY)
  ) {
    try {
      const mayarRes = await createMayarPaymentRequest({
        amount: params.amountIdr,
        name: params.customerName,
        email: params.customerEmail,
        mobile: params.customerWhatsapp,
        description: `[${params.orderCode}] ${params.description}`,
        redirectUrl: `${mayarConfig.appUrl}/status/${params.orderCode}?payment=verifying`,
        expiredAt: expiresAt,
      });

      return {
        mode: "AUTO_GATEWAY",
        operationalState: mayarConfig.isProduction
          ? "PRODUCTION_GO_LIVE"
          : "SANDBOX_READY",
        provider: mayarConfig.isProduction ? "Mayar Production V2" : "Mayar Sandbox V2",
        methodCode,
        methodName: methodDef.name,
        isLiveGateway: true,
        bank: bankConfig,
        paymentLinkUrl: mayarRes.checkoutUrl,
        feeEstimate,
        expiryMinutes,
        expiresAt,
        message: `Payment Link resmi via Mayar V2 untuk metode ${methodDef.shortName} telah dibuat.`,
        steps: methodDef.stepsGatewayAuto,
      };
    } catch (err) {
      console.warn("[Mayar Gateway Warning]:", err);
    }
  }

  // 3. Cek apakah Xendit Secret Key terpasang
  const xenditKey = process.env.XENDIT_SECRET_KEY?.trim();
  if (xenditKey) {
    try {
      const authHeader = Buffer.from(`${xenditKey}:`).toString("base64");
      const res = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          external_id: params.orderCode,
          amount: params.amountIdr,
          payer_email: params.customerEmail,
          description: params.description,
          currency: "IDR",
          payment_methods: mapMethodToXenditMethods(methodCode),
          invoice_duration: expiryMinutes * 60,
          customer: {
            given_names: params.customerName,
            email: params.customerEmail,
            mobile_number: params.customerWhatsapp,
          },
        }),
      });

      if (res.ok) {
        const xenditJson = await res.json();
        return {
          mode: "AUTO_GATEWAY",
          operationalState:
            process.env.XENDIT_IS_PRODUCTION === "true"
              ? "PRODUCTION_GO_LIVE"
              : "SANDBOX_READY",
          provider:
            process.env.XENDIT_IS_PRODUCTION === "true"
              ? "Xendit Production"
              : "Xendit Sandbox",
          methodCode,
          methodName: methodDef.name,
          isLiveGateway: true,
          bank: bankConfig,
          paymentLinkUrl: xenditJson.invoice_url,
          feeEstimate,
          expiryMinutes,
          expiresAt,
          message: `Payment Link Xendit untuk ${methodDef.shortName} berhasil diterbitkan.`,
          steps: methodDef.stepsGatewayAuto,
        };
      }
    } catch (err) {
      console.warn("[Xendit Gateway Warning]:", err);
    }
  }

  // 4. Hybrid Fallback (KYB/KYC Gateway Sedang Proses / Mode Sandbox UI + Transfer BI-FAST ke BSI 7350300672)
  const digits = (params.orderCode.replace(/\D/g, "") + "735030").slice(0, 10);
  const simulatedVa =
    methodDef.category === "va_bank"
      ? `8808${digits}`
      : undefined;

  return {
    mode: "MANUAL_BANK_SYARIAH",
    operationalState: "SANDBOX_READY",
    provider: "Hybrid Gateway (KYB Proses → Transfer BI-FAST ke BSI Utama)",
    methodCode,
    methodName: methodDef.name,
    isLiveGateway: false,
    bank: bankConfig,
    vaNumber: simulatedVa,
    feeEstimate,
    expiryMinutes,
    expiresAt,
    message: `Saat integrasi otomatis ${methodDef.shortName} sedang menuntaskan proses aktivasi KYB/KYC, Anda dapat langsung membayar via aplikasi ${methodDef.shortName} menuju rekening utama BSI ${bankConfig.accountNo} a.n. ${bankConfig.accountHolder}.`,
    steps: methodDef.stepsDirectFallback,
  };
}

/**
 * Verifikasi Callback Token Xendit Webhook
 */
export function verifyXenditCallbackToken(providedToken: string | null): boolean {
  const expectedToken = process.env.XENDIT_CALLBACK_TOKEN?.trim();
  if (!expectedToken || !providedToken) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedToken, "utf8"),
      Buffer.from(providedToken.trim(), "utf8")
    );
  } catch {
    return false;
  }
}
