import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { syncOrderToHub } from "@/lib/hub/sync-service";
import {
  verifyMidtransSignature,
  verifyXenditCallbackToken,
} from "@/lib/payment/provider";

/**
 * Webhook Endpoint Multi-Provider (Midtrans, Xendit, DOKU/Faspay & Sandbox CFO)
 * Endpoint: POST /api/webhooks/payment
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const xenditToken = req.headers.get("x-callback-token");
    const webhookSecret = req.headers.get("x-webhook-secret");
    const cfoPinHeader = req.headers.get("x-cfo-pin");

    // 1. Deteksi Provider & Validasi Autentikasi Webhook
    let detectedProvider: "MIDTRANS" | "XENDIT" | "CFO_SANDBOX" | "CUSTOM" = "CUSTOM";
    let isAuthorized = false;

    if (rawBody.signature_key && process.env.MIDTRANS_SERVER_KEY) {
      detectedProvider = "MIDTRANS";
      isAuthorized = verifyMidtransSignature(rawBody);
    } else if (xenditToken && process.env.XENDIT_CALLBACK_TOKEN) {
      detectedProvider = "XENDIT";
      isAuthorized = verifyXenditCallbackToken(xenditToken);
    } else if (
      cfoPinHeader &&
      cfoPinHeader === (process.env.ADMIN_CFO_SECRET_PIN || "192837")
    ) {
      detectedProvider = "CFO_SANDBOX";
      isAuthorized = true;
    } else if (
      webhookSecret &&
      process.env.PAYMENT_WEBHOOK_SECRET &&
      webhookSecret === process.env.PAYMENT_WEBHOOK_SECRET
    ) {
      detectedProvider = "CUSTOM";
      isAuthorized = true;
    }

    if (!isAuthorized) {
      console.warn("[Payment Webhook] Permintaan webhook ditolak (tanda tangan/token tidak valid).");
      return NextResponse.json(
        { error: "Unauthorized webhook request" },
        { status: 401 }
      );
    }

    // 2. Normalisasi Order Code (Midtrans mungkin mengirim suffix '-XXXX' atau di custom_field1)
    const rawOrderRef =
      rawBody.custom_field1 ||
      rawBody.orderCode ||
      rawBody.external_id ||
      rawBody.order_id ||
      "";
    const orderCode = String(rawOrderRef).replace(/-\d{4}$/, "");

    const transactionStatus = String(
      rawBody.transaction_status || rawBody.status || ""
    ).toLowerCase();
    const paymentType = String(
      rawBody.payment_type || rawBody.payment_method || rawBody.methodCode || "GATEWAY"
    ).toUpperCase();

    if (!orderCode) {
      return NextResponse.json({ error: "Missing order identifier" }, { status: 400 });
    }

    const order = await db.publicOrder.findUnique({
      where: { orderCode },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.paymentGateStatus === "CANCELLED") {
      return NextResponse.json({
        received: true,
        ignored: true,
        message: "Order was previously cancelled",
      });
    }

    const isSuccess =
      transactionStatus === "settlement" ||
      transactionStatus === "paid" ||
      transactionStatus === "settled" ||
      transactionStatus === "success" ||
      (transactionStatus === "capture" &&
        String(rawBody.fraud_status || "accept").toLowerCase() === "accept");

    if (isSuccess) {
      // Idempotency: jangan proses ulang jika sudah lunas
      if (order.paymentGateStatus === "PAID_100_VERIFIED") {
        return NextResponse.json({
          success: true,
          message: "Order already settled (idempotent)",
        });
      }

      const targetStatus =
        order.scheme === "PUBLIC_FULL_100"
          ? "PAID_100_VERIFIED"
          : order.paymentGateStatus === "WAITING_FINAL_50"
          ? "PAID_100_VERIFIED"
          : "DP_50_VERIFIED";

      // Hindari double-count DP_50_VERIFIED jika sudah terverifikasi sebelumnya
      if (order.paymentGateStatus === targetStatus) {
        return NextResponse.json({
          success: true,
          message: `Order already in status ${targetStatus} (idempotent)`,
        });
      }

      const existingFulfillment =
        (order.fulfillmentJson as Record<string, unknown> | null) || {};

      let fulfillmentUpdate: Record<string, unknown> = {
        ...existingFulfillment,
        gatewayProvider: detectedProvider,
        selectedPaymentMethod: paymentType,
        gatewayMode:
          detectedProvider === "CFO_SANDBOX" ? "SANDBOX_SIMULATION" : "AUTO_WEBHOOK",
        sandboxSimulated: detectedProvider === "CFO_SANDBOX",
      };

      if (targetStatus === "PAID_100_VERIFIED") {
        if (order.scheme === "PUBLIC_FULL_100") {
          fulfillmentUpdate = {
            ...fulfillmentUpdate,
            zoomLink: "https://meet.google.com/karyakita-ai-academy-batch1",
            waGroupLink: "https://chat.whatsapp.com/KaryaKitaAIAcademyB1",
            promptPackUrl:
              "https://karyakita-ai.vercel.app/resources/karyakita-prompt-pack-v1.pdf",
            message:
              detectedProvider === "CFO_SANDBOX"
                ? "Simulasi Sandbox Gateway berhasil. Akses kelas dibuka."
                : "Pembayaran otomatis terverifikasi. Silakan akses materi & tautan kelas.",
          };
        } else {
          fulfillmentUpdate = {
            ...fulfillmentUpdate,
            projectFilesUrl:
              "https://drive.google.com/drive/folders/karyakita-master-handoff",
            message:
              "Pelunasan 100% terverifikasi otomatis. Berkas master final terbuka.",
          };
        }
      }

      const verifierLabel =
        detectedProvider === "CFO_SANDBOX"
          ? `SANDBOX_TEST (${paymentType})`
          : `AUTO_GATEWAY_${detectedProvider} (${paymentType})`;

      const updatedOrder = await db.$transaction(async (tx) => {
        const updated = await tx.publicOrder.update({
          where: { orderCode },
          data: {
            paymentGateStatus: targetStatus,
            proofAmountIdr: order.requiredAmountIdr,
            proofSubmittedAt: order.proofSubmittedAt || new Date(),
            verifiedById: verifierLabel,
            verifiedAt: new Date(),
            fulfillmentJson: fulfillmentUpdate as never,
            auditLogs: {
              create: {
                actorName: verifierLabel,
                action:
                  detectedProvider === "CFO_SANDBOX"
                    ? "SANDBOX_GATEWAY_SETTLEMENT"
                    : "GATEWAY_SETTLEMENT",
                beforeStatus: order.paymentGateStatus,
                afterStatus: targetStatus,
                note: `Pembayaran via ${paymentType} (${detectedProvider}) terkonfirmasi sebesar Rp${Number(
                  order.requiredAmountIdr
                ).toLocaleString("id-ID")}`,
              },
            },
          },
        });

        await tx.graduationCashCounter.upsert({
          where: { id: "karyakita_cash" },
          create: {
            id: "karyakita_cash",
            currentCashIdr: order.requiredAmountIdr,
            targetCashIdr: BigInt(3500000),
          },
          update: {
            currentCashIdr: {
              increment: order.requiredAmountIdr,
            },
          },
        });

        return updated;
      });

      // Sinkronisasi otomatis ke KaryaKita Hub OS
      try {
        await syncOrderToHub(updatedOrder);
      } catch (syncErr) {
        console.warn("[Webhook Hub Auto-Sync Warning]:", syncErr);
      }

      return NextResponse.json({
        success: true,
        orderCode,
        provider: detectedProvider,
        paymentType,
        afterStatus: targetStatus,
        message: "Payment processed and synced to KaryaKita Hub",
      });
    }

    return NextResponse.json({
      received: true,
      provider: detectedProvider,
      status: transactionStatus,
    });
  } catch (err: unknown) {
    console.error("[Payment Webhook Error]:", err);
    return NextResponse.json(
      { error: "Internal webhook processing error" },
      { status: 500 }
    );
  }
}
