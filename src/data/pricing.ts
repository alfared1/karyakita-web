// ─────────────────────────────────────────────────────────────────────────────
// Sumber tunggal harga resmi KaryaKita: 17 paket satuan, 26 kombinasi bundling,
// dan mesin hitung yang sama dipakai oleh Interactive Bundle Builder.
// ─────────────────────────────────────────────────────────────────────────────

export type ServiceCategoryId = "design" | "webtech" | "data" | "media" | "academy";

export interface PricingPackage {
  id: string;
  unitId: ServiceCategoryId;
  unitName: string;
  name: string;
  badge?: string;
  originalPrice?: string;
  /** Harga tampilan, mis. "Rp2.000.000" atau "Bagi Hasil 10%–25%". */
  price: string;
  /** Nilai rupiah untuk perhitungan. Kosong untuk skema bagi hasil. */
  priceIdr?: number;
  /** Tampilkan awalan "Mulai" di depan harga. */
  startingFrom?: boolean;
  period: string;
  akad: string;
  sla: string;
  description: string;
  deliverables: string[];
  /** Garansi Teknis / Data 1 Tahun. */
  hasWarranty: boolean;
  /** Catatan kecil di bawah harga. */
  note?: string;
  /** Boleh dipilih di Bundle Builder & matriks bundling. */
  bundleEligible: boolean;
  /** Label ringkas untuk pilihan sub-paket di Bundle Builder. */
  shortName?: string;
  directOrderHref?: string;
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  title: string;
  subtitle: string;
  hasWarranty: boolean;
  /** Warna aksen kategori yang tenang. */
  accent: string;
  builderNote?: string;
}

export interface PricingGroup extends ServiceCategory {
  packages: PricingPackage[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "design",
    title: "Design",
    subtitle: "Brand Identity & UI/UX",
    hasWarranty: false,
    accent: "#7C3AED",
  },
  {
    id: "webtech",
    title: "WebTech",
    subtitle: "Custom Web Engineering & Scalable Platforms",
    hasWarranty: true,
    accent: "#0284C7",
  },
  {
    id: "data",
    title: "Assist & Data",
    subtitle: "Technical Assistance & Business Documentation",
    hasWarranty: true,
    accent: "#0D9488",
  },
  {
    id: "media",
    title: "Media & Affiliate",
    subtitle: "Performance Video & Growth Network",
    hasWarranty: false,
    accent: "#EA580C",
    builderNote:
      "Dedicated Affiliate Co-Selling tersedia sebagai add-on bagi hasil 10%–25% di luar diskon fixed-fee.",
  },
  {
    id: "academy",
    title: "AI Academy",
    subtitle: "Corporate AI Academy & Executive Enablement",
    hasWarranty: false,
    accent: "#0F4C3A",
    builderNote:
      "Promo Early Bird Workshop Publik Rp45rb tidak digabung dengan diskon bundling.",
  },
];

const AKAD_IJARAH = "Akad Ijarah bi al-'Amal";
const AKAD_IJARAH_DP = "Akad Ijarah bi al-'Amal (DP 50%)";

