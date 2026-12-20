/**
 * Penyimpanan peserta & kode akses KaryaKita AI Academy — HANYA untuk server.
 *
 * Data disimpan sebagai satu baris JSON di tabel `studio_state` yang sudah ada
 * (kunci "academy_access"), jadi tidak perlu migrasi skema database.
 * Set ACADEMY_STORE=memory untuk uji lokal tanpa menyentuh database.
 */
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

const STORE_KEY = "academy_access";
const MAX_PARTICIPANTS = 3000;
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const ACADEMY_COOKIE = "kk_academy_session";
export const ACADEMY_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 tahun

export type ParticipantStatus = "pending" | "active" | "inactive";

export interface AcademyParticipant {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  status: ParticipantStatus;
  code: string | null;
  /** Rahasia sesi acak; diganti saat dinonaktifkan/kode dibuat ulang agar sesi lama gugur. */
  sessionKey: string | null;
  source: "form" | "admin";
  createdAt: string;
  activatedAt: string | null;
}

export interface AcademyMaterials {
  introVideoUrl: string;
  videoUrls: string[];
  modulePdfUrl: string;
}

interface AcademyState {
  participants: AcademyParticipant[];
  materials: AcademyMaterials;
}

const EMPTY_MATERIALS: AcademyMaterials = {
  introVideoUrl: "",
  videoUrls: ["", "", "", ""],
  modulePdfUrl: "",
};

const isMemoryStore = () => process.env.ACADEMY_STORE === "memory";

declare global {
  var academyMemoryState: AcademyState | undefined;
}

function normalizeState(raw: unknown): AcademyState {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Partial<AcademyState>;
  const m = (obj.materials ?? {}) as Partial<AcademyMaterials>;
  const urls = Array.isArray(m.videoUrls) ? m.videoUrls.map((u) => (typeof u === "string" ? u : "")) : [];
  return {
    participants: Array.isArray(obj.participants) ? obj.participants : [],
    materials: {
      introVideoUrl: typeof m.introVideoUrl === "string" ? m.introVideoUrl : "",
      videoUrls: [0, 1, 2, 3].map((i) => urls[i] ?? ""),
      modulePdfUrl: typeof m.modulePdfUrl === "string" ? m.modulePdfUrl : "",
    },
  };
}

async function loadState(): Promise<AcademyState> {
  if (isMemoryStore()) {
    globalThis.academyMemoryState ??= { participants: [], materials: { ...EMPTY_MATERIALS } };
    return structuredClone(globalThis.academyMemoryState);
  }
  const row = await db.studioState.findUnique({ where: { key: STORE_KEY } });
  return normalizeState(row?.state);
}

