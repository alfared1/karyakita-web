import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ACADEMY_COOKIE, ACADEMY_COOKIE_MAX_AGE, verifyAccess } from "@/server/academyAccess";
import { HUB_COOKIE, HUB_COOKIE_MAX_AGE, createHubSessionCookie, isHubMode, verifyWithHub } from "@/server/academyHub";
import { clientIp, hitRateLimit } from "@/server/rateLimit";
import { ACCESS_CODE_PATTERN, normalizeAccessCode } from "@/data/academy";

const bodySchema = z.object({
  email: z.string().trim().email().max(160),
  accessCode: z.string().trim().min(4).max(24),
});

const WINDOW = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Email atau kode akses belum diisi dengan benar." }, { status: 400 });
  }
  const email = parsed.data.email.toLowerCase();
  const code = normalizeAccessCode(parsed.data.accessCode);
  const ip = clientIp(req);

  if (!hitRateLimit(`verify-ip:${ip}`, 12, WINDOW) || !hitRateLimit(`verify-email:${email}`, 6, WINDOW)) {
    return NextResponse.json(
      { ok: false, error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit atau hubungi admin via WhatsApp." },
      { status: 429 }
    );
  }
  if (!ACCESS_CODE_PATTERN.test(code)) {
    return NextResponse.json({ ok: false, error: "Format kode akses tidak dikenali. Contoh: KK-AI-7Q4M." }, { status: 400 });
  }

  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  if (isHubMode()) {
    try {
      const participant = await verifyWithHub(email, code);
      if (!participant) {
        return NextResponse.json(
          { ok: false, error: "Email atau kode akses tidak cocok, atau akses belum diaktifkan admin." },
          { status: 401 }
        );
      }
      const res = NextResponse.json({ ok: true, name: participant.fullName });
      res.cookies.set(HUB_COOKIE, createHubSessionCookie(participant.email, code, participant.fullName), {
        ...cookieOpts,
        maxAge: HUB_COOKIE_MAX_AGE,
      });
      res.cookies.set(ACADEMY_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
      return res;
    } catch (err) {
      console.error("[Academy Verify Hub Error]:", err);
      return NextResponse.json({ ok: false, error: "Server sedang sibuk. Coba lagi sebentar lagi." }, { status: 503 });
    }
  }

  try {
    const result = await verifyAccess(email, code);
    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Email atau kode akses tidak cocok, atau akses belum diaktifkan admin." },
        { status: 401 }
      );
    }
    const res = NextResponse.json({ ok: true, name: result.participant.name });
    res.cookies.set(ACADEMY_COOKIE, result.cookie, { ...cookieOpts, maxAge: ACADEMY_COOKIE_MAX_AGE });
    return res;
  } catch (err) {
    console.error("[Academy Verify Error]:", err);
    return NextResponse.json({ ok: false, error: "Server sedang sibuk. Coba lagi sebentar lagi." }, { status: 503 });
  }
}
