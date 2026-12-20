// Studio Konsep Web — kerangka visual (shell) per tipe website.
// Menentukan label modul di Langkah 3, halaman aktif, modul dashboard, dan label mode pratinjau.

import type { ArchetypeId, SectionId } from "./webConceptPresets";

// ── Modul aplikasi dashboard (tipe Web App) ─────────────────────────────────

export type AppModuleId = "data" | "laporan" | "tim" | "pengaturan" | "login";

export interface AppModule {
  id: AppModuleId;
  label: string;
  hint: string;
}

/** Ringkasan selalu aktif; modul di bawah bisa dinyalakan/dimatikan. */
export const APP_SUMMARY_LABEL = "Ringkasan (KPI, Grafik 6 Bulan & Tabel Data)";

export const appModules: AppModule[] = [
  { id: "data", label: "Data Operasional", hint: "Tabel lengkap, status, & detail data" },
  { id: "laporan", label: "Laporan & Grafik", hint: "Tren periode, rincian kategori, ekspor" },
  { id: "tim", label: "Tim & Hak Akses", hint: "Akun staf & peran Owner / Admin / Staf" },
  { id: "pengaturan", label: "Pengaturan Sistem", hint: "Notifikasi, cadangan data, keamanan" },
  { id: "login", label: "Halaman Login Staf", hint: "Masuk aman untuk tim internal" },
];

export const ALL_APP_MODULES: AppModuleId[] = appModules.map((m) => m.id);

// ── Label modul seksi per tipe ──────────────────────────────────────────────

/** Modul bawaan shell yang selalu tampil (ditampilkan terkunci di Langkah 3). */
export const LOCKED_SHELL_MODULES: Record<Exclude<ArchetypeId, "webapp">, string[]> = {
  landing: [
    "Header Minimalis + Tombol Pesan via WhatsApp",
    "Hero Promosi + Badge Penawaran",
    "Tombol WhatsApp Melayang (Sticky)",
  ],
  company: ["Header Korporat 5 Halaman", "Hero Korporat (Beranda)", "Formulir Pesan (Kontak)"],
  portal: ["Bar Pengumuman + Header Portal", "Hero Portal (Beranda)", "Formulir Pendaftaran / Donasi Online"],
  enterprise: [
    "Bar Utilitas B2B + Header Pencarian Lebar",
    "Katalog B2B: Filter, SKU & Keranjang Penawaran (RFQ)",
  ],
};

type SectionLabels = Partial<Record<SectionId, string>>;

const SHELL_SECTION_LABELS: Record<Exclude<ArchetypeId, "webapp">, SectionLabels> = {
  landing: {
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

/** Modul yang tidak bisa diatur pada tipe tertentu (sudah menjadi inti shell). */
export const SHELL_FIXED_SECTIONS: Partial<Record<ArchetypeId, SectionId[]>> = {
  enterprise: ["catalog"],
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

export function companyPages(enabled: SectionId[]): ShellPage<CompanyPageId>[] {
  const has = (id: SectionId) => enabled.includes(id);
  return [
    { id: "beranda" as const, label: "Beranda", path: "/", on: true },
    { id: "tentang" as const, label: "Tentang Kami", path: "/tentang-kami", on: has("about") || has("advantages") },
    { id: "katalog" as const, label: "Katalog", path: "/katalog", on: has("catalog") || has("pricing") },
    { id: "galeri" as const, label: "Galeri", path: "/galeri", on: has("gallery") },
    { id: "kontak" as const, label: "Kontak", path: "/kontak", on: true },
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
    { id: "beranda" as const, label: "Beranda", path: "/", on: true },
    { id: "profil" as const, label: "Profil", path: "/profil", on: has("about") || has("advantages") || has("location") },
    { id: "program" as const, label: "Program", path: "/program", on: has("catalog") || has("pricing") },
    { id: "berita" as const, label: "Berita & Agenda", path: "/berita", on: has("gallery") },
    {
      id: "daftar" as const,
      label: donation ? "Donasi" : "Pendaftaran",
      path: donation ? "/donasi" : "/pendaftaran",
      on: true,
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
