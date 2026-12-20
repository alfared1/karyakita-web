import { NextRequest, NextResponse } from "next/server";
import { ACADEMY_COOKIE, getMaterials, participantFromCookie } from "@/server/academyAccess";
import { LOCKED_PROMPT_BODIES } from "@/server/academyContent";
import { LOCKED_PROMPTS, VIDEO_MODULES } from "@/data/academy";

export async function GET(req: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  // Dibaca di luar try agar sinyal render dinamis Next.js tidak tertangkap.
  const sessionCookie = req.cookies.get(ACADEMY_COOKIE)?.value;
  try {
    const [participant, materials] = await Promise.all([
      participantFromCookie(sessionCookie),
      getMaterials(),
    ]);
    const introVideoUrl = materials.introVideoUrl || null;

    if (!participant) {
      // Tamu: hanya metadata (judul + gembok) — isi terkunci tidak dikirim.
      return NextResponse.json(
        {
          active: false,
          introVideoUrl,
          prompts: LOCKED_PROMPTS.map((p) => ({ id: p.id, locked: true })),
          videos: VIDEO_MODULES.map((v) => ({ id: v.id, locked: true })),
        },
        { headers }
      );
    }

    const modulePdfUrl = materials.modulePdfUrl || null;

    return NextResponse.json(
      {
        active: true,
        participant: { name: participant.name, email: participant.email },
        introVideoUrl,
        modulePdfUrl,
        prompts: LOCKED_PROMPTS.map((p) => ({ id: p.id, locked: false, body: LOCKED_PROMPT_BODIES[p.id] ?? "" })),
        videos: VIDEO_MODULES.map((v, i) => ({ id: v.id, locked: false, url: materials.videoUrls[i] || null })),
      },
      { headers }
    );
  } catch (err) {
    console.error("[Academy Materials Error]:", err);
    return NextResponse.json({ active: false, error: "unavailable" }, { status: 503, headers });
  }
}
