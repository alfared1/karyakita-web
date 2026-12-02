import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { syncOrderToHub } from "@/lib/hub/sync-service";

const cancelSchema = z.object({
  reason: z.string().max(300, "Alasan pembatalan maksimal 300 karakter").optional(),
  portalToken: z.string().optional(),
});

const CANCELLABLE_CLIENT_STATUSES = new Set([
  "LOCKED_WAITING_DP",
  "WAITING_FULL_100",
  "VERIFYING_PROOF",
  "REJECTED_PROOF",
]);

/**
 * POST /api/public/orders/[code]/cancel
 * Membatalkan pembayaran / pesanan yang belum diverifikasi sah oleh CFO
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await req.json().catch(() => ({}));

    const parsed = cancelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { reason, portalToken } = parsed.data;

    const existingOrder = await db.publicOrder.findUnique({
      where: { orderCode: code },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (portalToken && existingOrder.portalToken !== portalToken) {
      return NextResponse.json(
        { error: "Token portal pembayaran tidak cocok." },
        { status: 403 }
      );
    }

    if (existingOrder.paymentGateStatus === "CANCELLED") {
      return NextResponse.json({
        success: true,
        orderCode: existingOrder.orderCode,
        paymentGateStatus: "CANCELLED",
        message: "Pembayaran untuk pesanan ini memang sudah dibatalkan sebelumnya.",
      });
    }

    if (!CANCELLABLE_CLIENT_STATUSES.has(existingOrder.paymentGateStatus)) {
      return NextResponse.json(
        {
          error:
            "Pembayaran yang sudah diverifikasi sah oleh CFO atau sedang berjalan tidak dapat dibatalkan sepihak. Silakan hubungi tim KaryaKita via WhatsApp.",
        },
        { status: 400 }
      );
    }

    const beforeStatus = existingOrder.paymentGateStatus;
    const cleanReason =
      reason?.trim() || "Dibatalkan oleh klien sebelum verifikasi pembayaran";
    const existingFulfillment =
      (existingOrder.fulfillmentJson as Record<string, unknown> | null) || {};

    const updatedOrder = await db.publicOrder.update({
      where: { orderCode: code },
      data: {
        paymentGateStatus: "CANCELLED",
        fulfillmentJson: {
          ...existingFulfillment,
          paymentLinkUrl: null,
          cancelledAt: new Date().toISOString(),
          cancelReason: cleanReason,
          cancelledBy: existingOrder.customerName,
        } as never,
        auditLogs: {
          create: {
            actorName: existingOrder.customerName,
            action: "CANCEL_PAYMENT",
            beforeStatus,
            afterStatus: "CANCELLED",
            note: `Pembayaran dibatalkan oleh klien. Alasan: ${cleanReason}`,
          },
        },
      },
    });

    // Sinkronisasi pembatalan ke KaryaKita Hub OS
    try {
      await syncOrderToHub(updatedOrder);
    } catch (syncErr) {
      console.warn("[Hub Auto-Sync Warning on Cancel Payment]:", syncErr);
    }

    return NextResponse.json({
      success: true,
      orderCode: updatedOrder.orderCode,
      paymentGateStatus: updatedOrder.paymentGateStatus,
      cancelReason: cleanReason,
      message: "Pembayaran dan tagihan pesanan berhasil dibatalkan.",
    });
  } catch (err: unknown) {
    console.error("[Cancel Order API Error]:", err);
    return NextResponse.json(
      { error: "Gagal membatalkan pembayaran. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
