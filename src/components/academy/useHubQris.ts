"use client";

import { useEffect, useState } from "react";

/**
 * QRIS resmi dikelola CEO/CFO di KaryaKita Hub (Pengaturan Pembayaran) dan dibaca dari
 * endpoint publik Hub. Selalu tanpa cache agar QRIS yang baru diganti langsung terpakai.
 */
const HUB_URL = (process.env.NEXT_PUBLIC_KARYAKITA_HUB_URL?.trim() || "https://karyakita-hub.vercel.app").replace(/\/+$/, "");
const TIMEOUT_MS = 6000;

export interface HubQris {
  imageUrl: string;
  merchantName: string;
  nmid: string | null;
  updatedAt: string;
}

export type HubQrisState =
  | { status: "loading" }
  | { status: "ready"; qris: HubQris }
  /** Belum ada QRIS aktif, Hub tidak terjangkau, atau gambar gagal dimuat → pakai Transfer BSI. */
  | { status: "unavailable" };

function isHubQris(v: unknown): v is HubQris & { available: true } {
  if (!v || typeof v !== "object") return false;
  const q = v as Record<string, unknown>;
  return q.available === true && typeof q.imageUrl === "string" && /^(https:\/\/|http:\/\/localhost[:/])/.test(q.imageUrl) && typeof q.merchantName === "string";
}

export function useHubQris(enabled: boolean): [HubQrisState, () => void] {
  const [state, setState] = useState<HubQrisState>({ status: "loading" });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    // Saat modal dibuka ulang, hasil sebelumnya tetap tampil sambil data terbaru diambil.
    fetch(`${HUB_URL}/api/public/qris`, { cache: "no-store", signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { qris?: unknown } | null) => {
        if (cancelled) return;
        const q = body?.qris;
        setState(
          isHubQris(q)
            ? { status: "ready", qris: { imageUrl: q.imageUrl, merchantName: q.merchantName, nmid: q.nmid ?? null, updatedAt: q.updatedAt } }
            : { status: "unavailable" },
        );
      })
      .catch(() => {
        if (!cancelled) setState({ status: "unavailable" });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [enabled]);

  return [state, () => setState({ status: "unavailable" })];
}
