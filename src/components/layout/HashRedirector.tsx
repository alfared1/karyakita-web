"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const HASH_ROUTE_MAP: Record<string, string> = {
  "#layanan": "/layanan",
  "#harga": "/harga",
  "#portofolio": "/portofolio",
  "#cara-kerja": "/cara-kerja",
  "#forum": "/forum",
  "#faq": "/faq",
  "#tentang": "/tentang",
  "#tim": "/tentang",
  "#kontak": "/kontak",
  "#academy": "/daftar/ai-academy",
};

export function HashRedirector() {
  const router = useRouter();

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash?.toLowerCase();
      if (hash && HASH_ROUTE_MAP[hash]) {
        router.replace(HASH_ROUTE_MAP[hash]);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
  }, [router]);

  return null;
}
