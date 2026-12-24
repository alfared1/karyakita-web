"use client";

import { usePathname } from "next/navigation";

/**
 * Saat Vercel me-render ulang Beranda (ISR), rute akarnya tercatat sebagai "/index",
 * sedangkan browser membaca "/". Disamakan di sini agar HTML server dan klien identik.
 */
export function normalizeSitePathname<T extends string | null>(pathname: T): T {
  if (pathname === null) return pathname;
  if (pathname === "/index" || pathname === "") return "/" as T;
  return (pathname.endsWith("/index") ? pathname.slice(0, -"/index".length) || "/" : pathname) as T;
}

export function useSitePathname(): ReturnType<typeof usePathname> {
  return normalizeSitePathname(usePathname());
}
