import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyMayarWebhookSecret } from "@/lib/mayar/client";
import { syncOrderToHub } from "@/lib/hub/sync-service";
import { sendWhatsAppTextMessage } from "@/lib/whatsapp/client";
import { getAcademySettings } from "@/lib/academy/settings";

function extractOrderCodeFromText(text?: string | null): string | null {
  if (!text) return null;
  const match = text.match(/\b(KK-(?:[A-Z]+-)?\d{4,6}-\d{3,5})\b/i);
  return match ? match[1].toUpperCase() : null;
}

/**
 * POST /api/webhooks/mayar
 * Webhook resmi Mayar (Event: payment.received, mengabaikan payment.reminder)
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Verifikasi optional webhook secret bila diset di MAYAR_WEBHOOK_SECRET
    if (!verifyMayarWebhookSecret(req)) {
      console.warn("[Mayar Webhook] Permintaan webhook ditolak: secret tidak valid.");
      return NextResponse.json(
        { error: "Unauthorized Mayar webhook request" },
        { status: 401 }
      );
    }

    const rawBody = (await req.json()) as Record<string, unknown>;
    const eventName = String(rawBody.event || "").trim().toLowerCase();
    const data = (rawBody.data || {}) as Record<string, unknown>;

    // Abaikan event non-pelunasan seperti payment.reminder atau testing ping
    if (eventName && eventName !== "payment.received") {
      return NextResponse.json({
        received: true,
        ignored: true,
        event: eventName,
        message: "Non-payment event ignored",
      });
    }

    const rawStatus = String(data.status || "").toUpperCase();
    if (
      rawStatus &&
      rawStatus !== "SUCCESS" &&
      rawStatus !== "PAID" &&
      rawStatus !== "SETTLED"
    ) {
      return NextResponse.json({
        received: true,
        ignored: true,
        event: eventName || "unknown",
        status: rawStatus,
      });
    }

    const txId = String(data.transactionId || data.id || "").trim();
    const customerEmail = String(data.customerEmail || "")
      .trim()
      .toLowerCase();
    const rawAmount = Number(data.amount || 0);
    const paymentType = String(
      data.paymentMethod || data.payment_method || "mayar_checkout"
    );
    const descriptionCode =
      extractOrderCodeFromText(String(data.productDescription || "")) ||
      extractOrderCodeFromText(String(data.description || "")) ||
      extractOrderCodeFromText(String(data.productName || ""));

    // 2. Cari order di database (prioritas: mayarTransactionId -> orderCode di deskripsi -> email + nominal)
    let existingOrder = txId
      ? await db.publicOrder.findFirst({
          where: { mayarTransactionId: txId },
          include: { auditLogs: { orderBy: { createdAt: "desc" } } },
        })
      : null;

    if (!existingOrder && descriptionCode) {
      existingOrder = await db.publicOrder.findUnique({
        where: { orderCode: descriptionCode },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
    }

    if (!existingOrder && customerEmail) {
      existingOrder = await db.publicOrder.findFirst({
        where: {
          customerEmail,
          ...(rawAmount > 0 ? { requiredAmountIdr: BigInt(Math.round(rawAmount)) } : {}),
          paymentGateStatus: {
            in: [
              "WAITING_FULL_100",
              "LOCKED_WAITING_DP",
              "WAITING_FINAL_50",
              "VERIFYING_PROOF",
              "REJECTED_PROOF",
            ],
          },
        },
        orderBy: { createdAt: "desc" },
        include: { auditLogs: { orderBy: { createdAt: "desc" } } },
      });
    }

    if (!existingOrder) {
      // Untuk tes URL dari dashboard Mayar tanpa order nyata di DB, balas 200 agar Test URL Mayar lulus
      if (eventName === "payment.received" && !txId && !customerEmail) {
        return NextResponse.json({
          received: true,
          testPing: true,
          message: "Mayar webhook endpoint active",
        });
      }
      return NextResponse.json(
        { received: true, matched: false, message: "Matching order not found" },
        { status: 200 }
      );
    }

    const orderCode = existingOrder.orderCode;
    const beforeStatus = existingOrder.paymentGateStatus;

    // 3. Idempotensi Mutlak
    if (existingOrder.paymentGateStatus === "PAID_100_VERIFIED") {
      return NextResponse.json({
        received: true,
        idempotent: true,
        orderCode,
        paymentGateStatus: existingOrder.paymentGateStatus,
      });
    }

    const hasPriorDpVerified = existingOrder.auditLogs.some(
      (log) => log.afterStatus === "DP_50_VERIFIED"
    );

    if (
      existingOrder.scheme === "B2B_SPLIT_50_50" &&
      existingOrder.paymentGateStatus === "DP_50_VERIFIED"
    ) {
      return NextResponse.json({
        received: true,
        idempotent: true,
        orderCode,
        paymentGateStatus: existingOrder.paymentGateStatus,
      });
    }

    const targetStatus =
      existingOrder.scheme === "PUBLIC_FULL_100"
        ? "PAID_100_VERIFIED"
        : beforeStatus === "WAITING_FINAL_50" || hasPriorDpVerified
        ? "PAID_100_VERIFIED"
        : "DP_50_VERIFIED";

    const existingFulfillment =
      (existingOrder.fulfillmentJson as Record<string, unknown> | null) || {};
    let fulfillmentUpdate: Record<string, unknown> = {
      ...existingFulfillment,
      gatewayProvider: "MAYAR",
      selectedPaymentMethod: paymentType.toUpperCase(),
      mayarTransactionId: txId || existingOrder.mayarTransactionId,
    };

    if (targetStatus === "PAID_100_VERIFIED") {
      if (existingOrder.scheme === "PUBLIC_FULL_100") {
        const academySettings = await getAcademySettings();
        fulfillmentUpdate = {
          ...fulfillmentUpdate,
          zoomLink: academySettings.zoomLink,
          waGroupLink: academySettings.waGroupLink,
          promptPackUrl: academySettings.promptPackUrl,
          message:
            "Pembayaran Anda telah terverifikasi otomatis melalui Mayar. Silakan gabung Grup WhatsApp & akses materi kelas.",
        };
      } else {
        fulfillmentUpdate = {
          ...fulfillmentUpdate,
          projectFilesUrl:
            "https://drive.google.com/drive/folders/karyakita-master-handoff",
          message:
            "Pelunasan 100% terverifikasi otomatis melalui Mayar. Seluruh aset master proyek terbuka penuh.",
        };
      }
    }

    const paidTimestamp = new Date();
    const updatedOrder = await db.$transaction(async (tx) => {
      const ord = await tx.publicOrder.update({
        where: { orderCode },
        data: {
          paymentGateStatus: targetStatus,
          proofAmountIdr: existingOrder.requiredAmountIdr,
          proofSubmittedAt: existingOrder.proofSubmittedAt || paidTimestamp,
          verifiedById: `Mayar (${paymentType})`,
          verifiedAt: paidTimestamp,
          paymentType,
          mayarTransactionId: txId || existingOrder.mayarTransactionId,
          paidAt: paidTimestamp,
          rejectionReason: null,
          fulfillmentJson: fulfillmentUpdate as never,
          auditLogs: {
            create: {
              actorName: `Mayar Webhook (${paymentType})`,
              action: "MAYAR_PAYMENT_RECEIVED",
              beforeStatus,
              afterStatus: targetStatus,
              note: `Pembayaran Mayar diterima (tx=${
                txId || "-"
              }) sebesar Rp${Number(
                existingOrder.requiredAmountIdr
              ).toLocaleString("id-ID")}`,
            },
          },
        },
      });

      await tx.graduationCashCounter.upsert({
        where: { id: "karyakita_cash" },
        create: {
          id: "karyakita_cash",
          currentCashIdr: existingOrder.requiredAmountIdr,
          targetCashIdr: BigInt(3500000),
        },
        update: {
          currentCashIdr: {
            increment: existingOrder.requiredAmountIdr,
          },
        },
      });

      return ord;
    });

    // Sinkronisasi otomatis ke KaryaKita Hub OS
    try {
      await syncOrderToHub(updatedOrder);
    } catch (syncErr) {
      console.warn("[Mayar Webhook Hub Sync Warning]:", syncErr);
    }

    // Notifikasi WhatsApp otomatis (opsional bila env WhatsApp terpasang)
    try {
      if (process.env.WHATSAPP_ACCESS_TOKEN && existingOrder.customerWhatsapp) {
        const cleanPhone = existingOrder.customerWhatsapp.replace(/\D/g, "");
        const appUrl =
          process.env.NEXT_PUBLIC_APP_URL || "https://karyakita-ai.vercel.app";
        await sendWhatsAppTextMessage(
          cleanPhone,
          `*Halo ${existingOrder.customerName}!*\n\nPembayaran Anda untuk pesanan *${orderCode}* melalui *Mayar (${paymentType})* telah *TERVERIFIKASI OTOMATIS*.\n\nAkses layanan & status pesanan Anda:\n${appUrl}/status/${orderCode}\n\nTerima kasih telah berkolaborasi bersama KaryaKita!`
        );
      }
    } catch (waErr) {
      console.warn("[Mayar Webhook WA Warning]:", waErr);
    }

    return NextResponse.json({
      received: true,
      orderCode,
      paymentGateStatus: updatedOrder.paymentGateStatus,
    });
  } catch (err: unknown) {
    console.error("[Mayar Webhook Error]:", err);
    return NextResponse.json(
      { error: "Internal Mayar webhook error" },
      { status: 500 }
    );
  }
}
