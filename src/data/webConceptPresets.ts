// ─────────────────────────────────────────────────────────────────────────────
// Studio Konsep & Prototype Web (/konsep-web)
// Tipe data & pustaka pembangun: tipe website, modul seksi, dan fitur tambahan.
// Lapisan 1 (isi 12 bidang usaha + kustom) ada di webConceptSectors.ts;
// Lapisan 2 (gaya tampilan) ada di webConceptStyles.ts.
// Semua teks sampel memakai placeholder {nama}, {kota}, dan {bidang}.
// ─────────────────────────────────────────────────────────────────────────────

import type { StyleTokens } from "./webConceptStyles";

export { CUSTOM_PRESET_ID, DEFAULT_PRESET_ID, conceptPresets, getPreset } from "./webConceptSectors";

// ── Pustaka 1: Bidang usaha ──────────────────────────────────────────────────

/** Kunci ikon; dipetakan ke ikon lucide di komponen. */
export type PresetIconKey =
  | "saas"
  | "korporat"
  | "agensi"
  | "klinik"
  | "kuliner"
  | "ritel"
  | "properti"
  | "fintech"
  | "edukasi"
  | "hukum"
  | "otomotif"
  | "sosial"
  | "kustom";

/** Ilustrasi pengganti foto (shells/previewScenes.tsx). */
export type SceneId =
  | "kantor"
  | "gudang"
  | "proyek"
  | "klinik"
  | "periksa"
  | "hidangan"
  | "kafe"
  | "kopi"
  | "dapur"
  | "baju"
  | "sepatu"
  | "tas"
  | "headset"
  | "rumah"
  | "interior"
  | "denah"
  | "cluster"
  | "kelas"
  | "pilar"
  | "buku"
  | "mobil"
  | "bengkel"
  | "truk"
  | "masjid"
  | "berbagi"
  | "toko";

export interface ConceptItem {
  name: string;
  category: string;
  label: string;
  price: string;
  desc?: string;
  /** Harga sebelum diskon & besar diskonnya. */
  was?: string;
  off?: string;
  /** Spesifikasi ringkas, mis. luas tanah atau durasi kelas. */
  specs?: string[];
  /** Capaian program (0–100). */
  pct?: number;
  scene?: SceneId;
}

export interface ConceptTier {
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
}

/** Kartu interaktif di hero. */
export type HeroWidgetId = "app" | "statistik" | "janji" | "cari" | "simulasi" | "batch" | "servis" | "kampanye";

/** Bentuk seksi katalog. */
export type CatalogView =
  | "bento"
  | "pilar"
  | "layanan"
  | "menu"
  | "produk"
  | "listing"
  | "kelas"
  | "praktik"
  | "unit"
  | "program";

export type FormKind = "pesan" | "penawaran" | "daftar" | "rahasia" | "donasi";

export interface ConceptPreset {
  id: string;
  label: string;
  /** Label pendek untuk kartu pilihan. */
  short: string;
  /** Nama tampilan bawaan bidang, mis. "Dark Bento". */
  styleName: string;
  /** Contoh usaha yang cocok. */
  target: string;
  icon: PresetIconKey;
  keywords: string;
  tokens: StyleTokens;
  archetype: ArchetypeId;
  hero: HeroLayout;
  heroWidget?: HeroWidgetId;
  heroScene: SceneId;
  catalogView?: CatalogView;
  formKind?: FormKind;
  /** Header dengan kolom pencarian. */
  headerSearch?: boolean;
  /** Seksi yang tampil bawaan, berurutan. */
  flow: SectionId[];
  /** Nama modul di panel pengaturan. */
  labels: Partial<Record<SectionId, string>>;
  /** [judul kecil, judul] tiap seksi di prototype. */
  titles: Partial<Record<SectionId, [string, string]>>;
  sampleName: string;
  sampleTagline: string;
  sampleCity: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  catalogTitle: string;
  about: string;
  stats: [string, string][];
  items: ConceptItem[];
  advantages: [string, string][];
  steps: [string, string][];
  gallery: { caption: string; scene: SceneId }[];
  tiers: ConceptTier[];
  testimonials: [string, string, string][];
  faqs: [string, string][];
  hours: string;
  admins: string[];
  dashboard: {
    entity: string;
    kpis: [string, string, string][];
  };
  // ── Isi seksi khusus bidang ──
  topbar?: { kind: "kontak" | "promo"; text: string };
  problems?: string[];
  /** Pilar layanan [judul, keterangan]. */
  pillars?: [string, string][];
  /** "logo": nama klien contoh; "lencana": [judul, keterangan]. */
  trust?: { kind: "logo"; names: string[] } | { kind: "lencana"; items: [string, string][] };
  categories?: { name: string; scene: SceneId }[];
  team?: { name: string; role: string; detail: string; portrait: "pendek" | "panjang" }[];
  syllabus?: { title: string; points: string[] }[];
  records?: { value: string; title: string; desc: string }[];
  /** Porsi penyaluran dana dalam persen. */
  allocation?: [string, number][];
  articles?: { title: string; tag: string; meta: string; scene: SceneId }[];
  branches?: { name: string; address: string }[];
  schedule?: [string, string][];
}

