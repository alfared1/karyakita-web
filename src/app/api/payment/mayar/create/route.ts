import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit, generatePortalToken } from "@/lib/payment/order-utils";
import {
  getMayarConfig,
  MAYAR_ACADEMY_BATCH_CATALOG,
} from "@/config/mayar";
import {
  createMayarPaymentRequest,
  MayarApiError,
} from "@/lib/mayar/client";
import { computePaymentExpiresAt } from "@/lib/payment/expiry";
import { syncOrderToHub } from "@/lib/hub/sync-service";

const SERVER_B2B_CATALOG_PRICES: Record<string, { price: number; label: string }> = {
  "design-starter": { price: 500000, label: "Starter Brand Asset" },
  "design-corporate": { price: 1250000, label: "Corporate Brand Guidelines" },
  "design-uiux": { price: 1500000, label: "UI/UX Prototype Studio" },
  "web-landing": { price: 1250000, label: "High-Converting Landing Page" },
  "web-company": { price: 2500000, label: "Modern Corporate Website" },
  "web-app": { price: 3500000, label: "Custom Web App & Dashboard" },
  "data-analysis": { price: 250000, label: "Data Cleaning & Statistical Analysis" },
  "data-pitchdeck": { price: 500000, label: "Executive Pitch Deck & SOP" },
  "data-feasibility": { price: 1000000, label: "Feasibility Study & Market Research" },
  "media-single": { price: 150000, label: "Single Performance Video" },
  "media-retainer": { price: 1250000, label: "Monthly Growth (10 Video Komersial)" },
  "media-affiliate": { price: 500000, label: "Dedicated Affiliate Co-Selling" },
  "academy-corporate": { price: 1500000, label: "In-House Corporate AI Training" },
  "academy-advisory": { price: 750000, label: "Executive AI Advisory (1-on-1)" },
  "bundle-launchpad": { price: 2500000, label: "Paket Digital Launchpad" },
  "bundle-fullstack": { price: 4500000, label: "Paket Full Venture Transformation" },
};

const createMayarSchema = z.object({
  portalToken: z.string().optional(),
  orderCode: z.string().optional(),

  scheme: z.enum(["PUBLIC_FULL_100", "B2B_SPLIT_50_50"]).default("PUBLIC_FULL_100"),
  unitCode: z.string().default("academy"),
  customerName: z.string().min(2, "Nama minimal 2 karakter").optional(),
  customerWhatsapp: z
    .string()
    .regex(
      /^(\+62|62|08)[0-9]{8,13}$/,
      "Gunakan format nomor WhatsApp Indonesia (08xx / 628xx)"
    )
    .optional(),
  customerEmail: z.string().email("Format email tidak valid").optional(),
  organization: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  batchId: z.string().optional(),
  packageId: z.string().optional(),
  contractValueIdr: z.number().int().positive().optional(),
});

function generateUniqueOrderCode(): string {
  const now = new Date();
  const yyyyMm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `KK-${yyyyMm}-${randomDigits}`;
}

/**
 * POST /api/payment/mayar/create
 * Membuat atau memperbarui transaksi pembayaran Mayar (Mode PAYMENT_LINK atau HEADLESS_API V2)
 */
