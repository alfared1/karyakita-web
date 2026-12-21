"use client";

/**
 * Status panduan Studio Konsep (Welcome Sheet & tur 3 langkah).
 * Store kecil di level modul agar tombol "Panduan" di mana pun bisa membukanya.
 */

export const ONBOARDING_KEY = "karyakita_studio_konsep_onboarding_v1";
export const ONBOARDING_VERSION = 1;

export interface OnboardingRecord {
  completed: boolean;
  skipped: boolean;
  version: 1;
  updatedAt: string;
}

export type OnboardingMode = { view: "closed" } | { view: "welcome" } | { view: "tour"; step: number };

const CLOSED: OnboardingMode = { view: "closed" };
let mode: OnboardingMode = CLOSED;
const listeners = new Set<() => void>();
const beforeTour = new Set<() => void>();

function emit(next: OnboardingMode) {
  mode = next;
  listeners.forEach((l) => l());
}

export const onboarding = {
  get: () => mode,
  getServer: () => CLOSED,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  openWelcome: () => emit({ view: "welcome" }),
  startTour() {
    // Beri kesempatan editor menutup laci/pilihan agar target tur terlihat.
    beforeTour.forEach((cb) => cb());
    emit({ view: "tour", step: 0 });
  },
  goTo: (step: number) => emit({ view: "tour", step }),
  close: () => emit(CLOSED),
};

/** Daftarkan aksi yang dijalankan tepat sebelum tur dimulai. */
export function onBeforeTour(cb: () => void) {
  beforeTour.add(cb);
  return () => {
    beforeTour.delete(cb);
  };
}

/** Baca catatan panduan (hanya dipanggil di klien setelah mount). */
export function readOnboardingRecord(): OnboardingRecord | null {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<OnboardingRecord>;
    if (data?.version !== ONBOARDING_VERSION) return null;
    return {
      completed: Boolean(data.completed),
      skipped: Boolean(data.skipped),
      version: 1,
      updatedAt: String(data.updatedAt ?? ""),
    };
  } catch {
    return null;
  }
}

/** Simpan status; "selesai" tidak pernah turun kembali menjadi "dilewati". */
export function writeOnboardingRecord(patch: { completed?: boolean; skipped?: boolean }) {
  try {
    const prev = readOnboardingRecord();
    const completed = Boolean(patch.completed || prev?.completed);
    const record: OnboardingRecord = {
      completed,
      skipped: completed ? false : Boolean(patch.skipped ?? prev?.skipped),
      version: 1,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify(record));
  } catch {
    // localStorage tidak tersedia (mode privat) — panduan tetap berjalan tanpa disimpan.
  }
}
