import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyMidtransSignature } from "@/lib/midtrans/client";
import { syncOrderToHub } from "@/lib/hub/sync-service";
import { sendWhatsAppTextMessage } from "@/lib/whatsapp/client";

/**
 * Menghasilkan daftar kandidat orderCode dari payload notifikasi Midtrans
 * agar mendukung format KK-YYYYMM-XXXX langsung maupun sufiks -FIN-xxxx / -R-xxxx / -xxxx.
 */
function buildOrderCodeCandidates(rawBody: Record<string, unknown>): string[] {
  const candidates: string[] = [];
  if (rawBody.custom_field1 && typeof rawBody.custom_field1 === "string") {
    const cf1 = rawBody.custom_field1.trim();
    if (cf1) candidates.push(cf1);
  }
  const rawOrderId = String(rawBody.order_id || "").trim();
  if (rawOrderId) {
    if (!candidates.includes(rawOrderId)) candidates.push(rawOrderId);
    const strippedStage = rawOrderId.replace(/-(FIN|R|DP)-\d+$/i, "");
    if (strippedStage && !candidates.includes(strippedStage)) {
      candidates.push(strippedStage);
    }
    const strippedSuffix = rawOrderId.replace(/-\d{4}$/, "");
    if (strippedSuffix && !candidates.includes(strippedSuffix)) {
      candidates.push(strippedSuffix);
    }
  }
  return candidates;
}

