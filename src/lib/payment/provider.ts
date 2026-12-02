/**
 * KaryaKita Payment Provider Abstraction (Hybrid Production & Sandbox Ready)
 * Mendukung:
 * 1. MANUAL_BANK_SYARIAH: Transfer Langsung BSI 7350300672 a.n. Syauqi Muhammad Al Fatih (CEO) - 0% MDR
 * 2. MIDTRANS: Snap API / Payment Link & SHA-512 Webhook
 * 3. XENDIT: Invoice v2 / Payment Link & Callback Token Webhook
 * 4. SANDBOX_PREVIEW: Pratinjau & simulasi terstruktur saat proses KYB/KYC (3-7 hari kerja) berlangsung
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
  isMidtransConfigured: boolean;
  isMidtransProduction: boolean;
  isXenditConfigured: boolean;
  isDokuConfigured: boolean;
  isFaspayConfigured: boolean;
  webhookEndpoint: string;
  settlementAccount: BankConfig;
}

export function getGatewayEnvironmentStatus(): GatewayEnvironmentStatus {
  const hasMidtrans = Boolean(process.env.MIDTRANS_SERVER_KEY?.trim());
  const isMidtransProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const hasXendit = Boolean(process.env.XENDIT_SECRET_KEY?.trim());
  const hasDoku = Boolean(process.env.DOKU_SECRET_KEY?.trim());
  const hasFaspay = Boolean(process.env.FASPAY_MERCHANT_ID?.trim());

  let activeProvider: GatewayProviderCode | "manual_bsi" = "manual_bsi";
  if (hasMidtrans) activeProvider = "midtrans";
  else if (hasXendit) activeProvider = "xendit";
  else if (hasDoku) activeProvider = "doku";
  else if (hasFaspay) activeProvider = "faspay";

  let operationalState: GatewayOperationalState = "SANDBOX_READY";
  if ((hasMidtrans && isMidtransProd) || (hasXendit && process.env.XENDIT_IS_PRODUCTION === "true")) {
    operationalState = "PRODUCTION_GO_LIVE";
  } else if (process.env.PAYMENT_MODE === "MANUAL_BANK_SYARIAH") {
    operationalState = "MANUAL_BSI_PRIMARY";
  }

  return {
    operationalState,
    activeGatewayProvider: activeProvider,
    isMidtransConfigured: hasMidtrans,
    isMidtransProduction: isMidtransProd,
    isXenditConfigured: hasXendit,
    isDokuConfigured: hasDoku,
    isFaspayConfigured: hasFaspay,
    webhookEndpoint: "/api/webhooks/payment",
    settlementAccount: {
      bankName: process.env.BANK_SYARIAH_NAME || DEFAULT_BANK_SYARIAH.bankName,
      accountNo: process.env.BANK_SYARIAH_ACCOUNT_NO || DEFAULT_BANK_SYARIAH.accountNo,
      accountHolder:
        process.env.BANK_SYARIAH_ACCOUNT_HOLDER || DEFAULT_BANK_SYARIAH.accountHolder,
    },
  };
}

function mapMethodToMidtransPayments(methodCode: PaymentMethodCode): string[] {
  switch (methodCode) {
    case "GOPAY":
      return ["gopay"];
    case "SHOPEEPAY":
      return ["shopeepay"];
    case "DANA":
      return ["dana"];
    case "OVO":
      return ["ovo"];
    case "LINKAJA":
      return ["linkaja"];
    case "VA_BRI":
      return ["bri_va"];
    case "VA_MANDIRI":
      return ["echannel"];
    case "VA_BNI":
      return ["bni_va"];
    case "VA_BCA":
      return ["bca_va"];
    case "VA_PERMATA":
      return ["permata_va", "other_va"];
    case "VA_BTN":
    case "VA_BSI":
      return ["other_va", "permata_va"];
    default:
      return ["gopay", "shopeepay", "bca_va", "bni_va", "bri_va", "echannel"];
  }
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

  // 2. Cek apakah Midtrans Server Key terpasang (Sandbox atau Production)
  const midtransKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (midtransKey && (params.preferredGateway === "midtrans" || !params.preferredGateway || !process.env.XENDIT_SECRET_KEY)) {
    const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
    const snapEndpoint = isProd
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

    try {
      const authHeader = Buffer.from(`${midtransKey}:`).toString("base64");
      const midtransOrderId = `${params.orderCode}-${Date.now().toString().slice(-4)}`;

      const res = await fetch(snapEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: midtransOrderId,
            gross_amount: params.amountIdr,
          },
          enabled_payments: mapMethodToMidtransPayments(methodCode),
          customer_details: {
            first_name: params.customerName,
            email: params.customerEmail,
            phone: params.customerWhatsapp,
          },
          item_details: [
            {
              id: params.orderCode,
              price: params.amountIdr,
              quantity: 1,
              name: params.description.slice(0, 50),
            },
          ],
          custom_field1: params.orderCode,
          expiry: {
            unit: "minute",
            duration: expiryMinutes,
          },
        }),
      });

      if (res.ok) {
        const snapJson = await res.json();
        return {
          mode: "AUTO_GATEWAY",
          operationalState: isProd ? "PRODUCTION_GO_LIVE" : "SANDBOX_READY",
          provider: isProd ? "Midtrans Production" : "Midtrans Sandbox",
          methodCode,
          methodName: methodDef.name,
          isLiveGateway: true,
          bank: bankConfig,
          paymentLinkUrl: snapJson.redirect_url,
          snapToken: snapJson.token,
          feeEstimate,
          expiryMinutes,
          expiresAt,
          message: `Payment Link resmi via Midtrans untuk metode ${methodDef.shortName} telah dibuat.`,
          steps: methodDef.stepsGatewayAuto,
        };
      }
    } catch (err) {
      console.warn("[Midtrans Gateway Warning]:", err);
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
 * Verifikasi Tanda Tangan Webhook Midtrans (SHA-512)
 */
export function verifyMidtransSignature(payload: {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) return false;
  if (!payload.order_id || !payload.status_code || !payload.gross_amount || !payload.signature_key) {
    return false;
  }

  const rawString = `${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`;
  const expectedSig = crypto.createHash("sha512").update(rawString).digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedSig, "utf8"),
      Buffer.from(payload.signature_key, "utf8")
    );
  } catch {
    return false;
  }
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
