export type PortfolioCategory = "AI & PWA" | "Web Platform";

export interface PortfolioItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  categoryBadge: string;
  tagline: string;
  description: string;
  liveUrl: string;
  imagePath?: string;
  metrics: string;
  techStack: string[];
  accentColor: string;
}

export const portfolioData: PortfolioItem[] = [
  {
    id: "larisin",
    title: "Larisin",
    category: "AI & PWA",
    categoryBadge: "Produk Unggulan",
    tagline:
      "Platform PWA berbasis AI penyelamatan surplus makanan untuk warung makan lokal dan mahasiswa.",
    description:
      "Menghubungkan pelaku UMKM kuliner dengan mahasiswa sekitar kampus lewat rekomendasi harga diskon dinamis dan peta radius pengambilan kurang dari 2 km.",
    liveUrl: "https://larisin-id.vercel.app/",
    imagePath: "/images/portfolio/larisin-pwa.png",
    metrics: "Survei validasi 50 mahasiswa Bogor · Radius pickup <1 km",
    techStack: ["Next.js PWA", "PostGIS", "AI Assistant", "Dynamic Pricing"],
    accentColor: "#0F4C3A",
  },
  {
    id: "karyakita-hub",
    title: "KaryaKita Hub v2.0",
    category: "Web Platform",
    categoryBadge: "Internal Studio OS",
    tagline:
      "Dashboard operasional internal bergaya Apple untuk mengatur tugas, bukti kerja, keuangan, & Monev.",
    description:
      "Aplikasi operasi venture studio yang mengelola Papan Tugas Split Screen, gerbang bukti Google Drive, keuangan Maker-Checker syariah, dan Laporan Monev 7 co-founder.",
    liveUrl: "https://karyakita-hub.vercel.app/",
    imagePath: "/images/portfolio/karyakita-hub-v2.png",
    metrics: "Transparansi 7 Co-Founder · Mode Ujian H-7 UTS/UAS",
    techStack: ["Next.js App Router", "Prisma", "PostgreSQL", "Auth.js"],
    accentColor: "#0284C7",
  },
  {
    id: "si26-hub",
    title: "SI.26 Class Information Hub",
    category: "Web Platform",
    categoryBadge: "Portal Akademik",
    tagline:
      "Portal informasi kelas, matriks kas 41 mahasiswa, dan presensi mandiri STMIK Tazkia.",
    description:
      "Sistem informasi resmi kelas Sistem Informasi 2026 STMIK Tazkia untuk mengelola pencatatan uang kas transparan, presensi mandiri berbasis NIM, serta pengingat tugas.",
    liveUrl: "https://hub-si26.vercel.app/",
    imagePath: "/images/portfolio/si26-hub.webp",
    metrics: "Matriks kas 41 mahasiswa · Presensi mandiri berbasis NIM",
    techStack: ["Next.js", "Prisma", "Neon PostgreSQL", "Tailwind CSS"],
    accentColor: "#0D9488",
  },
];