/**
 * POST /api/webhooks/midtrans
 * Webhook resmi Midtrans (Sumber kebenaran tunggal perubahan status pembayaran)
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = (await req.json()) as Record<string, unknown>;

    const orderId = rawBody.order_id ? String(rawBody.order_id) : "";
    const statusCode =
      rawBody.status_code !== undefined ? String(rawBody.status_code) : "";
    const grossAmount =
      rawBody.gross_amount !== undefined ? String(rawBody.gross_amount) : "";
    const signatureKey = rawBody.signature_key
      ? String(rawBody.signature_key)
      : "";
    const transactionStatus = String(
      rawBody.transaction_status || ""
    ).toLowerCase();
    const fraudStatus = String(
      rawBody.fraud_status || "accept"
    ).toLowerCase();
    const paymentType = String(rawBody.payment_type || "midtrans_snap");
    const midtransTransactionId = rawBody.transaction_id
      ? String(rawBody.transaction_id)
      : null;

    // 1. Validasi Signature SHA-512 (Wajib lulus, anti timing-attack)
    const isSignatureValid = verifyMidtransSignature({
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
    });

    if (!isSignatureValid) {
      console.warn(
        `[Midtrans Webhook] Signature tidak valid ditolak untuk order_id=${orderId}`
      );
      return NextResponse.json(
        { error: "Invalid Midtrans webhook signature" },
        { status: 401 }
      );
    }

    const orderCandidates = buildOrderCodeCandidates(rawBody);
    if (orderCandidates.length === 0) {
      return NextResponse.json(
        { error: "Missing order identifier" },
        { status: 400 }
      );
    }

    // Prioritaskan exact match order_id / custom_field1 sebelum stripped candidate
    let existingOrder = null;
    for (const candidateCode of orderCandidates) {
      existingOrder = await db.publicOrder.findUnique({
        where: { orderCode: candidateCode },
        include: {
          auditLogs: {
            orderBy: { createdAt: "desc" },
          },
        },
      });
      if (existingOrder) break;
    }

    if (!existingOrder) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    const orderCode = existingOrder.orderCode;

    const isSuccess =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept");
    const isPending = transactionStatus === "pending";
    const isExpired = transactionStatus === "expire";
    const isCancelledOrDenied =
      transactionStatus === "cancel" || transactionStatus === "deny";

    // 2. Idempotensi Mutlak
    if (existingOrder.paymentGateStatus === "PAID_100_VERIFIED") {
      return NextResponse.json({
        received: true,
        idempotent: true,
        orderCode,
        paymentGateStatus: existingOrder.paymentGateStatus,
      });
    }

    const isFinalPaymentOrderId = /-FIN-/i.test(orderId);
    if (
      isSuccess &&
      existingOrder.scheme === "B2B_SPLIT_50_50" &&
      existingOrder.paymentGateStatus === "DP_50_VERIFIED" &&
      !isFinalPaymentOrderId
    ) {
      return NextResponse.json({
        received: true,
        idempotent: true,
        orderCode,
        paymentGateStatus: existingOrder.paymentGateStatus,
      });
    }

    // 3. Validasi nominal gross_amount terhadap tagihan resmi di server
    if (isSuccess && grossAmount) {
      const numericGross = Math.round(Number(grossAmount));
      const expectedAmount = Number(existingOrder.requiredAmountIdr);
      if (Number.isFinite(numericGross) && numericGross !== expectedAmount) {
        console.warn(
          `[Midtrans Webhook] Nominal tidak cocok untuk ${orderCode}: diterima ${numericGross}, seharusnya ${expectedAmount}`
        );
        return NextResponse.json(
          { error: "Gross amount mismatch with order record" },
          { status: 400 }
        );
      }
    }

    const existingFulfillment =
      (existingOrder.fulfillmentJson as Record<string, unknown> | null) || {};
    const beforeStatus = existingOrder.paymentGateStatus;

    // 4. Pemetaan Status Transaksi via prisma.$transaction
    if (isSuccess) {
      const hasPriorDpVerified = existingOrder.auditLogs.some(
        (log) => log.afterStatus === "DP_50_VERIFIED"
      );

      const targetStatus =
        existingOrder.scheme === "PUBLIC_FULL_100"
          ? "PAID_100_VERIFIED"
          : beforeStatus === "WAITING_FINAL_50" || hasPriorDpVerified
          ? "PAID_100_VERIFIED"
          : "DP_50_VERIFIED";

      let fulfillmentUpdate: Record<string, unknown> = {
        ...existingFulfillment,
        gatewayProvider: "MIDTRANS",
        selectedPaymentMethod: paymentType.toUpperCase(),
        midtransOrderId: orderId,
        midtransTransactionId,
      };

      if (targetStatus === "PAID_100_VERIFIED") {
        if (existingOrder.scheme === "PUBLIC_FULL_100") {
          fulfillmentUpdate = {
            ...fulfillmentUpdate,
            zoomLink: "https://meet.google.com/karyakita-ai-academy-batch1",
            waGroupLink: "https://chat.whatsapp.com/KaryaKitaAIAcademyB1",
            promptPackUrl:
              "https://karyakita-ai.vercel.app/resources/karyakita-prompt-pack-v1.pdf",
            message:
              "Pembayaran Anda telah terverifikasi otomatis melalui Midtrans. Silakan gabung Grup WhatsApp & akses materi kelas.",
          };
        } else {
          fulfillmentUpdate = {
            ...fulfillmentUpdate,
            projectFilesUrl:
              "https://drive.google.com/drive/folders/karyakita-master-handoff",
            message:
              "Pelunasan 100% terverifikasi otomatis oleh Midtrans. Seluruh aset master proyek terbuka penuh.",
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
            verifiedById: `Midtrans (${paymentType})`,
            verifiedAt: paidTimestamp,
            paymentType,
            midtransTransactionId,
            paidAt: paidTimestamp,
            rejectionReason: null,
            fulfillmentJson: fulfillmentUpdate as never,
            auditLogs: {
              create: {
                actorName: `Midtrans Webhook (${paymentType})`,
                action: "MIDTRANS_SETTLEMENT",
                beforeStatus,
                afterStatus: targetStatus,
                note: `Settlement otomatis Midtrans (${orderId}, tx=${
                  midtransTransactionId || "-"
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

      // Sinkronisasi ke KaryaKita Hub OS (Projects, CashflowEntry di studio_state, & AuditLog)
      try {
        await syncOrderToHub(updatedOrder);
      } catch (syncErr) {
        console.warn("[Midtrans Webhook Hub Sync Warning]:", syncErr);
      }

      // Notifikasi WhatsApp otomatis (opsional bila env WhatsApp terpasang)
      try {
        if (process.env.WHATSAPP_ACCESS_TOKEN && existingOrder.customerWhatsapp) {
          const cleanPhone = existingOrder.customerWhatsapp.replace(/\D/g, "");
          const appUrl =
            process.env.NEXT_PUBLIC_APP_URL || "https://karyakita-ai.vercel.app";
          await sendWhatsAppTextMessage(
            cleanPhone,
            `*Halo ${existingOrder.customerName}!*\n\nPembayaran Anda untuk pesanan *${orderCode}* via *${paymentType}* telah *TERVERIFIKASI OTOMATIS*.\n\nCek status & akses layanan Anda di:\n${appUrl}/status/${orderCode}\n\nTerima kasih telah berkolaborasi bersama KaryaKita!`
          );
        }
      } catch (waErr) {
        console.warn("[Midtrans Webhook WA Warning]:", waErr);
      }

      return NextResponse.json({
        received: true,
        orderCode,
        paymentGateStatus: updatedOrder.paymentGateStatus,
      });
    }

    if (isPending) {
      await db.$transaction(async (tx) => {
        await tx.publicOrder.update({
          where: { orderCode },
          data: {
            paymentType,
            midtransTransactionId,
            fulfillmentJson: {
              ...existingFulfillment,
              selectedPaymentMethod: paymentType.toUpperCase(),
              midtransOrderId: orderId,
              midtransTransactionId,
            } as never,
            auditLogs: {
              create: {
                actorName: `Midtrans Webhook (${paymentType})`,
                action: "MIDTRANS_PENDING",
                beforeStatus,
                afterStatus: beforeStatus,
                note: `Menunggu penyelesaian pembayaran pelanggan melalui ${paymentType} (${orderId}).`,
              },
            },
          },
        });
      });

      return NextResponse.json({
        received: true,
        orderCode,
        paymentGateStatus: beforeStatus,
      });
    }

    if (isExpired || isCancelledOrDenied) {
      const nextStatus = isExpired ? "EXPIRED" : "CANCELLED";
      const reasonText = isExpired
        ? `Batas waktu pembayaran Midtrans (${paymentType}) telah habis.`
        : `Pembayaran Midtrans (${paymentType}) dibatalkan atau ditolak (${transactionStatus}).`;

      const updatedOrder = await db.$transaction(async (tx) => {
        return tx.publicOrder.update({
          where: { orderCode },
          data: {
            paymentGateStatus: nextStatus,
            paymentType,
            midtransTransactionId,
            fulfillmentJson: {
              ...existingFulfillment,
              cancelReason: reasonText,
              midtransOrderId: orderId,
              midtransTransactionId,
            } as never,
            auditLogs: {
              create: {
                actorName: `Midtrans Webhook (${paymentType})`,
                action: isExpired ? "MIDTRANS_EXPIRED" : "MIDTRANS_FAILED",
                beforeStatus,
                afterStatus: nextStatus,
                note: reasonText,
              },
            },
          },
        });
      });

      try {
        await syncOrderToHub(updatedOrder);
      } catch (syncErr) {
        console.warn("[Midtrans Webhook Hub Sync Warning]:", syncErr);
      }

      return NextResponse.json({
        received: true,
        orderCode,
        paymentGateStatus: nextStatus,
      });
    }

    return NextResponse.json({ received: true, orderCode, status: transactionStatus });
  } catch (err: unknown) {
    console.error("[Midtrans Webhook Error]:", err);
    return NextResponse.json(
      { error: "Internal Midtrans webhook error" },
      { status: 500 }
    );
  }
}