async function saveState(state: AcademyState): Promise<void> {
  if (isMemoryStore()) {
    globalThis.academyMemoryState = structuredClone(state);
    return;
  }
  await db.studioState.upsert({
    where: { key: STORE_KEY },
    create: { key: STORE_KEY, state: state as never },
    update: { state: state as never, updatedAt: new Date() },
  });
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function newId(): string {
  return `p_${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
}

function newSessionKey(): string {
  return randomBytes(24).toString("base64url");
}

function newCode(taken: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    let tail = "";
    for (let i = 0; i < 4; i++) tail += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    const code = `KK-AI-${tail}`;
    if (!taken.has(code)) return code;
  }
  throw new Error("Gagal membuat kode akses unik");
}

function takenCodes(state: AcademyState): Set<string> {
  return new Set(state.participants.map((p) => p.code).filter((c): c is string => Boolean(c)));
}

function activateInPlace(state: AcademyState, p: AcademyParticipant) {
  if (!p.code) p.code = newCode(takenCodes(state));
  p.status = "active";
  p.sessionKey = newSessionKey();
  p.activatedAt = new Date().toISOString();
}

export interface ParticipantInput {
  name: string;
  email: string;
  whatsapp: string;
}

/** Pendaftaran dari formulir publik: dicatat sebagai "menunggu verifikasi". */
export async function registerPending(input: ParticipantInput): Promise<"created" | "updated" | "already-active"> {
  const state = await loadState();
  const email = normalizeEmail(input.email);
  const existing = state.participants.find((p) => p.email === email);
  if (existing) {
    // Peserta aktif/nonaktif tidak diubah dari formulir publik.
    if (existing.status !== "pending") return "already-active";
    existing.name = input.name.trim();
    existing.whatsapp = input.whatsapp.trim();
    await saveState(state);
    return "updated";
  }
  if (state.participants.length >= MAX_PARTICIPANTS) throw new Error("Kapasitas data peserta penuh");
  state.participants.unshift({
    id: newId(),
    name: input.name.trim(),
    email,
    whatsapp: input.whatsapp.trim(),
    status: "pending",
    code: null,
    sessionKey: null,
    source: "form",
    createdAt: new Date().toISOString(),
    activatedAt: null,
  });
  await saveState(state);
  return "created";
}

/** Admin menambah peserta yang sudah bayar: langsung aktif dengan kode akses. */
export async function adminCreateParticipant(input: ParticipantInput): Promise<AcademyParticipant> {
  const state = await loadState();
  const email = normalizeEmail(input.email);
  let p = state.participants.find((x) => x.email === email);
  if (p) {
    p.name = input.name.trim();
    p.whatsapp = input.whatsapp.trim();
    if (p.status !== "active") activateInPlace(state, p);
  } else {
    if (state.participants.length >= MAX_PARTICIPANTS) throw new Error("Kapasitas data peserta penuh");
    p = {
      id: newId(),
      name: input.name.trim(),
      email,
      whatsapp: input.whatsapp.trim(),
      status: "pending",
      code: null,
      sessionKey: null,
      source: "admin",
      createdAt: new Date().toISOString(),
      activatedAt: null,
    };
    activateInPlace(state, p);
    state.participants.unshift(p);
  }
  await saveState(state);
  return p;
}

export type AdminAction = "activate" | "deactivate" | "regenerate" | "remove";

export async function adminUpdateParticipant(id: string, action: AdminAction): Promise<AcademyParticipant | null> {
  const state = await loadState();
  const idx = state.participants.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const p = state.participants[idx];
  switch (action) {
    case "activate":
      activateInPlace(state, p);
      break;
    case "deactivate":
      p.status = "inactive";
      p.sessionKey = null;
      break;
    case "regenerate":
      p.code = newCode(takenCodes(state));
      if (p.status === "active") p.sessionKey = newSessionKey();
      break;
    case "remove":
      state.participants.splice(idx, 1);
      break;
  }
  await saveState(state);
  return p;
}

export async function listParticipants(): Promise<AcademyParticipant[]> {
  return (await loadState()).participants;
}

export async function getMaterials(): Promise<AcademyMaterials> {
  return (await loadState()).materials;
}

export async function saveMaterials(next: AcademyMaterials): Promise<AcademyMaterials> {
  const state = await loadState();
  state.materials = normalizeState({ materials: next }).materials;
  await saveState(state);
  return state.materials;
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Cocokkan email + kode; kembalikan nilai cookie sesi jika valid. */
export async function verifyAccess(email: string, code: string): Promise<{ participant: AcademyParticipant; cookie: string } | null> {
  const state = await loadState();
  const target = normalizeEmail(email);
  const p = state.participants.find((x) => x.email === target);
  if (!p || p.status !== "active" || !p.code || !safeEqual(p.code, code)) return null;
  if (!p.sessionKey) {
    p.sessionKey = newSessionKey();
    await saveState(state);
  }
  return { participant: p, cookie: `${p.id}.${p.sessionKey}` };
}

export async function participantFromCookie(value: string | undefined): Promise<AcademyParticipant | null> {
  if (!value) return null;
  const dot = value.indexOf(".");
  if (dot <= 0) return null;
  const id = value.slice(0, dot);
  const key = value.slice(dot + 1);
  const state = await loadState();
  const p = state.participants.find((x) => x.id === id);
  if (!p || p.status !== "active" || !p.sessionKey || !safeEqual(p.sessionKey, key)) return null;
  return p;
}

/** Bandingkan PIN admin secara aman; null = PIN belum dikonfigurasi. */
export function checkAdminPin(provided: string | null | undefined): boolean | null {
  const expected = process.env.ACADEMY_ADMIN_PIN?.trim();
  if (!expected) return null;
  if (!provided) return false;
  return safeEqual(provided.trim(), expected);
}
