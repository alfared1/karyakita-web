import { NextResponse } from "next/server";
import { ACADEMY_COOKIE } from "@/server/academyAccess";
import { HUB_COOKIE } from "@/server/academyHub";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ACADEMY_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(HUB_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
