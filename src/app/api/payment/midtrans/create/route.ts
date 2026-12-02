import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  generatePortalToken,
} from "@/lib/payment/order-utils";
import {
  createSnapTransaction,
  getMidtransConfig,
  MidtransApiError,
} from "@/lib/midtrans/client";
import { computePaymentExpiresAt } from "@/lib/payment/expiry";
import { syncOrderToHub } from "@/lib/hub/sync-service";

/**
 * Katalog harga resmi sisi server (Mencegah manipulasi nominal dari browser).
 */
const SERVER_ACADEMY_BATCH_PRICES: Record<string, { price: number; label: string }> = {
  batch1_promo: { price: 25000, label: "Tiket AI Academy Batch 1 (Early Bird Promo)" },
  regular: { price: 75000, label: "Tiket AI Academy (Reguler)" },
};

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

const createMidtransSchema = z.object({
  // Opsi 1: Checkout untuk order yang sudah ada (mis. dari /pay/[token] atau /status/[orderCode])
  portalToken: z.string().optional(),
  orderCode: z.string().optional(),

  // Opsi 2: Membuat order baru sekaligus transaksi Snap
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
 * POST /api/payment/midtrans/create
 * Membuat order (atau memuat order eksisting) & menerbitkan Midtrans Snap Token syariah.
 */
export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (!checkRateLimit(ip, 20)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan pembayaran. Mohon tunggu beberapa menit." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = createMidtransSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const midtransConfig = getMidtransConfig();
    if (!midtransConfig.serverKey) {
      return NextResponse.json(
        {
          error:
            "Konfigurasi MIDTRANS_SERVER_KEY belum aktif di server. Silakan gunakan tab Transfer Manual Bank Syariah (BSI 7350300672) atau lengkapi API key Midtrans.",
          code: "MIDTRANS_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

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
              "DP 50% sudah lunas dan proyek sedang dikerjakan. Tagihan pelunasan 50% akan dibuka setelah tahap review selesai.",
          },
          { status: 400 }
        );
      }

      const requiredAmount = Number(existingOrder.requiredAmountIdr);
      const isFinal50 = existingOrder.paymentGateStatus === "WAITING_FINAL_50";
      const isRetry =
        existingOrder.paymentGateStatus === "EXPIRED" ||
        existingOrder.paymentGateStatus === "CANCELLED" ||
        existingOrder.paymentGateStatus === "REJECTED_PROOF" ||
        Boolean(existingOrder.snapToken);

      const stageSuffix = isFinal50
        ? `FIN-${Date.now().toString().slice(-4)}`
        : isRetry
        ? `R-${Date.now().toString().slice(-4)}`
        : "";
      const midtransOrderId = stageSuffix
        ? `${existingOrder.orderCode}-${stageSuffix}`
        : existingOrder.orderCode;

      const expiryMinutes = 1440;
      const snapRes = await createSnapTransaction({
        orderCode: existingOrder.orderCode,
        midtransOrderId,
        grossAmountIdr: requiredAmount,
        itemId: existingOrder.orderCode,
        itemName: isFinal50
          ? `Pelunasan 50% ${existingOrder.unitCode.toUpperCase()} (${existingOrder.orderCode})`
          : existingOrder.scheme === "B2B_SPLIT_50_50"
          ? `DP 50% ${existingOrder.unitCode.toUpperCase()} (${existingOrder.orderCode})`
          : `Tiket ${existingOrder.unitCode.toUpperCase()} (${existingOrder.orderCode})`,
        customerName: existingOrder.customerName,
        customerEmail: existingOrder.customerEmail,
        customerWhatsapp: existingOrder.customerWhatsapp,
        expiryMinutes,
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
      const paymentExpiresAt = computePaymentExpiresAt(expiryMinutes);

      const updatedOrder = await db.publicOrder.update({
        where: { orderCode: existingOrder.orderCode },
        data: {
          paymentGateStatus: resetStatus,
          snapToken: snapRes.snapToken,
          snapRedirectUrl: snapRes.redirectUrl,
          fulfillmentJson: {
            ...existingFulfillment,
            selectedPaymentMethod: "MIDTRANS_SNAP",
            gatewayProvider: midtransConfig.isProduction
              ? "Midtrans Production"
              : "Midtrans Sandbox",
            paymentLinkUrl: snapRes.redirectUrl,
            gatewayMode: midtransConfig.isProduction
              ? "PRODUCTION_GO_LIVE"
              : "SANDBOX_READY",
            paymentExpiresAt,
            paymentExpiryMinutes: expiryMinutes,
          } as never,
          auditLogs: {
            create: {
              actorName: existingOrder.customerName,
              action: "CREATE_MIDTRANS_SNAP",
              beforeStatus: existingOrder.paymentGateStatus,
              afterStatus: resetStatus,
              note: `Sesi Midtrans Snap (${midtransOrderId}) dibuat sebesar Rp${requiredAmount.toLocaleString("id-ID")}`,
            },
          },
        },
      });

      try {
        await syncOrderToHub(updatedOrder);
      } catch (syncErr) {
        console.warn("[Midtrans Create Hub Sync Warning]:", syncErr);
      }

      return NextResponse.json({
        success: true,
        orderCode: updatedOrder.orderCode,
        portalToken: updatedOrder.portalToken,
        requiredAmountIdr: requiredAmount,
        snapToken: snapRes.snapToken,
        redirectUrl: snapRes.redirectUrl,
        paymentExpiresAt,
      });
    }

    // =========================================================================
    // KASUS B: Pembuatan Order Baru + Transaksi Snap (Hitung Nominal di Server)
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
        data.batchId && SERVER_ACADEMY_BATCH_PRICES[data.batchId]
          ? data.batchId
          : "batch1_promo";
      const batchInfo = SERVER_ACADEMY_BATCH_PRICES[batchKey];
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

    // Pastikan orderCode KK-YYYYMM-XXXX unik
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

    // Terbitkan Snap Transaction terlebih dahulu agar bila gagal tidak meninggalkan order yatim
    const snapRes = await createSnapTransaction({
      orderCode,
      midtransOrderId: orderCode,
      grossAmountIdr: serverRequiredAmount,
      itemId: orderCode,
      itemName: itemLabel || `Pembayaran KaryaKita (${orderCode})`,
      customerName: data.customerName.trim(),
      customerEmail: data.customerEmail.trim().toLowerCase(),
      customerWhatsapp: data.customerWhatsapp.trim(),
      expiryMinutes,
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
        snapToken: snapRes.snapToken,
        snapRedirectUrl: snapRes.redirectUrl,
        fulfillmentJson: {
          selectedPaymentMethod: "MIDTRANS_SNAP",
          gatewayProvider: midtransConfig.isProduction
            ? "Midtrans Production"
            : "Midtrans Sandbox",
          paymentLinkUrl: snapRes.redirectUrl,
          gatewayMode: midtransConfig.isProduction
            ? "PRODUCTION_GO_LIVE"
            : "SANDBOX_READY",
          paymentExpiresAt,
          paymentExpiryMinutes: expiryMinutes,
        },
        auditLogs: {
          create: {
            actorName: data.customerName.trim(),
            action: "CREATE_ORDER_MIDTRANS_SNAP",
            beforeStatus: null,
            afterStatus: initialStatus,
            note: `Order & Snap Token diterbitkan (${orderCode}) senilai Rp${serverRequiredAmount.toLocaleString("id-ID")}`,
          },
        },
      },
    });

    try {
      await syncOrderToHub(createdOrder);
    } catch (syncErr) {
      console.warn("[Hub Auto-Sync Warning on Midtrans Create]:", syncErr);
    }

    return NextResponse.json({
      success: true,
      orderCode: createdOrder.orderCode,
      portalToken: createdOrder.portalToken,
      requiredAmountIdr: serverRequiredAmount,
      snapToken: snapRes.snapToken,
      redirectUrl: snapRes.redirectUrl,
      paymentExpiresAt,
    });
  } catch (err: unknown) {
    console.error("[Midtrans Create API Error]:", err);
    if (err instanceof MidtransApiError) {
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
            : "Gagal membuat sesi pembayaran Midtrans Snap.",
      },
      { status: 500 }
    );
  }
}
