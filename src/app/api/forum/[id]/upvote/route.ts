import { NextRequest, NextResponse } from "next/server";
import { toggleForumUpvote } from "@/lib/forum/store";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: threadId } = await params;
    let delta: 1 | -1 = 1;
    try {
      const body = await req.json();
      if (body && body.delta === -1) delta = -1;
    } catch {
      delta = 1;
    }

    const { upvotes, source } = await toggleForumUpvote(threadId, delta);

    return NextResponse.json({
      success: true,
      upvotes,
      source,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "THREAD_NOT_FOUND") {
      return NextResponse.json(
        { error: "Topik diskusi tidak ditemukan." },
        { status: 404 }
      );
    }
    console.error("[API Forum Upvote Error]:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui dukungan topik." },
      { status: 500 }
    );
  }
}
