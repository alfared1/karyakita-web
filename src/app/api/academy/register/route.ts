import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { registerPending } from "@/server/academyAccess";
import { isHubMode, registerWithHub } from "@/server/academyHub";
import { clientIp, hitRateLimit } from "@/server/rateLimit";

const bodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().regex(/^[+0-9\s-]{8,20}$/),
  /** Honeypot: harus kosong. */
  website: z.string().max(0).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Data pendaftar belum lengkap." }, { status: 400 });
  }
  if (!hitRateLimit(`register:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak pendaftaran dari perangkat ini." }, { status: 429 });
  }
  try {
    const { name, email, whatsapp } = parsed.data;
    const status = isHubMode()
      ? await registerWithHub({ fullName: name, email, whatsapp, programName: "Workshop Publik Batch 1" })
      : await registerPending(parsed.data);
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    console.error("[Academy Register Error]:", err);
    return NextResponse.json({ ok: false, error: "Pendaftaran belum tersimpan, tetap lanjutkan kirim bukti via WhatsApp." }, { status: 503 });
  }
}
