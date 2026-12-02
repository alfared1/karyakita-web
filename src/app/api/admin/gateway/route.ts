import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getGatewayEnvironmentStatus } from "@/lib/payment/provider";
import {
  PAYMENT_PROVIDERS,
  PAYMENT_METHODS,
  INTEGRATION_CHANNELS,
  GATEWAY_ACTIVATION_STAGES,
} from "@/config/payment-methods";
import { POST as handleWebhookPost } from "@/app/api/webhooks/payment/route";

const simulateSchema = z.object({
  orderCode: z.string().min(4),
  methodCode: z.string().default("GOPAY"),
  pin: z.string().optional(),
});

function verifyPin(req: NextRequest, bodyPin?: string): boolean {
  const headerPin = req.headers.get("x-cfo-pin") || bodyPin;
  const expectedPin = process.env.ADMIN_CFO_SECRET_PIN || "192837";
  return Boolean(headerPin && headerPin === expectedPin);
}

/**
 * GET /api/admin/gateway
 * Status konfigurasi Payment Gateway & panduan KYB/Sandbox/Go-Live/Settlement
 */
export async function GET(req: NextRequest) {
  if (!verifyPin(req)) {
    return NextResponse.json({ error: "Otorisasi PIN CFO diperlukan." }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    status: getGatewayEnvironmentStatus(),
    providers: PAYMENT_PROVIDERS,
    methods: PAYMENT_METHODS,
    integrationChannels: INTEGRATION_CHANNELS,
    activationStages: GATEWAY_ACTIVATION_STAGES,
  });
}

/**
 * POST /api/admin/gateway
 * Menjalankan uji coba transaksi Sandbox (Tahap 2) via Webhook Internal
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = simulateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data simulasi tidak valid." }, { status: 400 });
    }

    const { orderCode, methodCode, pin } = parsed.data;
    if (!verifyPin(req, pin)) {
      return NextResponse.json({ error: "PIN CFO tidak valid." }, { status: 403 });
    }

    // Buat internal NextRequest ke webhook handler resmi
    const webhookReq = new NextRequest(new URL("/api/webhooks/payment", req.url), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-cfo-pin": process.env.ADMIN_CFO_SECRET_PIN || "192837",
      },
      body: JSON.stringify({
        orderCode,
        transaction_status: "settlement",
        payment_type: methodCode,
      }),
    });

    return handleWebhookPost(webhookReq);
  } catch (err: unknown) {
    console.error("[Admin Gateway Simulate Error]:", err);
    return NextResponse.json(
      { error: "Gagal menjalankan simulasi Sandbox Gateway." },
      { status: 500 }
    );
  }
}
