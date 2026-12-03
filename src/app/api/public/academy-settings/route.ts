import { NextResponse } from "next/server";
import { getAcademySettings } from "@/lib/academy/settings";

export async function GET() {
  const settings = await getAcademySettings();
  return NextResponse.json(settings, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
