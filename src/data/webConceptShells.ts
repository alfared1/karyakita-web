// Studio Konsep Web — kerangka visual (shell) per tipe website.
// Menentukan label modul di Langkah 3, halaman aktif, modul dashboard, dan label mode pratinjau.

import {
  ALL_SECTION_IDS,
  SECTOR_SECTION_IDS,
  getPreset,
  getSectionModule,
  type ArchetypeId,
  type SectionId,
} from "./webConceptPresets";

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

// ── Modul seksi: tersedia, bawaan, dan namanya ──────────────────────────────

/** Tipe website + bidang usaha: penentu modul yang tersedia. */
export interface ModuleScope {
  archetypeId: ArchetypeId;
  presetId: string;
}

/** Tipe yang memakai struktur seksi milik bidang usaha. */
export function usesSectorFlow(archetypeId: ArchetypeId): boolean {
  return archetypeId === "landing" || archetypeId === "company" || archetypeId === "portal" || archetypeId === "dualportal";
}

/** Tipe yang memakai hero halaman depan (Gaya Hero & teks hero bisa diatur). */
export function archetypeUsesHero(archetypeId: ArchetypeId): boolean {
  return usesSectorFlow(archetypeId);
}

/** Tipe dengan dua sisi pratinjau: Website Publik & Panel Hub Internal. */
export function isDualPortal(archetypeId: ArchetypeId): boolean {
  return archetypeId === "dualportal";
}

/** Modul yang bisa dinyalakan & diurutkan pada tipe dan bidang ini. */
export function availableSectionIds({ archetypeId, presetId }: ModuleScope): SectionId[] {
  if (archetypeId === "webapp") return [];
  if (archetypeId === "enterprise") {
    return ALL_SECTION_IDS.filter((id) => id !== "form" && id !== "floatwa" && !SECTOR_SECTION_IDS.includes(id));
  }
  const { flow } = getPreset(presetId);
  const sector = ALL_SECTION_IDS.filter((id) => !SECTOR_SECTION_IDS.includes(id) || flow.includes(id));
  // Dual-Portal: katalog, paket, artikel, dan kategori digantikan seksi Blueprint yang tersinkron dari Hub.
  return archetypeId === "dualportal" ? sector.filter((id) => !DUAL_BLUEPRINT_SECTIONS.includes(id)) : sector;
}

/** Seksi bidang usaha yang digantikan seksi Blueprint pada Dual-Portal. */
const DUAL_BLUEPRINT_SECTIONS: SectionId[] = ["catalog", "pricing", "articles", "categories", "simulation"];

const ENTERPRISE_OFF: SectionId[] = ["hero"];

/** Susunan bawaan: urutan & status semua modul untuk tipe dan bidang ini. */
export function defaultSections(scope: ModuleScope): { id: SectionId; enabled: boolean }[] {
  if (!usesSectorFlow(scope.archetypeId)) {
    const available = availableSectionIds(scope);
    return ALL_SECTION_IDS.map((id) => ({ id, enabled: available.includes(id) && !ENTERPRISE_OFF.includes(id) }));
  }
  const { flow } = getPreset(scope.presetId);
  return [
    ...flow.map((id) => ({ id, enabled: true })),
    ...ALL_SECTION_IDS.filter((id) => !flow.includes(id)).map((id) => ({ id, enabled: false })),
  ];
}

/** Modul kerangka (bukan seksi konten biasa). */
export const STRUCTURAL_SECTION_IDS: SectionId[] = ["header", "hero", "form", "floatwa"];

const ENTERPRISE_LABELS: Partial<Record<SectionId, string>> = {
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
};

/** Nama modul sesuai tipe website dan bidang usaha. */
export function moduleLabel({ archetypeId, presetId }: ModuleScope, id: SectionId): string {
  const labels = archetypeId === "enterprise" ? ENTERPRISE_LABELS : getPreset(presetId).labels;
  return labels[id] ?? getSectionModule(id).label;
}

// ── Halaman multi-halaman ───────────────────────────────────────────────────

export type CompanyPageId = "beranda" | "tentang" | "katalog" | "galeri" | "kontak";
export type PortalPageId = "beranda" | "profil" | "program" | "berita" | "daftar";

export interface ShellPage<T extends string> {
  id: T;
  label: string;
  path: string;
}

/** Isi halaman dalam. Beranda selalu memuat seluruh seksi aktif sesuai urutan bidang usaha. */
const COMPANY_PAGE_BLOCKS: Record<Exclude<CompanyPageId, "beranda">, SectionId[]> = {
  tentang: ["about", "advantages", "team", "records"],
  katalog: ["catalog", "pricing"],
  galeri: ["gallery"],
  kontak: ["location", "form", "faq"],
};

