/**
 * Penghubung server-to-server ke KaryaKita Hub (AI Academy CMS) — HANYA untuk server.
 *
 * Aktif bila ACADEMY_API_KEY diatur. Hub menjadi sumber tunggal peserta, kode akses,
 * Prompt Pack, dan video. Tanpa ACADEMY_API_KEY website memakai penyimpanan lama (academyAccess).
 */
import { createHmac, timingSafeEqual } from "crypto";
import type { CatalogPrompt, CatalogVideo } from "@/components/academy/academyTypes";
import { parseMinutes } from "@/components/academy/academyTypes";

export const HUB_COOKIE = "kk_academy_hub";
export const HUB_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 tahun
const DEFAULT_HUB_URL = "https://karyakita-hub.vercel.app";
const TIMEOUT_MS = 8000;

export function isHubMode(): boolean {
  return Boolean(process.env.ACADEMY_API_KEY?.trim());
}

function apiKey(): string {
  const key = process.env.ACADEMY_API_KEY?.trim();
  if (!key) throw new Error("ACADEMY_API_KEY belum diatur.");
  return key;
}

function hubUrl(path: string): string {
  const base = (process.env.ACADEMY_HUB_URL?.trim() || DEFAULT_HUB_URL).replace(/\/+$/, "");
  return `${base}${path}`;
}

export class HubError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

async function hubFetch(path: string, init: { method?: "GET" | "POST"; body?: unknown } = {}): Promise<{ status: number; json: unknown }> {
  let res: Response;
  try {
    res = await fetch(hubUrl(path), {
      method: init.method ?? "GET",
      headers: { "x-academy-api-key": apiKey(), "Content-Type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new HubError(`Hub tidak dapat dihubungi: ${(err as Error).message}`);
  }
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

/* ───────────── Materi ───────────── */

interface HubPrompt {
  id: string;
  title: string;
  category: string;
  summary: string;
  accessLevel: "FREE" | "LOCKED";
  locked: boolean;
  promptText: string | null;
}

interface HubVideo {
  id: string;
  title: string;
  description: string;
  durationLabel: string;
  accessLevel: "FREE" | "LOCKED";
  locked: boolean;
  videoUrl: string | null;
  pdfModuleUrl: string | null;
}

export interface HubCatalog {
  intro: CatalogVideo | null;
  prompts: CatalogPrompt[];
  videos: CatalogVideo[];
}

export async function fetchHubCatalog(full: boolean): Promise<HubCatalog> {
  const { status, json } = await hubFetch(`/api/public/academy/materials${full ? "?access=full" : ""}`);
  const data = json as { prompts?: HubPrompt[]; videos?: HubVideo[] } | null;
  if (status !== 200 || !data || !Array.isArray(data.prompts) || !Array.isArray(data.videos)) {
    throw new HubError(`Materi Hub gagal dimuat (HTTP ${status}).`, status);
  }

  const prompts: CatalogPrompt[] = data.prompts.map((p) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    summary: p.summary,
    free: p.accessLevel === "FREE",
    locked: p.locked,
    body: p.locked ? null : p.promptText,
  }));

  const all: CatalogVideo[] = data.videos.map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description,
    durationLabel: v.durationLabel,
    minutes: parseMinutes(v.durationLabel),
    free: v.accessLevel === "FREE",
    locked: v.locked,
    url: v.locked ? null : v.videoUrl || null,
    pdfUrl: v.locked ? null : v.pdfModuleUrl || null,
  }));
  // Video gratis pertama tampil sebagai "Cuplikan & Silabus"; sisanya menjadi daftar modul.
  const introIndex = all.findIndex((v) => v.free);
  const intro = introIndex >= 0 ? all[introIndex] : null;
  const videos = all.filter((_, i) => i !== introIndex);
  return { intro, prompts, videos };
}

/* ───────────── Verifikasi & pendaftaran ───────────── */

export interface HubParticipant {
  id: string;
  fullName: string;
  email: string;
  programName: string;
}

/** null = email/kode tidak cocok atau belum aktif. Melempar HubError bila Hub bermasalah. */
export async function verifyWithHub(email: string, accessCode: string): Promise<HubParticipant | null> {
  const { status, json } = await hubFetch("/api/public/academy/verify", { method: "POST", body: { email, accessCode } });
  const data = json as { valid?: boolean; participant?: HubParticipant } | null;
  if (status === 200 && data?.valid && data.participant) return data.participant;
  if (status === 401 && data?.valid === false) return null;
  throw new HubError(`Verifikasi Hub gagal (HTTP ${status}).`, status);
}

export async function registerWithHub(input: {
  fullName: string;
  email: string;
  whatsapp: string;
  programName?: string;
}): Promise<string> {
  const { status, json } = await hubFetch("/api/public/academy/register", { method: "POST", body: input });
  const data = json as { ok?: boolean; status?: string } | null;
  if ((status === 200 || status === 201) && data?.ok) return data.status ?? "created";
  throw new HubError(`Pendaftaran ke Hub gagal (HTTP ${status}).`, status);
}

/* ───────────── Cookie sesi peserta (ditandatangani HMAC) ───────────── */

interface HubSession {
  e: string; // email
  c: string; // kode akses
  n: string; // nama
  t: number; // waktu dibuat (ms)
}

function sign(payload: string): string {
  return createHmac("sha256", `kk-academy-session:${apiKey()}`).update(payload).digest("base64url");
}

export function createHubSessionCookie(email: string, accessCode: string, name: string): string {
  const payload = Buffer.from(JSON.stringify({ e: email, c: accessCode, n: name, t: Date.now() } satisfies HubSession)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readHubSessionCookie(value: string | undefined): HubSession | null {
  if (!value || !isHubMode()) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as HubSession;
    if (typeof data.e !== "string" || typeof data.c !== "string") return null;
    if (Date.now() - data.t > HUB_COOKIE_MAX_AGE * 1000) return null;
    return data;
  } catch {
    return null;
  }
}
