import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  adminCreateParticipant,
  adminUpdateParticipant,
  checkAdminPin,
  getMaterials,
  listParticipants,
  saveMaterials,
  type AcademyParticipant,
} from "@/server/academyAccess";
import { clientIp, hitRateLimit } from "@/server/rateLimit";
import { isHubMode } from "@/server/academyHub";

const headers = { "Cache-Control": "private, no-store" };

function publicView(p: AcademyParticipant) {
  // sessionKey tidak pernah dikirim ke peramban, termasuk ke admin.
  return {
    id: p.id,
    name: p.name,
    email: p.email,
    whatsapp: p.whatsapp,
    status: p.status,
    code: p.code,
    source: p.source,
    createdAt: p.createdAt,
    activatedAt: p.activatedAt,
  };
}

function authorize(req: NextRequest): NextResponse | null {
  if (isHubMode()) {
    return NextResponse.json(
      { error: "Panel admin website sudah dipindah: kelola peserta & materi di KaryaKita Hub (menu AI Academy CMS)." },
      { status: 410, headers }
    );
  }
  const ip = clientIp(req);
  const ok = checkAdminPin(req.headers.get("x-academy-pin"));
  if (ok === null) {
    return NextResponse.json(
      { error: "Panel admin belum aktif: atur ACADEMY_ADMIN_PIN di environment variable server." },
      { status: 503, headers }
    );
  }
  if (!ok) {
    if (!hitRateLimit(`academy-admin-fail:${ip}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json({ error: "Terlalu banyak PIN salah. Coba lagi 15 menit lagi." }, { status: 429, headers });
    }
    return NextResponse.json({ error: "PIN admin salah." }, { status: 401, headers });
  }
  return null;
}

const urlField = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+/.test(v), "Tautan harus diawali https://");

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(160),
    whatsapp: z.string().trim().regex(/^[+0-9\s-]{8,20}$/, "Nomor WhatsApp tidak valid"),
  }),
  z.object({
    action: z.enum(["activate", "deactivate", "regenerate", "remove"]),
    id: z.string().min(3).max(64),
  }),
  z.object({
    action: z.literal("materials"),
    introVideoUrl: urlField,
    videoUrls: z.array(urlField).length(4),
    modulePdfUrl: urlField,
  }),
]);

export async function GET(req: NextRequest) {
  const denied = authorize(req);
  if (denied) return denied;
  try {
    const [participants, materials] = await Promise.all([listParticipants(), getMaterials()]);
    return NextResponse.json({ participants: participants.map(publicView), materials }, { headers });
  } catch (err) {
    console.error("[Academy Admin GET Error]:", err);
    return NextResponse.json({ error: "Gagal membaca data peserta." }, { status: 500, headers });
  }
}

export async function POST(req: NextRequest) {
  const denied = authorize(req);
  if (denied) return denied;
  const parsed = actionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Data tidak valid.";
    return NextResponse.json({ error: msg }, { status: 400, headers });
  }
  const body = parsed.data;
  try {
    if (body.action === "create") {
      const p = await adminCreateParticipant(body);
      return NextResponse.json({ participant: publicView(p) }, { headers });
    }
    if (body.action === "materials") {
      const materials = await saveMaterials(body);
      return NextResponse.json({ materials }, { headers });
    }
    const p = await adminUpdateParticipant(body.id, body.action);
    if (!p) return NextResponse.json({ error: "Peserta tidak ditemukan." }, { status: 404, headers });
    return NextResponse.json({ participant: publicView(p) }, { headers });
  } catch (err) {
    console.error("[Academy Admin POST Error]:", err);
    return NextResponse.json({ error: "Gagal menyimpan perubahan." }, { status: 500, headers });
  }
}