const PORTAL_PAGE_BLOCKS: Record<Exclude<PortalPageId, "beranda">, SectionId[]> = {
  profil: ["about", "advantages", "team", "location"],
  program: ["catalog", "syllabus", "pricing"],
  berita: ["articles", "gallery"],
  daftar: ["form", "steps", "faq"],
};

/** Modul yang ikut tampil di semua halaman. */
const EVERY_PAGE: SectionId[] = ["topbar", "header"];

function pageBlocks(enabled: SectionId[], ids: SectionId[] | undefined): SectionId[] {
  return ids ? enabled.filter((id) => EVERY_PAGE.includes(id) || ids.includes(id)) : enabled;
}

/** Seksi satu halaman, mengikuti urutan pengguna. */
export function companyBlocks(enabled: SectionId[], page: CompanyPageId | null): SectionId[] {
  return pageBlocks(enabled, page === "beranda" ? undefined : page ? COMPANY_PAGE_BLOCKS[page] : []);
}

export function portalBlocks(enabled: SectionId[], page: PortalPageId | null): SectionId[] {
  return pageBlocks(enabled, page === "beranda" ? undefined : page ? PORTAL_PAGE_BLOCKS[page] : []);
}

export function companyPages(enabled: SectionId[], presetId: string): ShellPage<CompanyPageId>[] {
  const goods = ["produk", "listing", "pilar", "unit"].includes(getPreset(presetId).catalogView ?? "");
  const any = (ids: SectionId[]) => ids.some((id) => enabled.includes(id));
  return [
    { id: "beranda" as const, label: "Beranda", path: "/", on: enabled.some((id) => !EVERY_PAGE.includes(id)) },
    { id: "tentang" as const, label: "Tentang Kami", path: "/tentang-kami", on: any(COMPANY_PAGE_BLOCKS.tentang) },
    { id: "katalog" as const, label: goods ? "Katalog" : "Layanan", path: goods ? "/katalog" : "/layanan", on: any(COMPANY_PAGE_BLOCKS.katalog) },
    { id: "galeri" as const, label: "Galeri", path: "/galeri", on: any(COMPANY_PAGE_BLOCKS.galeri) },
    { id: "kontak" as const, label: "Kontak", path: "/kontak", on: any(COMPANY_PAGE_BLOCKS.kontak) },
  ]
    .filter((p) => p.on)
    .map(({ id, label, path }) => ({ id, label, path }));
}

/** Lembaga berbasis donasi memakai halaman Donasi; lainnya Pendaftaran. */
export function isDonationPreset(presetId: string): boolean {
  return getPreset(presetId).formKind === "donasi";
}

export function portalPages(enabled: SectionId[], presetId: string): ShellPage<PortalPageId>[] {
  const any = (ids: SectionId[]) => ids.some((id) => enabled.includes(id));
  const donation = isDonationPreset(presetId);
  return [
    { id: "beranda" as const, label: "Beranda", path: "/", on: enabled.some((id) => !EVERY_PAGE.includes(id)) },
    { id: "profil" as const, label: "Profil", path: "/profil", on: any(PORTAL_PAGE_BLOCKS.profil) },
    { id: "program" as const, label: "Program", path: "/program", on: any(PORTAL_PAGE_BLOCKS.program) },
    { id: "berita" as const, label: "Berita & Agenda", path: "/berita", on: any(PORTAL_PAGE_BLOCKS.berita) },
    {
      id: "daftar" as const,
      label: donation ? "Donasi" : "Pendaftaran",
      path: donation ? "/donasi" : "/pendaftaran",
      on: any(PORTAL_PAGE_BLOCKS.daftar),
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
  if (archetypeId === "dualportal") {
    return adminView ? "Dual-Portal · Panel Hub Internal" : "Dual-Portal · Website Publik (Sinkron dari Hub)";
  }
  if (adminView) return "Panel Admin Pengelola Konten & Data";
  switch (archetypeId) {
    case "landing":
      return "Landing Page 1 Halaman · Fokus WhatsApp";
    case "company":
      return `Website Multi-Halaman (${companyPages(enabled, presetId).length} Halaman Aktif)`;
    case "portal":
      return `Portal Lembaga Multi-Halaman (${portalPages(enabled, presetId).length} Halaman Aktif)`;
    case "webapp":
      return "Aplikasi Dashboard Operasional";
    case "enterprise":
      return "Katalog Besar B2B + Keranjang Penawaran Grosir";
  }
}
