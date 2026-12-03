import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getAcademySettings,
  saveAcademySettings,
} from "@/lib/academy/settings";

const updateSchema = z.object({
  waGroupLink: z.string().url("Link Grup WhatsApp harus berupa URL yang valid"),
  zoomLink: z.string().url("Link Google Meet/Zoom harus berupa URL yang valid"),
  promptPackUrl: z.string().url("Link Prompt Pack harus berupa URL yang valid"),
  scheduleLabel: z.string().min(3, "Label jadwal minimal 3 karakter").optional(),
  batchBadge: z.string().min(3).optional(),
  workshopTitle: z.string().min(3).optional(),
  workshopDate: z.string().min(3).optional(),
  workshopTime: z.string().min(3).optional(),
  workshopPlatform: z.string().min(3).optional(),
  pin: z.string().optional(),
});

function verifyPin(req: NextRequest, bodyPin?: string): boolean {
  const providedPin = req.headers.get("x-cfo-pin") || bodyPin;
  const expectedPin = process.env.ADMIN_CFO_SECRET_PIN || "192837";
  return Boolean(providedPin && providedPin === expectedPin);
}

export async function GET(req: NextRequest) {
  if (!verifyPin(req)) {
    return NextResponse.json(
      { error: "Otorisasi PIN CFO diperlukan." },
      { status: 401 }
    );
  }
  const settings = await getAcademySettings();
  return NextResponse.json({ success: true, settings });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    if (!verifyPin(req, parsed.data.pin)) {
      return NextResponse.json(
        { error: "PIN Otorisasi CFO tidak valid." },
        { status: 403 }
      );
    }

    const saved = await saveAcademySettings({
      waGroupLink: parsed.data.waGroupLink,
      zoomLink: parsed.data.zoomLink,
      promptPackUrl: parsed.data.promptPackUrl,
      scheduleLabel: parsed.data.scheduleLabel,
      batchBadge: parsed.data.batchBadge,
      workshopTitle: parsed.data.workshopTitle,
      workshopDate: parsed.data.workshopDate,
      workshopTime: parsed.data.workshopTime,
      workshopPlatform: parsed.data.workshopPlatform,
    });

    return NextResponse.json({
      success: true,
      settings: saved,
      message:
        "Tautan Grup WhatsApp & materi AI Academy berhasil diperbarui secara real-time!",
    });
  } catch (err: unknown) {
    console.error("[Admin Academy Settings Error]:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan tautan AI Academy." },
      { status: 500 }
    );
  }
}