export const allPricingPackages: PricingPackage[] = [
  // ── Kategori 1: Design ─────────────────────────────────────────────────────
  {
    id: "design-starter",
    unitId: "design",
    unitName: "Design",
    name: "Starter Brand Asset",
    akad: AKAD_IJARAH,
    price: "Rp750.000",
    priceIdr: 750_000,
    period: "/ proyek",
    sla: "SLA 4–6 Hari Kerja · 2x Revisi Minor",
    description:
      "Fondasi visual esensial untuk bisnis baru atau UMKM yang ingin tampil rapi dan kredibel.",
    deliverables: [
      "Desain Logo Vektor (3 konsep awal)",
      "Palet Warna Resmi & Panduan Tipografi",
      "Aset Visual Profil Sosial Media (IG/WA)",
      "Master File Lengkap (.AI, .PNG, .SVG)",
    ],
    hasWarranty: false,
    bundleEligible: true,
  },
  {
    id: "design-corporate",
    unitId: "design",
    unitName: "Design",
    name: "Corporate Brand Guidelines",
    badge: "PALING DIMINATI",
    akad: AKAD_IJARAH,
    price: "Rp1.650.000",
    priceIdr: 1_650_000,
    period: "/ proyek",
    sla: "SLA 7–12 Hari Kerja · 3x Revisi",
    description:
      "Sistem identitas merek komprehensif berstandar korporat untuk meningkatkan nilai dan kepercayaan merek.",
    deliverables: [
      "Full Brand Identity Guideline Book (PDF)",
      "Filosofi Logo, Do & Don't Penggunaan",
      "Desain Kartu Nama, Kop Surat, & Map Bisnis",
      "Mockup Kemasan / Packaging & Adab Visual Islami",
    ],
    hasWarranty: false,
    bundleEligible: true,
  },
  {
    id: "design-uiux",
    unitId: "design",
    unitName: "Design",
    name: "UI/UX Prototype Studio",
    akad: AKAD_IJARAH,
    price: "Rp2.200.000",
    priceIdr: 2_200_000,
    period: "/ proyek",
    sla: "SLA 10–14 Hari Kerja · 3x Revisi",
    description:
      "Desain antarmuka aplikasi web atau mobile modern di Figma yang siap diimplementasikan developer.",
    deliverables: [
      "Desain Antarmuka Figma Responsif (Mobile & Desktop)",
      "Interactive Clickable Prototype & User Flow",
      "Design Token & Component Library",
      "Developer Handover File & Asset Export",
    ],
    hasWarranty: false,
    bundleEligible: true,
  },

  // ── Kategori 2: WebTech (Garansi Teknis 1 Tahun, DP 50%) ───────────────────
  {
    id: "web-landing",
    unitId: "webtech",
    unitName: "WebTech",
    name: "High-Converting Landing Page",
    badge: "REKOMENDASI SCALE-UP",
    akad: AKAD_IJARAH_DP,
    price: "Rp2.700.000",
    priceIdr: 2_700_000,
    period: "/ proyek",
    note: "Belum termasuk domain baru · opsional +Rp750.000 untuk domain Hostinger tahun pertama",
    sla: "SLA 7–10 Hari Kerja · Garansi Teknis 1 Tahun",
    description:
      "Landing page modern berbasis Next.js & Tailwind CSS, super cepat di ponsel dan teroptimasi konversi.",
    deliverables: [
      "1 Halaman Panjang Teroptimasi Konversi (CRO)",
      "Integrasi Tombol WhatsApp & Formulir Prospek",
      "Mobile-First, SEO On-Page, & Skor Kecepatan Tinggi",
      "Setup Hosting Vercel & SSL Resmi + Garansi Bug 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Landing Page",
  },
  {
    id: "web-company",
    unitId: "webtech",
    unitName: "WebTech",
    name: "Modern Corporate Website",
    akad: AKAD_IJARAH_DP,
    price: "Rp5.100.000",
    priceIdr: 5_100_000,
    period: "/ proyek",
    note: "Sudah termasuk domain Hostinger tahun pertama",
    sla: "SLA 14–21 Hari Kerja · Garansi Teknis 1 Tahun",
    description:
      "Website multi-halaman lengkap untuk membangun otoritas bisnis di mata klien korporat dan mitra.",
    deliverables: [
      "5–7 Halaman Resmi (Home, About, Layanan, Portofolio, Kontak)",
      "Panel CMS Pengelolaan Konten Mandiri + Pendampingan",
      "Setup Email Domain Bisnis Resmi",
      "Domain Hostinger Tahun Pertama (.id / .com) + Garansi CMS & Bug 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Corporate Website",
  },
  {
    id: "web-app",
    unitId: "webtech",
    unitName: "WebTech",
    name: "Custom Web App & Dashboard",
    akad: AKAD_IJARAH_DP,
    price: "Rp7.900.000",
    priceIdr: 7_900_000,
    startingFrom: true,
    period: "/ sistem",
    note: "Sudah termasuk domain Hostinger tahun pertama & Cloud DB Neon",
    sla: "SLA 21–30 Hari Kerja · Garansi Teknis 1 Tahun",
    description:
      "Sistem informasi berbasis web kustom: dashboard operasional, otomasi data, dan portal internal.",
    deliverables: [
      "Arsitektur Web App Kustom (Next.js App Router)",
      "Dashboard Internal & Role-Based Authentication",
      "Integrasi Database Cloud (Neon PostgreSQL / Supabase)",
      "Full Source Code, Dokumentasi Teknis & Garansi Sistem 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Custom Web App",
  },
  {
    id: "web-fasttrack-growth",
    unitId: "webtech",
    unitName: "WebTech",
    name: "Fast-Track Dashboard Growth",
    badge: "FAST-TRACK 14–16 HARI",
    akad: AKAD_IJARAH_DP,
    price: "Rp9.200.000",
    priceIdr: 9_200_000,
    period: "/ sistem",
    note: "Sudah termasuk domain Hostinger tahun pertama",
    sla: "SLA 14–16 Hari Kerja · Garansi Teknis 1 Tahun",
    description:
      "Dashboard operasional siap pakai dengan jalur pengerjaan cepat untuk tim yang perlu segera bergerak.",
    deliverables: [
      "Jalur Pengerjaan Cepat (Staging Preview Hari ke-10)",
      "2–3 Role Pengguna & 3–4 Modul CRUD + Ringkasan KPI",
      "Filter Data & Ekspor Laporan Excel/CSV",
      "Full Source Code, Setup Cloud DB & Garansi Teknis 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Fast-Track Growth",
  },
  {
    id: "web-fasttrack-scaleup",
    unitId: "webtech",
    unitName: "WebTech",
    name: "Fast-Track Dashboard Scale-Up",
    badge: "PRIORITAS BISNIS",
    akad: AKAD_IJARAH_DP,
    price: "Rp11.800.000",
    priceIdr: 11_800_000,
    period: "/ sistem",
    note: "Sudah termasuk domain Hostinger tahun pertama",
    sla: "SLA 17–20 Hari Kerja · Garansi Teknis 1 Tahun",
    description:
      "Sistem dashboard terintegrasi untuk operasional penuh dengan alur persetujuan dan analitik real-time.",
    deliverables: [
      "Jalur Pengerjaan Cepat untuk Operasional Penuh",
      "3–4 Role + Alur Persetujuan (Approval) & 5–6 Modul Terintegrasi",
      "Grafik Analitik Real-Time + Ekspor PDF Resmi & Excel",
      "Notifikasi WA/Email, 1x Sesi Onboarding Tim & Garansi Teknis 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Fast-Track Scale-Up",
  },

  // ── Kategori 3: Assist & Data (Garansi Data & Rumus 1 Tahun) ──────────────
  {
    id: "data-analysis",
    unitId: "data",
    unitName: "Assist & Data",
    name: "Data Cleaning & Statistical Analysis",
    akad: AKAD_IJARAH,
    price: "Rp750.000",
    priceIdr: 750_000,
    startingFrom: true,
    period: "/ modul",
    sla: "SLA 2–4 Hari Kerja · 2x Revisi · Garansi Data 1 Tahun",
    description:
      "Pengolahan dan pembersihan data mentah bisnis menjadi visualisasi insight yang mudah dipahami.",
    deliverables: [
      "Pembersihan Data Mentah (Data Cleaning & Wrangling)",
      "Uji Statistik Deskriptif & Inferensial (Excel/SPSS/Python)",
      "Visualisasi Grafik Tren Bisnis Siap Presentasi",
      "Ringkasan Eksekutif (.pdf) + Garansi Perbaikan Error Rumus/Skrip 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Data Cleaning & Analysis",
  },
  {
    id: "data-pitchdeck",
    unitId: "data",
    unitName: "Assist & Data",
    name: "Executive Pitch Deck & SOP",
    akad: AKAD_IJARAH,
    price: "Rp1.300.000",
    priceIdr: 1_300_000,
    period: "/ dokumen",
    sla: "SLA 4–7 Hari Kerja · 2x Revisi · Garansi Teknis 1 Tahun",
    description:
      "Penyusunan slide presentasi bisnis investor berstandar venture studio atau dokumen SOP operasional.",
    deliverables: [
      "10–15 Slide Pitch Deck Investor Berstruktur Logis",
      "Penyusunan Dokumen SOP Alur Bisnis / Modul Sistem",
      "Format Siap Cetak & Presentasi (.pptx & .pdf)",
      "Garansi Penyesuaian Minor Angka & Struktur SOP 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
  },
  {
    id: "data-feasibility",
    unitId: "data",
    unitName: "Assist & Data",
    name: "Feasibility Study & Market Research",
    akad: AKAD_IJARAH,
    price: "Rp2.200.000",
    priceIdr: 2_200_000,
    period: "/ laporan",
    sla: "SLA 7–12 Hari Kerja · Garansi Model Keuangan 1 Tahun",
    description:
      "Riset pasar mendalam dan analisis kelayakan komersial untuk validasi produk baru sebelum rilis.",
    deliverables: [
      "Laporan Riset Pasar & Pemetaan Kompetitor Indonesia",
      "Analisis SWOT-TOWS & 5 Kekuatan Porter",
      "Model Proyeksi Keuangan & Perhitungan BEP (20–30 Halaman)",
      "Diskusi Pendampingan + Garansi Validasi & Perbaikan Rumus Keuangan 1 Tahun",
    ],
    hasWarranty: true,
    bundleEligible: true,
    shortName: "Feasibility Study",
  },

  // ── Kategori 4: Media & Affiliate ──────────────────────────────────────────
  {
    id: "media-single",
    unitId: "media",
    unitName: "Media & Affiliate",
    name: "Single Performance Video",
    akad: AKAD_IJARAH,
    price: "Rp300.000",
    priceIdr: 300_000,
    period: "/ video",
    sla: "SLA 2–3 Hari Kerja · 2x Revisi Minor",
    description:
      "1 video pendek berorientasi konversi penjualan untuk TikTok, Instagram Reels, atau Shopee Video.",
    deliverables: [
      "Naskah Video Berbasis Hook-Story-Offer",
      "Penyuntingan Dinamis (CapCut / DaVinci Resolve)",
      "Sound Effect & Subtitle Teks Dinamis",
      "Format Siap Unggah (Full HD 9:16)",
    ],
    hasWarranty: false,
    bundleEligible: true,
  },
  {
    id: "media-retainer",
    unitId: "media",
    unitName: "Media & Affiliate",
    name: "Monthly Growth (10 Video)",
    badge: "PALING EFISIEN",
    akad: AKAD_IJARAH,
    price: "Rp2.200.000",
    priceIdr: 2_200_000,
    period: "/ bulan",
    sla: "Distribusi Mingguan · Retainer Bulanan",
    description:
      "Paket retainer bulanan 10 video komersial terstruktur untuk menjaga konsistensi trafik akun bisnis.",
    deliverables: [
      "10 Video Pendek Terjadwal Siap Posting per Bulan",
      "Riset Topik & Naskah Copywriting Caption Lengkap",
      "Penyuntingan Visual Berkualitas Tinggi",
      "Optimasi Tautan Penjualan & Tagar Strategis",
    ],
    hasWarranty: false,
    bundleEligible: true,
    shortName: "Monthly Growth 10 Video",
  },
  {
    id: "media-affiliate",
    unitId: "media",
    unitName: "Media & Affiliate",
    name: "Dedicated Affiliate Co-Selling",
    akad: "Akad Ju'alah / Wakalah bil Ujrah",
    price: "Bagi Hasil 10%–25%",
    period: "/ penjualan berhasil",
    sla: "Kemitraan Berkelanjutan",
    description:
      "Kemitraan pemasaran produk fisik/digital mitra terkurasi tanpa biaya tetap produksi video di muka.",
    deliverables: [
      "Distribusi Promosi Video Tanpa Modal Stok Klien",
      "Optimasi Jalur Trafik Langsung ke Toko / Landing Page",
      "Pencatatan Penjualan Terbuka Bebas Manipulasi",
      "Fokus Khusus Produk Kuliner/F&B & Ritel Halal",
    ],
    hasWarranty: false,
    bundleEligible: false,
  },

  // ── Kategori 5: AI Academy ─────────────────────────────────────────────────
  {
    id: "academy-batch1",
    unitId: "academy",
    unitName: "AI Academy",
    name: "Workshop Publik AI One-to-Many",
    badge: "EARLY BIRD 30 KURSI",
    akad: "Akad Ijarah (Upah Edukasi)",
    originalPrice: "Rp55.000",
    price: "Rp45.000",
    priceIdr: 45_000,
    period: "/ peserta (lunas di muka)",
    sla: "Early Bird 30 Kursi Pertama · Normal Rp55.000",
    description:
      "Sesi live praktik interaktif menguasai prompt engineering praktis untuk efisiensi kerja harian.",
    deliverables: [
      "1 Sesi Live Praktik Hands-On (2,5 Jam via Google Meet)",
      "Akses Rekaman Video Kelas Sepuasnya",
      "Template Prompt Pack Siap Pakai KaryaKita",
      "E-Sertifikat Resmi Terverifikasi KaryaKita AI Academy",
    ],
    hasWarranty: false,
    bundleEligible: false,
    directOrderHref: "/daftar/ai-academy",
  },
  {
    id: "academy-advisory",
    unitId: "academy",
    unitName: "AI Academy",
    name: "Executive AI Advisory (1-on-1)",
    akad: AKAD_IJARAH,
    price: "Rp1.300.000",
    priceIdr: 1_300_000,
    period: "/ orang (sesi privat)",
    sla: "Sesi Eksklusif Terbatas",
    description:
      "Mentoring privat intensif bersama pimpinan AI KaryaKita untuk merancang arsitektur otomasi bisnis.",
    deliverables: [
      "2 Sesi Konsultasi Eksklusif 1-on-1 (Total 3 Jam)",
      "Audit Alur Kerja Pribadi/Bisnis & Peta Jalan Adopsi AI",
      "Custom Workflow & Tool Selection Berbiaya Efisien",
      "Konsultasi Tanya Jawab via WhatsApp Selama 1 Bulan",
    ],
    hasWarranty: false,
    bundleEligible: true,
    shortName: "Executive AI Advisory 1-on-1",
  },
  {
    id: "academy-corporate",
    unitId: "academy",
    unitName: "AI Academy",
    name: "In-House Corporate AI Training",
    akad: AKAD_IJARAH,
    price: "Rp3.000.000",
    priceIdr: 3_000_000,
    period: "/ sesi (hingga 15 peserta)",
    sla: "Jadwal Fleksibel (Online / On-Site Bogor-Jabodetabek)",
    description:
      "Pelatihan kustom untuk tim internal perusahaan guna mengotomatisasi alur kerja dan memangkas jam kerja.",
    deliverables: [
      "Pelatihan Kustom 1 Hari Disesuaikan Kasus Bisnis Klien",
      "Audit Kesiapan Alur Kerja AI Organisasi",
      "Panduan SOP Integrasi AI ke Tim Internal",
      "Pendampingan Pascapelatihan Selama 14 Hari",
    ],
    hasWarranty: false,
    bundleEligible: true,
    shortName: "In-House Corporate AI Training",
  },
];

export const pricingGroups: PricingGroup[] = serviceCategories.map((cat) => ({
  ...cat,
  packages: allPricingPackages.filter((p) => p.unitId === cat.id),
}));

const packageById = new Map(allPricingPackages.map((p) => [p.id, p]));

export function getPackage(id: string): PricingPackage | undefined {
  return packageById.get(id);
}

export function getCategory(id: ServiceCategoryId): ServiceCategory {
  return serviceCategories.find((c) => c.id === id)!;
}

/** Sub-paket yang bisa dipilih per kategori di Bundle Builder. */
export function getBundleOptions(categoryId: ServiceCategoryId): PricingPackage[] {
  return allPricingPackages.filter(
    (p) => p.unitId === categoryId && p.bundleEligible && p.priceIdr !== undefined
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Mesin hitung bundling
// ─────────────────────────────────────────────────────────────────────────────

export const BUNDLE_DISCOUNT_TIERS: Record<number, number> = {
  2: 0.1,
  3: 0.15,
  4: 0.2,
  5: 0.25,
};

/** 5 paket acuan unggulan untuk matriks 26 kombinasi. */
export const BASELINE_PACKAGE_IDS: Record<ServiceCategoryId, string> = {
  design: "design-corporate",
  webtech: "web-landing",
  data: "data-feasibility",
  media: "media-retainer",
  academy: "academy-corporate",
};

/** Satu kategori boleh berisi lebih dari satu sub-paket. */
export type BundleSelection = Partial<Record<ServiceCategoryId, string[]>>;

export interface BundleQuote {
  items: PricingPackage[];
  /** Jumlah layanan (kategori) yang digabung: penentu tier diskon. */
  count: number;
  /** Jumlah sub-paket yang dipilih di seluruh kategori. */
  itemCount: number;
  discountRate: number;
  normalIdr: number;
  savingsIdr: number;
  finalIdr: number;
  hasWebTech: boolean;
  hasData: boolean;
  hasWarranty: boolean;
  warrantyLabel: string;
}

export function formatRupiah(value: number): string {
  return `Rp${Math.round(value).toLocaleString("id-ID")}`;
}

/** Rp500.000 → "Rp500rb", Rp1.250.000 → "Rp1,25 Jt". */
export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000) {
    const jt = value / 1_000_000;
    return `Rp${jt.toLocaleString("id-ID", { maximumFractionDigits: 2 })} Jt`;
  }
  return `Rp${Math.round(value / 1000)}rb`;
}

export function getWarrantyLabel(hasWebTech: boolean, hasData: boolean): string {
  if (hasWebTech && hasData) return "Garansi 1 Thn (WebTech & Data)";
  if (hasWebTech) return "Garansi 1 Thn (WebTech)";
  if (hasData) return "Garansi 1 Thn (Assist & Data)";
  return "Kuota Revisi (Tanpa Garansi 1 Thn)";
}

export function computeBundleQuote(selection: BundleSelection): BundleQuote {
  // Urutan tetap mengikuti katalog, apa pun urutan klik pengguna.
  const items = serviceCategories.flatMap((cat) => {
    const chosen = new Set(selection[cat.id] ?? []);
    return allPricingPackages.filter(
      (p) => p.unitId === cat.id && chosen.has(p.id) && p.priceIdr !== undefined
    );
  });

  // Diskon dihitung dari jumlah layanan (kategori), bukan jumlah sub-paket.
  const count = new Set(items.map((p) => p.unitId)).size;
  const discountRate = BUNDLE_DISCOUNT_TIERS[count] ?? 0;
  const normalIdr = items.reduce((sum, p) => sum + (p.priceIdr ?? 0), 0);
  const savingsIdr = Math.round(normalIdr * discountRate);
  const hasWebTech = items.some((p) => p.unitId === "webtech");
  const hasData = items.some((p) => p.unitId === "data");

  return {
    items,
    count,
    itemCount: items.length,
    discountRate,
    normalIdr,
    savingsIdr,
    finalIdr: normalIdr - savingsIdr,
    hasWebTech,
    hasData,
    hasWarranty: hasWebTech || hasData,
    warrantyLabel: getWarrantyLabel(hasWebTech, hasData),
  };
}

/** Teks ringkas untuk parameter `package` di /kontak & pesan WhatsApp. */
export function describeBundle(quote: BundleQuote, title?: string): string {
  const head = title ?? `Bundling ${quote.count} Layanan`;
  const list = quote.items.map((p) => p.name).join(" + ");
  const pct = Math.round(quote.discountRate * 100);
  return `${head}: ${list} | Total ${formatRupiah(quote.finalIdr)}${
    pct ? ` (hemat ${pct}% dari ${formatRupiah(quote.normalIdr)})` : ""
  }`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Matriks 26 kombinasi bundling (2, 3, 4, dan 5 layanan)
// ─────────────────────────────────────────────────────────────────────────────

export interface BundlePreset {
  id: string;
  size: 2 | 3 | 4 | 5;
  title: string;
  alias?: string;
  featured?: boolean;
  selection: BundleSelection;
}

const CATEGORY_ORDER: ServiceCategoryId[] = [
  "design",
  "webtech",
  "data",
  "media",
  "academy",
];

const BUNDLE_ALIASES: Record<string, string> = {
  "design+webtech": "Brand & Launchpad",
  "design+data": "Brand & Blueprint",
  "design+media": "Visual & Campaign",
  "design+academy": "Brand & AI Team",
  "webtech+data": "Web & Intelligence",
  "webtech+media": "Web & Traffic Growth",
  "webtech+academy": "Web & AI Ops",
  "data+media": "Data & Content",
  "data+academy": "Data & AI Enablement",
  "media+academy": "Content & AI Workflow",
  "design+webtech+media": "Growth Accelerator",
};

const FEATURED_BUNDLES = new Set([
  "design+webtech",
  "design+webtech+media",
  "webtech+data",
]);

function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [head, ...rest] = arr;
  return [
    ...combinations(rest, k - 1).map((c) => [head, ...c]),
    ...combinations(rest, k),
  ];
}

function buildPresets(size: 2 | 3 | 4): BundlePreset[] {
  return combinations(CATEGORY_ORDER, size).map((cats) => {
    const key = cats.join("+");
    const selection: BundleSelection = {};
    cats.forEach((c) => (selection[c] = [BASELINE_PACKAGE_IDS[c]]));
    return {
      id: `bundle-${key}`,
      size,
      title: cats.map((c) => getCategory(c).title).join(" + "),
      alias: BUNDLE_ALIASES[key],
      featured: FEATURED_BUNDLES.has(key),
      selection,
    };
  });
}

const ecosystemBase: BundleSelection = Object.fromEntries(
  CATEGORY_ORDER.map((c) => [c, [BASELINE_PACKAGE_IDS[c]]])
);

export const bundlePresets: Record<2 | 3 | 4 | 5, BundlePreset[]> = {
  2: buildPresets(2),
  3: buildPresets(3),
  4: buildPresets(4),
  5: [
    {
      id: "bundle-ecosystem-starter",
      size: 5,
      title: "Complete Ecosystem · Starter",
      alias: "Landing Page",
      featured: true,
      selection: { ...ecosystemBase, webtech: ["web-landing"] },
    },
    {
      id: "bundle-ecosystem-corporate",
      size: 5,
      title: "Complete Ecosystem · Corporate",
      alias: "Corporate Web 5–7 Hal",
      selection: { ...ecosystemBase, webtech: ["web-company"] },
    },
    {
      id: "bundle-ecosystem-pro",
      size: 5,
      title: "Complete Ecosystem · Pro",
      alias: "Custom Web App & Dashboard",
      selection: { ...ecosystemBase, webtech: ["web-app"] },
    },
  ],
};

export const allBundlePresets: BundlePreset[] = [
  ...bundlePresets[2],
  ...bundlePresets[3],
  ...bundlePresets[4],
  ...bundlePresets[5],
];

export function bundlePresetLabel(preset: BundlePreset): string {
  return preset.alias ? `${preset.title} (${preset.alias})` : preset.title;
}

/**
 * Katalog harga fixed-fee (paket satuan + 28 kartu bundling) untuk validasi
 * harga di server pembayaran dan formulir /order. Workshop Publik didaftarkan
 * lewat alurnya sendiri; skema bagi hasil tidak punya harga tetap.
 */
export function getFixedPriceCatalog(): Record<string, { price: number; label: string }> {
  const catalog: Record<string, { price: number; label: string }> = {};
  for (const p of allPricingPackages) {
    if (p.priceIdr !== undefined && !p.directOrderHref) {
      catalog[p.id] = { price: p.priceIdr, label: p.name };
    }
  }
  for (const preset of allBundlePresets) {
    catalog[preset.id] = {
      price: computeBundleQuote(preset.selection).finalIdr,
      label: `Bundling ${bundlePresetLabel(preset)}`,
    };
  }
  return catalog;
}

// ─────────────────────────────────────────────────────────────────────────────
// Sewa Terkelola (Akad Ijarah) — skema alternatif khusus KaryaKita WebTech.
// Sengaja TIDAK masuk allPricingPackages: tidak ikut hitungan "17 paket satuan",
// Bundle Builder, matriks bundling, maupun katalog harga pembayaran.
// Pemesanan lewat konsultasi WhatsApp resmi.
// ─────────────────────────────────────────────────────────────────────────────

export type RentalPeriod = "bulanan" | "tahunan";

export interface ManagedRentalPackage {
  id: string;
  name: string;
  badge?: string;
  /** Biaya setup awal, dibayar sekali di awal. */
  setupIdr: number;
  monthlyIdr: number;
  /** Tarif tahunan = 10× tarif bulanan (hemat 2 bulan). */
  yearlyIdr: number;
  /** Estimasi website tayang. */
  sla: string;
  features: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Enterprise & PT Custom Proposal: rentang indikatif, final lewat proposal.
// ─────────────────────────────────────────────────────────────────────────────

export const ENTERPRISE_PRICE_RANGE = "Rp15.000.000 – Rp30.000.000+";
export const ENTERPRISE_PRICE_SHORT = "Rp15 Jt";

export const RENTAL_YEARLY_BADGE = "Hemat 2 Bulan";

export const managedRentalPackages: ManagedRentalPackage[] = [
  {
    id: "sewa-landing",
    name: "Landing Page Terkelola",
    setupIdr: 700_000,
    monthlyIdr: 299_000,
    yearlyIdr: 2_990_000,
    sla: "5–7 Hari Kerja",
    features: [
      "1 halaman konversi (CRO) berbasis template modular KaryaKita",
      "Hosting cepat, SSL aktif, tombol WA & form prospek",
      "Maintenance & perbaikan bug selama masa sewa aktif",
      "Kuota 1x update teks/foto ringan per bulan",
      "Opsi alih ke Kepemilikan Penuh (Buyout) kapan saja",
    ],
  },
  {
    id: "sewa-corporate",
    name: "Corporate Website Terkelola",
    badge: "PALING DIMINATI",
    setupIdr: 1_100_000,
    monthlyIdr: 549_000,
    yearlyIdr: 5_490_000,
    sla: "7–10 Hari Kerja",
    features: [
      "5–7 halaman profil usaha & katalog + halaman admin (CMS)",
      "Domain Hostinger .id / .com, hosting & SSL termasuk dalam sewa",
      "Maintenance, backup & perbaikan bug selama masa sewa aktif",
      "Kuota 2x update konten ringan per bulan",
      "Opsi alih ke Kepemilikan Penuh (Buyout) kapan saja",
    ],
  },
  {
    id: "sewa-katalog-app",
    name: "Katalog / Web App Standar Terkelola",
    setupIdr: 1_800_000,
    monthlyIdr: 899_000,
    yearlyIdr: 8_990_000,
    sla: "10–14 Hari Kerja",
    features: [
      "Modul katalog atau dashboard standar KaryaKita (bukan custom berat dari nol)",
      "Domain Hostinger, hosting, Cloud Database Neon, SSL & monitoring uptime",
      "Maintenance & perbaikan bug selama masa sewa aktif",
      "Kuota 2x update ringan per bulan",
      "Opsi alih ke Kepemilikan Penuh (Buyout) kapan saja",
    ],
  },
];

/** Selisih 12× tarif bulanan dengan tarif tahunan. */
export function rentalYearlySavingsIdr(pkg: ManagedRentalPackage): number {
  return pkg.monthlyIdr * 12 - pkg.yearlyIdr;
}

/** Tarif aktif sesuai periode, mis. "Rp299.000/bulan". */
export function rentalPriceLabel(pkg: ManagedRentalPackage, period: RentalPeriod): string {
  return period === "bulanan"
    ? `${formatRupiah(pkg.monthlyIdr)}/bulan`
    : `${formatRupiah(pkg.yearlyIdr)}/tahun`;
}

/** Pesan WhatsApp otomatis untuk CTA kartu Sewa Terkelola. */
export function rentalWhatsAppMessage(pkg: ManagedRentalPackage, period: RentalPeriod): string {
  const periodLabel = period === "bulanan" ? "Bulanan" : "Tahunan";
  return `Halo KaryaKita, saya tertarik dengan skema Sewa Terkelola (Akad Ijarah) untuk paket ${pkg.name} (${periodLabel}: ${rentalPriceLabel(pkg, period)} + Setup ${formatRupiah(pkg.setupIdr)}). Boleh dibantu info alur mulainya?`;
}
