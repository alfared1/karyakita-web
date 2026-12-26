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
  /** Teks alternatif gambar pratinjau; bawaan = judul proyek. */
  imageAlt?: string;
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
    imagePath: "/images/portfolio/si26-hub-v2.png",
    metrics: "42 mahasiswa aktif · Kas transparan & Presensi mandiri",
    techStack: ["Next.js", "Prisma", "Neon PostgreSQL", "Tailwind CSS"],
    accentColor: "#0D9488",
  },
  {
    // Portal live memakai data sekolah fiktif (SMA Nusantara Cendekia) sebagai demo — bukan klien berbayar.
    id: "edulms-sma",
    title: "EduLMS SMA",
    category: "Web Platform",
    categoryBadge: "Platform EduTech",
    tagline:
      "Sistem LMS & manajemen sekolah terpadu Kurikulum Merdeka (Fase E & F) dengan portal publik, presensi QR, CBT, dan e-Rapor.",
    description:
      "Platform Learning Management System (LMS) dan School Management System (SMS) siap implementasi (white-label) untuk jenjang SMA berbasis Kurikulum Merdeka. Mendukung 4 peran utama (Admin, Kepala Sekolah, Guru/Wali Kelas, dan Siswa) dengan portal sekolah publik, alur persetujuan Modul Ajar, presensi QR dinamis, ujian CBT terintegrasi, hingga penerbitan e-Rapor A4 terverifikasi QR. Portal live menggunakan data demonstrasi SMA Nusantara Cendekia.",
    liveUrl: "https://edulms-sma.vercel.app/",
    imagePath: "/images/portfolio/edulms-sma.webp",
    imageAlt: "Tampilan beranda EduLMS SMA — sistem LMS dan manajemen sekolah Kurikulum Merdeka",
    metrics: "Demo Live White-Label · 4 Peran RBAC, Kurikulum Merdeka Fase E–F & e-Rapor",
    techStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
    accentColor: "#0F4C3A",
  },
];
