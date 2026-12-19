import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createForumReply } from "@/lib/forum/store";
import { checkRateLimit } from "@/lib/payment/order-utils";

const replySchema = z.object({
  author: z
    .string()
    .trim()
    .min(2, "Nama pengirim balasan minimal 2 karakter")
    .max(60, "Nama maksimal 60 karakter"),
  text: z
    .string()
    .trim()
    .min(3, "Isi balasan minimal 3 karakter")
    .max(1500, "Isi balasan maksimal 1500 karakter"),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: threadId } = await params;

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (!checkRateLimit(`forum-reply-${ip}`, 30)) {
      return NextResponse.json(
        { error: "Terlalu banyak balasan dalam waktu singkat. Coba sebentar lagi." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = replySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { reply, source } = await createForumReply({
      threadId,
      author: parsed.data.author,
      text: parsed.data.text,
    });

    return NextResponse.json(
      {
        success: true,
        reply,
        source,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "THREAD_NOT_FOUND") {
      return NextResponse.json(
        { error: "Topik diskusi tidak ditemukan." },
        { status: 404 }
      );
    }
    console.error("[API Forum Reply Error]:", err);
    return NextResponse.json(
      { error: "Gagal mengirim balasan diskusi." },
      { status: 500 }
    );
  }
}
