// Studio Konsep Web — kerangka visual (shell) per tipe website.
// Menentukan label modul di Langkah 3, halaman aktif, modul dashboard, dan label mode pratinjau.

import { ALL_SECTION_IDS, getArchetype, type ArchetypeId, type SectionId } from "./webConceptPresets";

// ── Modul aplikasi dashboard (tipe Web App) ─────────────────────────────────

export type AppModuleId = "ringkasan" | "data" | "laporan" | "tim" | "pengaturan" | "login";

export interface AppModule {
  id: AppModuleId;
  label: string;
  hint: string;
}

export const appModules: AppModule[] = [
  { id: "ringkasan", label: "Ringkasan (KPI, Grafik 6 Bulan & Tabel Data)", hint: "Layar utama: angka kunci, grafik, & tabel" },
  { id: "data", label: "Data Operasional", hint: "Tabel lengkap, status, & detail data" },
  { id: "laporan", label: "Laporan & Grafik", hint: "Tren periode, rincian kategori, ekspor" },
  { id: "tim", label: "Tim & Hak Akses", hint: "Akun staf & peran Owner / Admin / Staf" },
  { id: "pengaturan", label: "Pengaturan Sistem", hint: "Notifikasi, cadangan data, keamanan" },
  { id: "login", label: "Halaman Login Staf", hint: "Masuk aman untuk tim internal" },
];

export const ALL_APP_MODULES: AppModuleId[] = appModules.map((m) => m.id);

export type AppModuleState = { id: AppModuleId; enabled: boolean }[];

export function defaultAppModules(): AppModuleState {
  return ALL_APP_MODULES.map((id) => ({ id, enabled: true }));
}

/** Modul dashboard yang aktif, sesuai urutan pengguna. */
export function activeAppModules(modules: AppModuleState): AppModuleId[] {
  return modules.filter((m) => m.enabled).map((m) => m.id);
}

export function getAppModule(id: AppModuleId): AppModule {
  return appModules.find((m) => m.id === id)!;
}

// ── Label modul seksi per tipe ──────────────────────────────────────────────

/** Modul halaman yang tersedia per tipe website (semua bebas dinyalakan/dimatikan & diurutkan). */
export const SHELL_MODULE_IDS: Record<ArchetypeId, SectionId[]> = {
  landing: ALL_SECTION_IDS.filter((id) => id !== "form"),
  company: ALL_SECTION_IDS.filter((id) => id !== "floatwa"),
  portal: ALL_SECTION_IDS.filter((id) => id !== "floatwa"),
  webapp: [],
  enterprise: ALL_SECTION_IDS.filter((id) => id !== "form" && id !== "floatwa"),
};

/** Modul kerangka yang aktif bawaan, di luar seksi konten bawaan tipe. */
const SHELL_CORE_DEFAULTS: Record<ArchetypeId, SectionId[]> = {
  landing: ["header", "hero", "floatwa"],
  company: ["header", "hero", "form"],
  portal: ["header", "hero", "form"],
  webapp: ["header", "hero"],
  enterprise: ["header", "catalog"],
};

export function defaultSectionIds(archetypeId: ArchetypeId): SectionId[] {
  return [...SHELL_CORE_DEFAULTS[archetypeId], ...getArchetype(archetypeId).defaultSections];
}

/** Modul kerangka (bukan seksi konten biasa). */
export const STRUCTURAL_SECTION_IDS: SectionId[] = ["header", "hero", "form", "floatwa"];

type SectionLabels = Partial<Record<SectionId, string>>;

const SHELL_SECTION_LABELS: Record<Exclude<ArchetypeId, "webapp">, SectionLabels> = {
  landing: {
    header: "Header Minimalis + Tombol Pesan via WhatsApp",
    hero: "Hero Promosi + Badge Penawaran",
    floatwa: "Ajakan Penutup + Tombol WhatsApp Melayang",
    stats: "Strip Angka Kepercayaan",
    about: "Profil Singkat",
    catalog: "Produk / Layanan Unggulan",
    advantages: "Masalah Umum → Solusi Kami",
    steps: "Cara Pesan 3 Langkah",
    gallery: "Galeri Hasil Kerja",
    pricing: "3 Kartu Penawaran / Paket Utama",
    testimonials: "Testimoni Singkat",
    faq: "FAQ Accordion",
    location: "Lokasi & Kontak WhatsApp",
  },
  company: {
    header: "Header Korporat & Menu Halaman",
    hero: "Hero Korporat · Beranda",
    form: "Formulir Pesan · Kontak",
    stats: "Statistik Kepercayaan · Beranda",
    about: "Profil & Visi-Misi · Tentang Kami",
    catalog: "Katalog Lengkap + Detail Produk · Katalog",
    advantages: "Keunggulan & Nilai Kerja · Tentang Kami",
    steps: "Alur Kerja · Beranda",
    gallery: "Galeri Proyek · Galeri",
    pricing: "Paket & Kisaran Harga · Katalog",
    testimonials: "Testimoni Klien · Beranda",
    faq: "Pertanyaan Umum · Kontak",
    location: "Alamat, Jam & Peta · Kontak",
  },
  portal: {
    header: "Bar Pengumuman + Header Portal",
    hero: "Hero Portal · Beranda",
    form: "Formulir Pendaftaran / Donasi Online",
    stats: "Angka Capaian Lembaga · Beranda",
    about: "Profil & Visi-Misi · Profil",
    catalog: "Program Utama + Kuota / Target · Program",
    advantages: "Nilai & Keunggulan Lembaga · Profil",
    steps: "Alur Pendaftaran / Donasi · Pendaftaran",
    gallery: "Berita & Agenda Terbaru · Berita",
    pricing: "Biaya / Paket Program · Program",
    testimonials: "Kata Alumni / Jamaah · Beranda",
    faq: "Pertanyaan Umum · Pendaftaran",
    location: "Alamat & Kontak Sekretariat · Profil",
  },
  enterprise: {
    header: "Bar Utilitas B2B + Header Pencarian & Keranjang",
    hero: "Banner Promo Korporat",
    catalog: "Katalog B2B: Filter, SKU & Keranjang Penawaran (RFQ)",
    stats: "Angka Skala Bisnis",
    about: "Profil Perusahaan",
    advantages: "Standar Mutu & Sertifikasi",
    steps: "Alur Pengadaan (RFQ)",
    gallery: "Artikel & Panduan Industri (SEO)",
    pricing: "Skema Harga Grosir",
    testimonials: "Klien Korporat",
    faq: "FAQ Pengadaan",
    location: "Tim Sales Multi-Admin & Gudang",
  },
};

