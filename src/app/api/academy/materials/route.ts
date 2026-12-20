import { NextRequest, NextResponse } from "next/server";
import { ACADEMY_COOKIE, getMaterials, participantFromCookie } from "@/server/academyAccess";
import { LOCKED_PROMPT_BODIES } from "@/server/academyContent";
import { HUB_COOKIE, fetchHubCatalog, isHubMode, readHubSessionCookie, verifyWithHub } from "@/server/academyHub";
import { staticCatalog } from "@/components/academy/academyTypes";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(req: NextRequest) {
  // Dibaca di luar try agar sinyal render dinamis Next.js tidak tertangkap.
  const localCookie = req.cookies.get(ACADEMY_COOKIE)?.value;
  const hubCookie = req.cookies.get(HUB_COOKIE)?.value;

  if (isHubMode()) return hubMaterials(hubCookie);

  try {
    const [participant, materials] = await Promise.all([participantFromCookie(localCookie), getMaterials()]);
    const base = staticCatalog();
    const intro = base.intro ? { ...base.intro, url: materials.introVideoUrl || null } : null;

    if (!participant) {
      // Tamu: hanya metadata (judul + gembok) — isi terkunci tidak dikirim.
      return NextResponse.json({ active: false, intro, prompts: base.prompts, videos: base.videos }, { headers });
    }

    return NextResponse.json(
      {
        active: true,
        participant: { name: participant.name, email: participant.email },
        intro,
        modulePdfUrl: materials.modulePdfUrl || null,
        prompts: base.prompts.map((p) => (p.free ? p : { ...p, locked: false, body: LOCKED_PROMPT_BODIES[p.id] ?? "" })),
        videos: base.videos.map((v, i) => ({ ...v, locked: false, url: materials.videoUrls[i] || null })),
      },
      { headers }
    );
  } catch (err) {
    console.error("[Academy Materials Error]:", err);
    return NextResponse.json({ active: false, error: "unavailable" }, { status: 503, headers });
  }
}

/** Mode Hub: sesi diverifikasi ulang ke Hub setiap kali, jadi akses yang dicabut langsung berlaku. */
async function hubMaterials(cookieValue: string | undefined) {
  const session = readHubSessionCookie(cookieValue);
  try {
    if (session) {
      const [participant, full] = await Promise.all([verifyWithHub(session.e, session.c), fetchHubCatalog(true)]);
      if (participant) {
        return NextResponse.json(
          { active: true, participant: { name: participant.fullName, email: participant.email }, ...full },
          { headers }
        );
      }
    }
    const guest = await fetchHubCatalog(false);
    const res = NextResponse.json({ active: false, ...guest }, { headers });
    // Kode dicabut / dibuat ulang → hapus sesi lama.
    if (cookieValue) res.cookies.set(HUB_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  } catch (err) {
    console.error("[Academy Materials Hub Error]:", err);
    return NextResponse.json({ active: false, error: "unavailable" }, { status: 503, headers });
  }
}