export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (!checkRateLimit(ip, 25)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan pembayaran. Mohon tunggu beberapa menit." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = createMayarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const mayarConfig = getMayarConfig();

    // =========================================================================
    // KASUS A: Checkout untuk Order yang Sudah Ada (/pay/[token] / /status/[orderCode])
    // =========================================================================
    if (data.portalToken || data.orderCode) {
      const existingOrder = await db.publicOrder.findFirst({
        where: data.portalToken
          ? { portalToken: data.portalToken }
          : { orderCode: data.orderCode },
      });

      if (!existingOrder) {
        return NextResponse.json(
          { error: "Pesanan tidak ditemukan." },
          { status: 404 }
        );
      }

      if (existingOrder.paymentGateStatus === "PAID_100_VERIFIED") {
        return NextResponse.json(
          { error: "Pesanan ini sudah lunas dan terverifikasi." },
          { status: 400 }
        );
      }

      if (
        existingOrder.scheme === "B2B_SPLIT_50_50" &&
        existingOrder.paymentGateStatus === "DP_50_VERIFIED"
      ) {
        return NextResponse.json(
          {
            error:
              "DP 50% sudah disahkan dan proyek sedang berjalan. Tagihan pelunasan 50% dibuka setelah tahap review selesai.",
          },
          { status: 400 }
        );
      }

      const requiredAmount = Number(existingOrder.requiredAmountIdr);
      const isFinal50 = existingOrder.paymentGateStatus === "WAITING_FINAL_50";

      // Jika Payment Link Academy aktif di mode PAYMENT_LINK dan order adalah PUBLIC_FULL_100
      if (
        mayarConfig.mode === "PAYMENT_LINK" &&
        existingOrder.scheme === "PUBLIC_FULL_100" &&
        mayarConfig.academyPaymentLinkUrl &&
        !mayarConfig.apiKey
      ) {
        return NextResponse.json({
          success: true,
          mode: "PAYMENT_LINK",
          orderCode: existingOrder.orderCode,
          portalToken: existingOrder.portalToken,
          requiredAmountIdr: requiredAmount,
          checkoutUrl: mayarConfig.academyPaymentLinkUrl,
        });
      }

      if (!mayarConfig.apiKey) {
        return NextResponse.json(
          {
            error:
              "API Key Mayar (Headless V2) belum dipasang. Silakan gunakan tab Transfer Manual Bank Syariah (BSI 7350300672).",
            code: "MAYAR_NOT_CONFIGURED",
          },
          { status: 503 }
        );
      }

      const expiryMinutes = 1440;
      const paymentExpiresAt = computePaymentExpiresAt(expiryMinutes);
      const redirectUrl = `${mayarConfig.appUrl}/status/${existingOrder.orderCode}?payment=verifying`;
      const description = isFinal50
        ? `[${existingOrder.orderCode}] Pelunasan 50% ${existingOrder.unitCode.toUpperCase()}`
        : existingOrder.scheme === "B2B_SPLIT_50_50"
        ? `[${existingOrder.orderCode}] DP 50% ${existingOrder.unitCode.toUpperCase()}`
        : `[${existingOrder.orderCode}] Tiket ${existingOrder.unitCode.toUpperCase()}`;

      const mayarRes = await createMayarPaymentRequest({
        amount: requiredAmount,
        name: existingOrder.customerName,
        email: existingOrder.customerEmail,
        mobile: existingOrder.customerWhatsapp,
        description,
        redirectUrl,
        expiredAt: paymentExpiresAt,
      });

      const resetStatus =
        existingOrder.paymentGateStatus === "EXPIRED" ||
        existingOrder.paymentGateStatus === "CANCELLED" ||
        existingOrder.paymentGateStatus === "REJECTED_PROOF"
          ? existingOrder.scheme === "PUBLIC_FULL_100"
            ? "WAITING_FULL_100"
            : existingOrder.verifiedById
            ? "WAITING_FINAL_50"
            : "LOCKED_WAITING_DP"
          : existingOrder.paymentGateStatus;

      const existingFulfillment =
        (existingOrder.fulfillmentJson as Record<string, unknown> | null) || {};

      const updatedOrder = await db.publicOrder.update({
        where: { orderCode: existingOrder.orderCode },
        data: {
          paymentGateStatus: resetStatus,
          mayarTransactionId: mayarRes.mayarTransactionId,
          checkoutUrl: mayarRes.checkoutUrl,
          fulfillmentJson: {
            ...existingFulfillment,
            selectedPaymentMethod: "MAYAR_V2",
            gatewayProvider: mayarConfig.isProduction
              ? "Mayar Production V2"
              : "Mayar Sandbox V2",
            paymentLinkUrl: mayarRes.checkoutUrl,
            gatewayMode: mayarConfig.mode,
            paymentExpiresAt,
            paymentExpiryMinutes: expiryMinutes,
          } as never,
          auditLogs: {
            create: {
              actorName: existingOrder.customerName,
              action: "CREATE_MAYAR_PAYMENT",
              beforeStatus: existingOrder.paymentGateStatus,
              afterStatus: resetStatus,
              note: `Tautan Mayar V2 dibuat (tx=${mayarRes.mayarTransactionId}) sebesar Rp${requiredAmount.toLocaleString("id-ID")}`,
            },
          },
        },
      });

      try {
        await syncOrderToHub(updatedOrder);
      } catch (syncErr) {
        console.warn("[Mayar Create Hub Sync Warning]:", syncErr);
      }

      return NextResponse.json({
        success: true,
        mode: "HEADLESS_API",
        orderCode: updatedOrder.orderCode,
        portalToken: updatedOrder.portalToken,
        requiredAmountIdr: requiredAmount,
        checkoutUrl: mayarRes.checkoutUrl,
        mayarTransactionId: mayarRes.mayarTransactionId,
        paymentExpiresAt,
      });
    }

    // =========================================================================
    // KASUS B: Pembuatan Order Baru + Payment Link / Headless API V2
    // =========================================================================
    if (!data.customerName || !data.customerWhatsapp || !data.customerEmail) {
      return NextResponse.json(
        { error: "Data nama, WhatsApp, dan email pemesan wajib dilengkapi." },
        { status: 400 }
      );
    }

    let serverContractValue = 0;
    let serverRequiredAmount = 0;
    let itemLabel = "";
    let computedNotes = data.notes || "";

    if (data.scheme === "PUBLIC_FULL_100" || data.unitCode === "academy") {
      const batchKey =
        data.batchId && MAYAR_ACADEMY_BATCH_CATALOG[data.batchId]
          ? data.batchId
          : "batch1_promo";
      const batchInfo = MAYAR_ACADEMY_BATCH_CATALOG[batchKey];
      serverContractValue = batchInfo.price;
      serverRequiredAmount = batchInfo.price;
      itemLabel = batchInfo.label;
      if (!computedNotes) {
        computedNotes = `${batchInfo.label}${
          data.organization ? ` (Status: ${data.organization})` : ""
        }`;
      }
    } else {
      const catalogItem = data.packageId
        ? SERVER_B2B_CATALOG_PRICES[data.packageId]
        : undefined;
      if (catalogItem) {
        serverContractValue = catalogItem.price;
        itemLabel = `DP 50% ${catalogItem.label}`;
      } else if (data.contractValueIdr && data.contractValueIdr > 0) {
        serverContractValue = data.contractValueIdr;
        itemLabel = `DP 50% Proyek ${data.unitCode.toUpperCase()}`;
      } else {
        return NextResponse.json(
          { error: "Paket layanan B2B atau nilai kontrak tidak valid." },
          { status: 400 }
        );
      }
      serverRequiredAmount = Math.round(serverContractValue / 2);
    }

    let orderCode = generateUniqueOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const collision = await db.publicOrder.findUnique({
        where: { orderCode },
        select: { id: true },
      });
      if (!collision) break;
      orderCode = generateUniqueOrderCode();
    }

    const portalToken = generatePortalToken();
    const initialStatus =
      data.scheme === "PUBLIC_FULL_100" ? "WAITING_FULL_100" : "LOCKED_WAITING_DP";
    const expiryMinutes = 1440;
    const paymentExpiresAt = computePaymentExpiresAt(expiryMinutes);

    // Mode A: Payment Link cepat jika mode PAYMENT_LINK aktif & URL produk Academy terpasang
    if (
      mayarConfig.mode === "PAYMENT_LINK" &&
      data.scheme === "PUBLIC_FULL_100" &&
      mayarConfig.academyPaymentLinkUrl
    ) {
      const createdOrder = await db.publicOrder.create({
        data: {
          orderCode,
          portalToken,
          scheme: data.scheme,
          unitCode: data.unitCode,
          customerName: data.customerName.trim(),
          customerWhatsapp: data.customerWhatsapp.trim(),
          customerEmail: data.customerEmail.trim().toLowerCase(),
          organization: data.organization?.trim() || null,
          notes: computedNotes || null,
          contractValueIdr: BigInt(serverContractValue),
          requiredAmountIdr: BigInt(serverRequiredAmount),
          paymentGateStatus: initialStatus,
          checkoutUrl: mayarConfig.academyPaymentLinkUrl,
          fulfillmentJson: {
            selectedPaymentMethod: "MAYAR_PAYMENT_LINK",
            gatewayProvider: "Mayar Payment Link",
            paymentLinkUrl: mayarConfig.academyPaymentLinkUrl,
            gatewayMode: "PAYMENT_LINK",
            paymentExpiresAt,
            paymentExpiryMinutes: expiryMinutes,
          },
          auditLogs: {
            create: {
              actorName: data.customerName.trim(),
              action: "CREATE_ORDER_MAYAR_LINK",
              beforeStatus: null,
              afterStatus: initialStatus,
              note: `Order dibuat (${orderCode}) via Mayar Payment Link senilai Rp${serverRequiredAmount.toLocaleString("id-ID")}`,
            },
          },
        },
      });

      try {
        await syncOrderToHub(createdOrder);
      } catch (syncErr) {
        console.warn("[Mayar Payment Link Hub Sync Warning]:", syncErr);
      }

      return NextResponse.json({
        success: true,
        mode: "PAYMENT_LINK",
        orderCode: createdOrder.orderCode,
        portalToken: createdOrder.portalToken,
        requiredAmountIdr: serverRequiredAmount,
        checkoutUrl: mayarConfig.academyPaymentLinkUrl,
        paymentExpiresAt,
      });
    }

    // Mode B: Mayar Headless API V2
    if (!mayarConfig.apiKey) {
      return NextResponse.json(
        {
          error:
            "Konfigurasi MAYAR_API_KEY / NEXT_PUBLIC_MAYAR_ACADEMY_URL belum dipasang. Silakan gunakan Transfer Manual Bank Syariah (BSI 7350300672).",
          code: "MAYAR_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const mayarRes = await createMayarPaymentRequest({
      amount: serverRequiredAmount,
      name: data.customerName.trim(),
      email: data.customerEmail.trim().toLowerCase(),
      mobile: data.customerWhatsapp.trim(),
      description: `[${orderCode}] ${itemLabel}`,
      redirectUrl: `${mayarConfig.appUrl}/status/${orderCode}?payment=verifying`,
      expiredAt: paymentExpiresAt,
    });

    const createdOrder = await db.publicOrder.create({
      data: {
        orderCode,
        portalToken,
        scheme: data.scheme,
        unitCode: data.unitCode,
        customerName: data.customerName.trim(),
        customerWhatsapp: data.customerWhatsapp.trim(),
        customerEmail: data.customerEmail.trim().toLowerCase(),
        organization: data.organization?.trim() || null,
        notes: computedNotes || null,
        contractValueIdr: BigInt(serverContractValue),
        requiredAmountIdr: BigInt(serverRequiredAmount),
        paymentGateStatus: initialStatus,
        mayarTransactionId: mayarRes.mayarTransactionId,
        checkoutUrl: mayarRes.checkoutUrl,
        fulfillmentJson: {
          selectedPaymentMethod: "MAYAR_V2",
          gatewayProvider: mayarConfig.isProduction
            ? "Mayar Production V2"
            : "Mayar Sandbox V2",
          paymentLinkUrl: mayarRes.checkoutUrl,
          gatewayMode: "HEADLESS_API",
          paymentExpiresAt,
          paymentExpiryMinutes: expiryMinutes,
        },
        auditLogs: {
          create: {
            actorName: data.customerName.trim(),
            action: "CREATE_ORDER_MAYAR_V2",
            beforeStatus: null,
            afterStatus: initialStatus,
            note: `Order & Payment Link Mayar V2 diterbitkan (${orderCode}, tx=${mayarRes.mayarTransactionId}) senilai Rp${serverRequiredAmount.toLocaleString("id-ID")}`,
          },
        },
      },
    });

    try {
      await syncOrderToHub(createdOrder);
    } catch (syncErr) {
      console.warn("[Mayar Headless Hub Sync Warning]:", syncErr);
    }

    return NextResponse.json({
      success: true,
      mode: "HEADLESS_API",
      orderCode: createdOrder.orderCode,
      portalToken: createdOrder.portalToken,
      requiredAmountIdr: serverRequiredAmount,
      checkoutUrl: mayarRes.checkoutUrl,
      mayarTransactionId: mayarRes.mayarTransactionId,
      paymentExpiresAt,
    });
  } catch (err: unknown) {
    console.error("[Mayar Create API Error]:", err);
    if (err instanceof MayarApiError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membuat tautan pembayaran Mayar.",
      },
      { status: 500 }
    );
  }
}
