import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createForumThread, listForumThreads } from "@/lib/forum/store";
import { checkRateLimit } from "@/lib/payment/order-utils";

const createThreadSchema = z.object({
  category: z.enum(["Tanya KaryaKita", "Web & AI", "Bisnis & UMKM"]),
  title: z
    .string()
    .trim()
    .min(5, "Judul topik minimal 5 karakter")
    .max(140, "Judul topik maksimal 140 karakter"),
  body: z
    .string()
    .trim()
    .min(10, "Isi diskusi minimal 10 karakter")
    .max(2000, "Isi diskusi maksimal 2000 karakter"),
  author: z
    .string()
    .trim()
    .min(2, "Nama penulis minimal 2 karakter")
    .max(60, "Nama penulis maksimal 60 karakter"),
});

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category")?.trim() || "Semua";
  const query = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";

  const { threads, source } = await listForumThreads();

  const filtered = threads.filter((t) => {
    const matchCategory = category === "Semua" || t.category === category;
    const matchSearch =
      !query ||
      t.title.toLowerCase().includes(query) ||
      t.body.toLowerCase().includes(query) ||
      t.author.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  return NextResponse.json(
    {
      success: true,
      threads: filtered,
      source,
    },
    {
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (!checkRateLimit(`forum-post-${ip}`, 20)) {
      return NextResponse.json(
        { error: "Terlalu banyak kiriman dalam waktu singkat. Coba sebentar lagi." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = createThreadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { thread, source } = await createForumThread(parsed.data);

    return NextResponse.json(
      {
        success: true,
        thread,
        source,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API Forum POST Error]:", err);
    return NextResponse.json(
      { error: "Gagal menerbitkan topik diskusi." },
      { status: 500 }
    );
  }
}
