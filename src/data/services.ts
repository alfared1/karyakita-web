export interface ServiceLogoAsset {
  src: string;
  alt: string;
}

export const SERVICE_LOGO_MAP: Record<string, ServiceLogoAsset> = {
  design: {
    src: "/images/logos/service-design.png",
    alt: "Logo KaryaKita Design",
  },
  webtech: {
    src: "/images/logos/service-webtech.png",
    alt: "Logo KaryaKita WebTech",
  },
  data: {
    src: "/images/logos/service-assist-data.png",
    alt: "Logo KaryaKita Assist & Data",
  },
  media: {
    src: "/images/logos/service-media-affiliate.png",
    alt: "Logo KaryaKita Media & Affiliate",
  },
  academy: {
    src: "/images/logos/service-ai-academy.png",
    alt: "Logo KaryaKita AI Academy",
  },
  bundle: {
    src: "/images/logos/service-ecosystem.png",
    alt: "Logo KaryaKita Ecosystem Bundling",
  },
  kustom: {
    src: "/images/logos/service-ecosystem.png",
    alt: "Logo KaryaKita Penawaran Kustom",
  },
};

export function getServiceLogo(unitId: string): ServiceLogoAsset {
  return SERVICE_LOGO_MAP[unitId] ?? SERVICE_LOGO_MAP.kustom;
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  categoryLabel: string;
  priceStart: string;
  accentColor: string;
  logoPath: string;
  logoAlt: string;
  tagline: string;
  description: string;
  highlights: string[];
  recommendedFor: string;
  isFeatured?: boolean;
}

export const servicesCatalog: ServiceCatalogItem[] = [
  {
    id: "design",
    name: "KaryaKita Design",
    categoryLabel: "Brand Identity & UI/UX",
    priceStart: "Mulai Rp500rb",
    accentColor: "#7C3AED",
    logoPath: "/images/logos/service-design.png",
    logoAlt: "Logo KaryaKita Design",
    tagline: "Identitas visual yang berkarakter kuat dan antarmuka digital modern.",
    description:
      "Membangun wajah merek yang kredibel dan pengalaman pengguna yang intuitif. Cocok untuk bisnis baru maupun rebranding UMKM agar tampil lebih meyakinkan.",
    highlights: [
      "Desain Logo Vektor Orisinal & Brand Guideline PDF",
      "Desain Antarmuka Website & Aplikasi Responsif (Figma)",
      "Aset Visual Kampanye, Kemasan, & Pitch Deck Investor",
    ],
    recommendedFor: "UMKM berkembang, startup tahap awal, & rebranding produk",
  },
  {
    id: "webtech",
    name: "KaryaKita WebTech",
    categoryLabel: "Website & Platform Digital",
    priceStart: "Mulai Rp2 Jt",
    accentColor: "#0284C7",
    logoPath: "/images/logos/service-webtech.png",
    logoAlt: "Logo KaryaKita WebTech",
    tagline: "Rekayasa website Next.js super cepat, responsif, & sistem web kustom.",
    description:
      "Merancang landing page berkonversi tinggi hingga aplikasi web kustom dengan dashboard operasional dan integrasi database cloud modern.",
    highlights: [
      "Landing Page & Website Perusahaan Multi-Halaman",
      "Custom Web App, Portal Data, & Role-Based Dashboard",
      "SEO On-Page, Integrasi WhatsApp, & Cloud Hosting Aman",
    ],
    recommendedFor: "Bisnis jasa, ritel lokal, institusi pendidikan, & SaaS",
  },
  {
    id: "data",
    name: "KaryaKita Assist & Data",
    categoryLabel: "Analisis Bisnis & Data",
    priceStart: "Mulai Rp500rb",
    accentColor: "#0D9488",
    logoPath: "/images/logos/service-assist-data.png",
    logoAlt: "Logo KaryaKita Assist & Data",
    tagline: "Pengolahan data terstruktur, riset pasar, dan dokumentasi bisnis rapi.",
    description:
      "Mendukung keputusan strategis lewat pembersihan data mentah, uji statistik, penyusunan SOP operasional, hingga studi kelayakan bisnis.",
    highlights: [
      "Data Cleaning & Analisis Statistik (Excel / SPSS / Python)",
      "Penyusunan Executive Pitch Deck Investor & SOP Tim",
      "Studi Kelayakan Pasar & Proyeksi Keuangan Terukur",
    ],
    recommendedFor: "Pelaku usaha pencari pendanaan, peneliti, & manajemen UMKM",
  },
  {
    id: "media",
    name: "KaryaKita Media & Affiliate",
    categoryLabel: "Video & Pertumbuhan Organik",
    priceStart: "Mulai Rp150rb / Bagi Hasil",
    accentColor: "#EA580C",
    logoPath: "/images/logos/service-media-affiliate.png",
    logoAlt: "Logo KaryaKita Media & Affiliate",
    tagline: "Produksi video pendek berkonversi tinggi dan kemitraan co-selling.",
    description:
      "Menghidupkan pesan merek di TikTok, Instagram Reels, dan Shopee Video dengan hook persuasif serta jaringan afiliasi tanpa biaya stok klien.",
    highlights: [
      "Produksi Video Pendek Hook-Story-Offer (Full HD 9:16)",
      "Retainer 10 Video Terjadwal Bulanan + Riset Topik",
      "Program Dedicated Affiliate Co-Selling (Bagi Hasil 10%–25%)",
    ],
    recommendedFor: "Produk kuliner/F&B, ritel halal, & brand konsumen aktif",
  },
  {
    id: "academy",
    name: "KaryaKita AI Academy",
    categoryLabel: "Pelatihan AI Praktis",
    priceStart: "Rp25rb – Rp1,5 Jt",
    accentColor: "#0F4C3A",
    logoPath: "/images/logos/service-ai-academy.png",
    logoAlt: "Logo KaryaKita AI Academy",
    tagline: "Pelatihan kecerdasan buatan terapan berbasis studi kasus nyata.",
    description:
      "Membekali tim perusahaan, pendidik, mahasiswa, dan UMKM agar mahir mengotomasi pekerjaan harian memakai AI secara praktis dan beretika.",
    highlights: [
      "Workshop Publik Interaktif (Promo Batch 1 Rp25.000)",
      "In-House Corporate AI Training Khusus Tim Organisasi",
      "Executive AI Advisory 1-on-1 & Prompt Pack Siap Pakai",
    ],
    recommendedFor: "Mahasiswa, profesional, UMKM, & tim internal perusahaan",
    isFeatured: true,
  },
  {
    id: "kustom",
    name: "Penawaran Kustom",
    categoryLabel: "Kolaborasi B2B & Institusi",
    priceStart: "Enterprise Mulai Rp12 Jt",
    accentColor: "#B45309",
    logoPath: "/images/logos/service-ecosystem.png",
    logoAlt: "Logo KaryaKita Penawaran Kustom",
    tagline: "Solusi terpadu lintas keahlian yang disesuaikan target & anggaran Anda.",
    description:
      "Gabungan fleksibel antara desain merek, sistem website, pengolahan data, dan pelatihan tim internal dengan jadwal serta akad kerja transparan.",
    highlights: [
      "Pemetaan Kebutuhan & Demo Konsep Awal Sebelum Akad",
      "Kombinasi Fleksibel Antar-Spesialisasi Studio",
      "Skema DP 50% Adil, Zero Gharar, & Dukungan SLA Jelas",
    ],
    recommendedFor: "Institusi, yayasan, komunitas besar, & kemitraan jangka panjang",
  },
];