// ── Pustaka 2: Tipe struktur website ─────────────────────────────────────────

export type ArchetypeId = "landing" | "company" | "portal" | "webapp" | "enterprise" | "dualportal";

export interface Archetype {
  id: ArchetypeId;
  name: string;
  short: string;
  description: string;
  pages: string;
  refPrice: string;
  /** Label kecil di kartu pilihan, mis. "Dual-Portal · Artikel & QRIS Dinamis". */
  badge?: string;
  /** Nama di ringkasan WhatsApp (bawaan: name). */
  briefName?: string;
  /** Nama di Blueprint PDF (bawaan: name). */
  pdfName?: string;
}

export const archetypes: Archetype[] = [
  {
    id: "landing",
    name: "Landing Page Promosi",
    short: "Landing Page",
    description: "1 halaman fokus yang mengarahkan pengunjung langsung menghubungi WhatsApp.",
    pages: "1 halaman",
    refPrice: "Rp2.700.000",
  },
  {
    id: "company",
    name: "Company Profile & Katalog",
    short: "Company Profile",
    description: "Profil lengkap, katalog produk/layanan, dan panel admin untuk ubah konten mandiri.",
    pages: "5–7 halaman + admin",
    refPrice: "Rp5.100.000",
  },
  {
    id: "portal",
    name: "Portal Lembaga / Sekolah / Yayasan",
    short: "Portal Lembaga",
    description: "Berita & artikel, daftar program, formulir pendaftaran/donasi, dan panel admin.",
    pages: "Multi-halaman + admin",
    refPrice: "Rp5.100.000 – Rp7.900.000",
  },
  {
    id: "webapp",
    name: "Web App & Sistem Dashboard Operasional",
    short: "Web App & Dashboard",
    description: "Website publik plus dashboard internal: KPI, grafik tren, tabel data, dan akun tim.",
    pages: "Website + dashboard",
    refPrice: "Mulai Rp7.900.000",
  },
  {
    id: "enterprise",
    name: "Katalog Besar & Solusi Korporasi",
    short: "Korporasi",
    description: "Katalog 50–500+ produk dengan pencarian & filter, multi-admin WA, artikel SEO, dan pelatihan tim.",
    pages: "Skala korporasi",
    refPrice: "Mulai Rp15.000.000 – Rp30.000.000+",
  },
  {
    id: "dualportal",
    name: "Web Publik + Hub Internal",
    short: "Web Publik + Hub",
    badge: "Dual-Portal · Adaptif Tupoksi & QRIS Dinamis",
    description:
      "Website publik profesional yang terhubung langsung ke dashboard internal sesuai alur kerja bidang usahamu—mulai dari kelola artikel, stok/jadwal/prospek, hingga ganti QRIS resmi sewaktu-waktu.",
    pages: "Website publik + Hub internal",
    refPrice: "Mulai Rp7.900.000",
    briefName: "Web Publik + Hub Internal (Dual-Portal)",
    pdfName: "Web Publik + Hub Internal (Dual-Portal Terintegrasi)",
  },
];

export function getArchetype(id: ArchetypeId): Archetype {
  return archetypes.find((a) => a.id === id) ?? archetypes[0];
}

// ── Pustaka 3: Layout hero & modul seksi ─────────────────────────────────────

export type HeroLayout = "split" | "centered" | "bento" | "photo";

export const heroLayouts: { id: HeroLayout; label: string; short: string }[] = [
  { id: "split", label: "Kiri-Kanan (Split)", short: "Kiri-Kanan" },
  { id: "centered", label: "Tengah Elegan (Centered)", short: "Tengah" },
  { id: "bento", label: "Bento Modern (Kartu Ringkas)", short: "Bento" },
  { id: "photo", label: "Foto Penuh", short: "Foto" },
];

/** Gaya huruf judul prototype; bawaan mengikuti Bidang Usaha / Gaya Tampilan. */
export type HeadingFont = "modern" | "netral" | "klasik";

export const headingFonts: { id: HeadingFont; label: string; hint: string }[] = [
  { id: "modern", label: "Modern", hint: "Tegas & kekinian" },
  { id: "netral", label: "Netral", hint: "Bersih & mudah dibaca" },
  { id: "klasik", label: "Klasik", hint: "Serif elegan & berwibawa" },
];

export type SectionId =
  | "topbar"
  | "header"
  | "hero"
  | "trust"
  | "categories"
  | "stats"
  | "about"
  | "catalog"
  | "advantages"
  | "syllabus"
  | "team"
  | "records"
  | "simulation"
  | "steps"
  | "gallery"
  | "articles"
  | "pricing"
  | "testimonials"
  | "faq"
  | "location"
  | "form"
  | "floatwa";

