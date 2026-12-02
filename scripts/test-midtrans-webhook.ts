/**
 * Skrip Tes Lokal Webhook Midtrans (SHA-512 Signature, Settlement, Idempotensi, & Expiry)
 * File: scripts/test-midtrans-webhook.ts
 *
 * Cara menjalankan:
 *   npm run test:midtrans
 *   atau: npx tsx scripts/test-midtrans-webhook.ts
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest } from "next/server";

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const TEST_SECRET =
  process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ||
  process.env.MIDTRANS_SERVER_KEY?.trim() ||
  "SB-Mid-server-TEST-LOCAL-SECRET-123456";

// Pastikan handler membaca secret uji bila .env belum memiliki key Midtrans
if (!process.env.MIDTRANS_SERVER_KEY) {
  process.env.MIDTRANS_SERVER_KEY = TEST_SECRET;
}
if (!process.env.MIDTRANS_SIGNATURE_SECRET_KEY) {
  process.env.MIDTRANS_SIGNATURE_SECRET_KEY = TEST_SECRET;
}

function buildMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  secretKey: string
): string {
  return crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${secretKey}`, "utf8")
    .digest("hex");
}

function makeWebhookRequest(body: Record<string, unknown>): NextRequest {
  return new NextRequest("http://localhost:3000/api/webhooks/midtrans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function runTests() {
  const { db } = await import("../src/lib/db");
  const { POST: handleMidtransWebhook } = await import(
    "../src/app/api/webhooks/midtrans/route"
  );

  console.log("===============================================================");
  console.log("🚀 PENGUJIAN WEBHOOK MIDTRANS (/api/webhooks/midtrans)");
  console.log("===============================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, label: string) {
    if (condition) {
      console.log(`✅ PASS: ${label}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${label}`);
      failed++;
    }
  }

  const suffix = Date.now().toString().slice(-4);
  const testOrderCode = `KK-202612-${suffix}`;
  const testExpiredCode = `KK-202612-E${suffix.slice(-3)}`;
  const initialCounter = await db.graduationCashCounter.findUnique({
    where: { id: "karyakita_cash" },
  });

  try {
    // 1. Siapkan order uji AI Academy (PUBLIC_FULL_100)
    await db.publicOrder.create({
      data: {
        orderCode: testOrderCode,
        portalToken: `midtrans_test_tok_${Date.now()}`,
        scheme: "PUBLIC_FULL_100",
        unitCode: "academy",
        customerName: "Peserta Uji Midtrans",
        customerWhatsapp: "081234567890",
        customerEmail: "midtrans.test@karyakita.id",
        organization: "STMIK Tazkia",
        contractValueIdr: BigInt(25000),
        requiredAmountIdr: BigInt(25000),
        paymentGateStatus: "WAITING_FULL_100",
      },
    });

    // Test 1: Tolak signature palsu dengan 401
    const badRes = await handleMidtransWebhook(
      makeWebhookRequest({
        order_id: testOrderCode,
        status_code: "200",
        gross_amount: "25000.00",
        transaction_status: "settlement",
        payment_type: "gopay",
        signature_key: "deadbeef".repeat(16),
      })
    );
    assert(
      badRes.status === 401,
      "Signature SHA-512 tidak valid ditolak dengan HTTP 401"
    );

    // Test 2: Settlement valid membuka akses (PAID_100_VERIFIED)
    const validSig = buildMidtransSignature(
      testOrderCode,
      "200",
      "25000.00",
      TEST_SECRET
    );
    const okRes = await handleMidtransWebhook(
      makeWebhookRequest({
        order_id: testOrderCode,
        status_code: "200",
        gross_amount: "25000.00",
        transaction_status: "settlement",
        fraud_status: "accept",
        payment_type: "gopay",
        transaction_id: `tx-midtrans-sim-${Date.now()}`,
        signature_key: validSig,
      })
    );
    const okJson = await okRes.json();
    assert(okRes.status === 200 && okJson.received === true, "Webhook settlement valid mengembalikan HTTP 200");

    const settledOrder = await db.publicOrder.findUnique({
      where: { orderCode: testOrderCode },
    });
    assert(
      settledOrder?.paymentGateStatus === "PAID_100_VERIFIED",
      "Status order berubah ke PAID_100_VERIFIED setelah settlement"
    );
    assert(
      settledOrder?.paymentType === "gopay" && Boolean(settledOrder?.paidAt),
      "Field paymentType dan paidAt tersimpan di database"
    );

    // Test 3: Idempotensi bila webhook settlement dikirim ulang
    const dupRes = await handleMidtransWebhook(
      makeWebhookRequest({
        order_id: testOrderCode,
        status_code: "200",
        gross_amount: "25000.00",
        transaction_status: "settlement",
        fraud_status: "accept",
        payment_type: "gopay",
        transaction_id: settledOrder?.midtransTransactionId,
        signature_key: validSig,
      })
    );
    const dupJson = await dupRes.json();
    assert(
      dupRes.status === 200 && dupJson.idempotent === true,
      "Pengiriman ulang webhook settlement ditangani secara idempoten (HTTP 200)"
    );

    // Test 4: Status expire menandai order EXPIRED
    await db.publicOrder.create({
      data: {
        orderCode: testExpiredCode,
        portalToken: `midtrans_exp_tok_${Date.now()}`,
        scheme: "PUBLIC_FULL_100",
        unitCode: "academy",
        customerName: "Peserta Expired Uji",
        customerWhatsapp: "081234567891",
        customerEmail: "expired.test@karyakita.id",
        contractValueIdr: BigInt(75000),
        requiredAmountIdr: BigInt(75000),
        paymentGateStatus: "WAITING_FULL_100",
      },
    });
    const expSig = buildMidtransSignature(
      testExpiredCode,
      "202",
      "75000.00",
      TEST_SECRET
    );
    const expRes = await handleMidtransWebhook(
      makeWebhookRequest({
        order_id: testExpiredCode,
        status_code: "202",
        gross_amount: "75000.00",
        transaction_status: "expire",
        payment_type: "bca_va",
        transaction_id: `tx-exp-${Date.now()}`,
        signature_key: expSig,
      })
    );
    const expiredOrder = await db.publicOrder.findUnique({
      where: { orderCode: testExpiredCode },
    });
    assert(
      expRes.status === 200 && expiredOrder?.paymentGateStatus === "EXPIRED",
      "Webhook status 'expire' mengubah status order ke EXPIRED"
    );
  } catch (err) {
    console.error("Fatal error saat pengujian webhook Midtrans:", err);
    failed++;
  } finally {
    await db.publicOrder.deleteMany({
      where: { orderCode: { in: [testOrderCode, testExpiredCode] } },
    });
    if (initialCounter) {
      await db.graduationCashCounter.update({
        where: { id: "karyakita_cash" },
        data: { currentCashIdr: initialCounter.currentCashIdr },
      });
    }
    console.log("\n🧹 Data uji coba webhook Midtrans telah dibersihkan.");
  }

  console.log("===============================================================");
  console.log(`HASIL AKHIR: ${passed} PASS, ${failed} FAIL`);
  console.log("===============================================================");

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
