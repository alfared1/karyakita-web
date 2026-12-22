import { createHash, timingSafeEqual } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ARTICLES_TAG } from "@/lib/articles";

/**
 * POST /api/revalidate-articles — dipanggil KaryaKita Hub saat artikel tayang dibuat/diubah/dihapus.
 * Rahasia lewat header `x-revalidate-secret` (atau body `{ secret }`) harus sama dengan REVALIDATE_SECRET.
 */
const NO_STORE = { "Cache-Control": "no-store" };

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export async function POST(req: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET?.trim();
  if (!expected) {
    return NextResponse.json({ error: "REVALIDATE_SECRET belum diatur." }, { status: 503, headers: NO_STORE });
  }

  const body = (await req.json().catch(() => null)) as { secret?: unknown; slugs?: unknown; slug?: unknown } | null;
  const provided = req.headers.get("x-revalidate-secret")?.trim() || (typeof body?.secret === "string" ? body.secret.trim() : "");
  if (!provided || !safeEqual(provided, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const rawSlugs = [
    ...(Array.isArray(body?.slugs) ? body.slugs : []),
    ...(typeof body?.slug === "string" ? [body.slug] : []),
  ];
  const slugs = rawSlugs
    .filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{1,100}$/.test(s))
    .slice(0, 10);

  // expire: 0 → kunjungan berikutnya langsung mengambil data baru dari Hub (tanpa konten basi).
  revalidateTag(ARTICLES_TAG, { expire: 0 });
  revalidatePath("/artikel");
  for (const slug of slugs) revalidatePath(`/artikel/${slug}`);

  return NextResponse.json({ revalidated: true, slugs }, { headers: NO_STORE });
}