export interface SectionModule {
  id: SectionId;
  label: string;
  /** Label menu di navigasi prototype. */
  navLabel?: string;
}

export const sectionModules: SectionModule[] = [
  { id: "topbar", label: "Bar Atas" },
  { id: "header", label: "Header & Navigasi" },
  { id: "hero", label: "Hero Banner & Tombol Utama" },
  { id: "trust", label: "Bukti Kepercayaan" },
  { id: "categories", label: "Kategori Produk", navLabel: "Kategori" },
  { id: "stats", label: "Angka Statistik / Pencapaian" },
  { id: "about", label: "Tentang Kami / Profil Singkat", navLabel: "Tentang" },
  { id: "catalog", label: "Katalog Produk / Daftar Layanan / Program", navLabel: "Katalog" },
  { id: "advantages", label: "Keunggulan Utama", navLabel: "Keunggulan" },
  { id: "syllabus", label: "Silabus Kurikulum", navLabel: "Silabus" },
  { id: "team", label: "Profil Tim", navLabel: "Tim" },
  { id: "records", label: "Rekam Jejak & Laporan", navLabel: "Rekam Jejak" },
  { id: "simulation", label: "Kalkulator Simulasi", navLabel: "Simulasi" },
  { id: "steps", label: "Alur Pemesanan / Cara Daftar", navLabel: "Cara Pesan" },
  { id: "gallery", label: "Galeri Proyek / Dokumentasi", navLabel: "Galeri" },
  { id: "articles", label: "Artikel & Berita", navLabel: "Artikel" },
  { id: "pricing", label: "Daftar Paket / Kisaran Harga", navLabel: "Paket" },
  { id: "testimonials", label: "Kata Pelanggan / Testimoni", navLabel: "Testimoni" },
  { id: "faq", label: "Pertanyaan Umum (FAQ)", navLabel: "FAQ" },
  { id: "location", label: "Lokasi, Jam Operasional & Multi-Admin WhatsApp", navLabel: "Kontak" },
  { id: "form", label: "Formulir Kontak / Pendaftaran Online" },
  { id: "floatwa", label: "Ajakan Penutup + Tombol WhatsApp Melayang" },
];

/** Urutan bawaan seluruh modul halaman. */
export const ALL_SECTION_IDS: SectionId[] = sectionModules.map((s) => s.id);

/** Modul yang hanya tersedia pada bidang yang memiliki isinya (lihat flow tiap bidang). */
export const SECTOR_SECTION_IDS: SectionId[] = [
  "topbar",
  "trust",
  "categories",
  "syllabus",
  "team",
  "records",
  "simulation",
  "articles",
];

export function getSectionModule(id: SectionId): SectionModule {
  return sectionModules.find((s) => s.id === id)!;
}

// ── Pustaka 4: Fitur tambahan ────────────────────────────────────────────────

export type AddonId = "cms" | "multiwa" | "domain" | "login" | "pdf" | "logo";

export interface ConceptAddon {
  id: AddonId;
  label: string;
  hint: string;
  /** Paket resmi lain yang ikut dihitung dalam bundling. */
  bundlePackageId?: string;
}

export const conceptAddons: ConceptAddon[] = [
  {
    id: "cms",
    label: "Halaman Admin / Ubah Konten Sendiri (CMS)",
    hint: "Minimal paket Modern Corporate Website",
  },
  {
    id: "multiwa",
    label: "Integrasi Multi-Admin WhatsApp (2–3 CS)",
    hint: "Pesan otomatis diarahkan ke admin yang tepat",
  },
  {
    id: "domain",
    label: "Domain Resmi (.com / .id) & Email Bisnis",
    hint: "Gratis tahun pertama mulai paket Corporate Website",
  },
  {
    id: "login",
    label: "Sistem Login / Dashboard Data Internal",
    hint: "Minimal paket Custom Web App & Dashboard",
  },
  {
    id: "pdf",
    label: "Sekalian Dokumen Company Profile PDF",
    hint: "+Rp1,3 Jt · masuk hitungan bundling",
    bundlePackageId: "data-pitchdeck",
  },
  {
    id: "logo",
    label: "Sekalian Perapian Logo & Setup Sosmed",
    hint: "+Rp750rb · masuk hitungan bundling",
    bundlePackageId: "design-starter",
  },
];

// ── Utilitas teks ────────────────────────────────────────────────────────────

export interface ConceptTextContext {
  nama: string;
  kota: string;
  bidang: string;
}

/** Ganti {nama}, {kota}, {bidang} dengan input klien. */
export function fillText(text: string, ctx: ConceptTextContext): string {
  return text
    .replace(/\{nama\}/g, ctx.nama)
    .replace(/\{kota\}/g, ctx.kota)
    .replace(/\{bidang\}/g, ctx.bidang);
}

/** "Dapur Nusantara" → "dapurnusantara" untuk address bar pratinjau. */
export function toDomainSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 28);
  return slug || "namabisnisanda";
}
