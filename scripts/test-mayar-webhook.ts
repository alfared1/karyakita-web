/**
 * Skrip Tes Lokal Webhook Mayar (payment.received, idempotensi, & payment.reminder)
 * File: scripts/test-mayar-webhook.ts
 *
 * Cara menjalankan:
 *   npm run test:mayar
 */

import fs from "node:fs";
import path from "node:path";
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

function makeMayarWebhookRequest(
  body: Record<string, unknown>,
  secret?: string
): NextRequest {
  const url = secret
    ? `http://localhost:3000/api/webhooks/mayar?secret=${encodeURIComponent(secret)}`
    : "http://localhost:3000/api/webhooks/mayar";
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function runTests() {
  const { db } = await import("../src/lib/db");
  const { POST: handleMayarWebhook } = await import(
    "../src/app/api/webhooks/mayar/route"
  );

  console.log("===============================================================");
  console.log("🚀 PENGUJIAN WEBHOOK MAYAR (/api/webhooks/mayar)");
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
  const testAcaCode = `KK-202612-${suffix}`;
  const testB2bCode = `KK-202612-B${suffix.slice(-3)}`;
  const mayarTxAca = `mayar-tx-aca-${Date.now()}`;
  const mayarTxB2b = `mayar-tx-b2b-${Date.now()}`;

  const initialCounter = await db.graduationCashCounter.findUnique({
    where: { id: "karyakita_cash" },
  });

  try {
    // Siapkan order uji AI Academy & B2B
    await db.publicOrder.create({
      data: {
        orderCode: testAcaCode,
        portalToken: `mayar_aca_tok_${Date.now()}`,
        scheme: "PUBLIC_FULL_100",
        unitCode: "academy",
        customerName: "Peserta Uji Mayar",
        customerWhatsapp: "081234567890",
        customerEmail: "mayar.test@karyakita.id",
        organization: "STMIK Tazkia",
        contractValueIdr: BigInt(25000),
        requiredAmountIdr: BigInt(25000),
        paymentGateStatus: "WAITING_FULL_100",
        mayarTransactionId: mayarTxAca,
      },
    });

    await db.publicOrder.create({
      data: {
        orderCode: testB2bCode,
        portalToken: `mayar_b2b_tok_${Date.now()}`,
        scheme: "B2B_SPLIT_50_50",
        unitCode: "webtech",
        customerName: "Klien B2B Mayar",
        customerWhatsapp: "081399998888",
        customerEmail: "b2b.mayar@karyakita.id",
        organization: "PT Syirkah Digital",
        contractValueIdr: BigInt(2500000),
        requiredAmountIdr: BigInt(1250000),
        paymentGateStatus: "LOCKED_WAITING_DP",
        mayarTransactionId: mayarTxB2b,
      },
    });

    // Test 1: Event payment.reminder diabaikan (200 OK tanpa melunasi)
    const reminderRes = await handleMayarWebhook(
      makeMayarWebhookRequest(
        {
          event: "payment.reminder",
          data: {
            transactionId: mayarTxAca,
            status: "PENDING",
            amount: 25000,
          },
        },
        process.env.MAYAR_WEBHOOK_SECRET || undefined
      )
    );
    const reminderJson = await reminderRes.json();
    const afterReminder = await db.publicOrder.findUnique({
      where: { orderCode: testAcaCode },
    });
    assert(
      reminderRes.status === 200 &&
        reminderJson.ignored === true &&
        afterReminder?.paymentGateStatus === "WAITING_FULL_100",
      "Event payment.reminder membalas 200 OK dan tidak mengubah status lunas"
    );

    // Test 2: Event payment.received melunasi order AI Academy (PAID_100_VERIFIED)
    const acaRes = await handleMayarWebhook(
      makeMayarWebhookRequest(
        {
          event: "payment.received",
          data: {
            id: mayarTxAca,
            transactionId: mayarTxAca,
            status: "SUCCESS",
            amount: 25000,
            customerEmail: "mayar.test@karyakita.id",
            paymentMethod: "QRIS",
          },
        },
        process.env.MAYAR_WEBHOOK_SECRET || undefined
      )
    );
    const acaJson = await acaRes.json();
    const settledAca = await db.publicOrder.findUnique({
      where: { orderCode: testAcaCode },
    });
    assert(
      acaRes.status === 200 &&
        acaJson.received === true &&
        settledAca?.paymentGateStatus === "PAID_100_VERIFIED",
      "Webhook payment.received mengubah order AI Academy ke PAID_100_VERIFIED"
    );

    // Test 3: Idempotensi bila event payment.received dikirim ulang
    const dupRes = await handleMayarWebhook(
      makeMayarWebhookRequest(
        {
          event: "payment.received",
          data: {
            id: mayarTxAca,
            transactionId: mayarTxAca,
            status: "SUCCESS",
            amount: 25000,
            paymentMethod: "QRIS",
          },
        },
        process.env.MAYAR_WEBHOOK_SECRET || undefined
      )
    );
    const dupJson = await dupRes.json();
    assert(
      dupRes.status === 200 && dupJson.idempotent === true,
      "Pengiriman ulang webhook payment.received ditangani secara idempoten (HTTP 200)"
    );

    // Test 4: Event payment.received untuk DP 50% B2B membuka gerbang DP_50_VERIFIED
    const b2bRes = await handleMayarWebhook(
      makeMayarWebhookRequest(
        {
          event: "payment.received",
          data: {
            id: mayarTxB2b,
            transactionId: mayarTxB2b,
            status: "SUCCESS",
            amount: 1250000,
            paymentMethod: "BCA_VA",
          },
        },
        process.env.MAYAR_WEBHOOK_SECRET || undefined
      )
    );
    const settledB2b = await db.publicOrder.findUnique({
      where: { orderCode: testB2bCode },
    });
    assert(
      b2bRes.status === 200 && settledB2b?.paymentGateStatus === "DP_50_VERIFIED",
      "Webhook payment.received untuk DP 50% B2B membuka status DP_50_VERIFIED"
    );
  } catch (err) {
    console.error("Fatal error saat pengujian webhook Mayar:", err);
    failed++;
  } finally {
    await db.publicOrder.deleteMany({
      where: { orderCode: { in: [testAcaCode, testB2bCode] } },
    });
    if (initialCounter) {
      await db.graduationCashCounter.update({
        where: { id: "karyakita_cash" },
        data: { currentCashIdr: initialCounter.currentCashIdr },
      });
    }
    console.log("\n🧹 Data uji coba webhook Mayar telah dibersihkan.");
  }

  console.log("===============================================================");
  console.log(`HASIL AKHIR: ${passed} PASS, ${failed} FAIL`);
  console.log("===============================================================");

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
