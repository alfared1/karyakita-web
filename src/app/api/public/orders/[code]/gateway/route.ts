import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createGatewayPaymentSession } from "@/lib/payment/provider";
import { PaymentMethodCode, PAYMENT_METHODS } from "@/config/payment-methods";

const validMethodCodes = PAYMENT_METHODS.map((m) => m.code) as [
  PaymentMethodCode,
  ...PaymentMethodCode[]
];

const gatewayRequestSchema = z.object({
  methodCode: z.enum(validMethodCodes),
  preferredGateway: z.enum(["midtrans", "xendit", "doku", "faspay"]).optional(),
  renewExpiry: z.boolean().optional(),
});

/**
 * Membuat / memperbarui sesi Payment Gateway atau instruksi kanal bayar pilihan klien
 * POST /api/public/orders/[code]/gateway
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await req.json();

    const parsed = gatewayRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const order = await db.publicOrder.findUnique({
      where: { orderCode: code },
    });

    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    if (order.paymentGateStatus === "CANCELLED") {
      return NextResponse.json(
        { error: "Pembayaran untuk pesanan ini sudah dibatalkan." },
        { status: 400 }
      );
    }

    const { methodCode, preferredGateway, renewExpiry } = parsed.data;

    const instructions = await createGatewayPaymentSession({
      orderCode: order.orderCode,
      amountIdr: Number(order.requiredAmountIdr),
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerWhatsapp: order.customerWhatsapp,
      description: `Pembayaran ${order.unitCode.toUpperCase()} (${order.orderCode})`,
      methodCode,
      preferredGateway,
    });

    // Simpan preferensi kanal pembayaran klien & batas waktu pembayaran di fulfillmentJson
    const existingFulfillment =
      (order.fulfillmentJson as Record<string, unknown> | null) || {};
    const existingExpiresAt = existingFulfillment.paymentExpiresAt as string | undefined;
    const isExistingExpired =
      !existingExpiresAt || new Date(existingExpiresAt).getTime() <= Date.now();
    const shouldRefreshExpiry =
      Boolean(renewExpiry) ||
      isExistingExpired ||
      existingFulfillment.selectedPaymentMethod !== methodCode;
    const finalExpiresAt = shouldRefreshExpiry
      ? instructions.expiresAt
      : existingExpiresAt!;

    await db.publicOrder.update({
      where: { orderCode: code },
      data: {
        fulfillmentJson: {
          ...existingFulfillment,
          selectedPaymentMethod: methodCode,
          gatewayProvider: instructions.provider,
          paymentLinkUrl: instructions.paymentLinkUrl || existingFulfillment.paymentLinkUrl || null,
          gatewayMode: instructions.operationalState,
          paymentExpiresAt: finalExpiresAt,
          paymentExpiryMinutes: instructions.expiryMinutes,
        } as never,
        ...(renewExpiry
          ? {
              auditLogs: {
                create: {
                  actorName: order.customerName,
                  action: "RENEW_PAYMENT_EXPIRY",
                  beforeStatus: order.paymentGateStatus,
                  afterStatus: order.paymentGateStatus,
                  note: `Klien memperbarui batas waktu pembayaran (${methodCode}) hingga ${finalExpiresAt}`,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      orderCode: order.orderCode,
      instructions: {
        ...instructions,
        expiresAt: finalExpiresAt,
      },
    });
  } catch (err: unknown) {
    console.error("[Gateway Session API Error]:", err);
    return NextResponse.json(
      { error: "Gagal menyiapkan instruksi kanal pembayaran." },
      { status: 500 }
    );
  }
}