export function shellSectionLabel(archetypeId: ArchetypeId, id: SectionId, fallback: string): string {
  if (archetypeId === "webapp") return fallback;
  return SHELL_SECTION_LABELS[archetypeId][id] ?? fallback;
}

// ── Halaman multi-halaman ───────────────────────────────────────────────────

export type CompanyPageId = "beranda" | "tentang" | "katalog" | "galeri" | "kontak";
export type PortalPageId = "beranda" | "profil" | "program" | "berita" | "daftar";

export interface ShellPage<T extends string> {
  id: T;
  label: string;
  path: string;
}

/** Modul yang tampil di tiap halaman multi-halaman. */
export const COMPANY_PAGE_BLOCKS: Record<CompanyPageId, SectionId[]> = {
  beranda: ["hero", "stats", "catalog", "steps", "testimonials"],
  tentang: ["about", "advantages"],
  katalog: ["catalog", "pricing"],
  galeri: ["gallery"],
  kontak: ["location", "form", "faq"],
};

export const PORTAL_PAGE_BLOCKS: Record<PortalPageId, SectionId[]> = {
  beranda: ["hero", "stats", "catalog", "gallery", "testimonials"],
  profil: ["about", "advantages", "location"],
  program: ["catalog", "pricing"],
  berita: ["gallery"],
  daftar: ["form", "steps", "faq"],
};

export function companyPages(enabled: SectionId[]): ShellPage<CompanyPageId>[] {
  const has = (id: SectionId) => enabled.includes(id);
  return [
    { id: "beranda" as const, label: "Beranda", path: "/", on: COMPANY_PAGE_BLOCKS.beranda.some(has) },
    { id: "tentang" as const, label: "Tentang Kami", path: "/tentang-kami", on: COMPANY_PAGE_BLOCKS.tentang.some(has) },
    { id: "katalog" as const, label: "Katalog", path: "/katalog", on: COMPANY_PAGE_BLOCKS.katalog.some(has) },
    { id: "galeri" as const, label: "Galeri", path: "/galeri", on: COMPANY_PAGE_BLOCKS.galeri.some(has) },
    { id: "kontak" as const, label: "Kontak", path: "/kontak", on: COMPANY_PAGE_BLOCKS.kontak.some(has) },
  ]
    .filter((p) => p.on)
    .map(({ id, label, path }) => ({ id, label, path }));
}

/** Lembaga berbasis donasi memakai halaman Donasi; lainnya Pendaftaran. */
export const DONATION_PRESET_IDS = ["yayasan", "masjid"];

export function portalPages(enabled: SectionId[], presetId: string): ShellPage<PortalPageId>[] {
  const has = (id: SectionId) => enabled.includes(id);
  const donation = DONATION_PRESET_IDS.includes(presetId);
  return [
    { id: "beranda" as const, label: "Beranda", path: "/", on: PORTAL_PAGE_BLOCKS.beranda.some(has) },
    { id: "profil" as const, label: "Profil", path: "/profil", on: PORTAL_PAGE_BLOCKS.profil.some(has) },
    { id: "program" as const, label: "Program", path: "/program", on: PORTAL_PAGE_BLOCKS.program.some(has) },
    { id: "berita" as const, label: "Berita & Agenda", path: "/berita", on: PORTAL_PAGE_BLOCKS.berita.some(has) },
    {
      id: "daftar" as const,
      label: donation ? "Donasi" : "Pendaftaran",
      path: donation ? "/donasi" : "/pendaftaran",
      on: PORTAL_PAGE_BLOCKS.daftar.some(has),
    },
  ]
    .filter((p) => p.on)
    .map(({ id, label, path }) => ({ id, label, path }));
}

// ── Label mode pratinjau ────────────────────────────────────────────────────

export function shellModeLabel(
  archetypeId: ArchetypeId,
  enabled: SectionId[],
  presetId: string,
  adminView: boolean
): string {
  if (adminView) return "Panel Admin Pengelola Konten & Data";
  switch (archetypeId) {
    case "landing":
      return "Landing Page 1 Halaman · Fokus WhatsApp";
    case "company":
      return `Website Multi-Halaman (${companyPages(enabled).length} Halaman Aktif)`;
    case "portal":
      return `Portal Lembaga Multi-Halaman (${portalPages(enabled, presetId).length} Halaman Aktif)`;
    case "webapp":
      return "Aplikasi Dashboard Operasional";
    case "enterprise":
      return "Katalog Besar B2B + Keranjang Penawaran Grosir";
  }
}
