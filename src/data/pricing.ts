export interface PricingPackage {
  id: string;
  unitId: string;
  unitName: string;
  name: string;
  badge?: string;
  originalPrice?: string;
  price: string;
  period: string;
  akad: string;
  sla: string;
  description: string;
  deliverables: string[];
  directOrderHref?: string;
}

export interface PricingGroup {
  id: string;
  title: string;
  subtitle: string;
  packages: PricingPackage[];
}

export const pricingGroups: PricingGroup[] = [
  {
    id: "design",
    title: "Design",
    subtitle: "Brand Identity & UI/UX Design Studio",
    packages: [
      {
        id: "design-starter",
        unitId: "design",
        unitName: "Design",
        name: "Starter Brand Asset",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp500.000",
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
      },
      {
        id: "design-corporate",
        unitId: "design",
        unitName: "Design",
        name: "Corporate Brand Guidelines",
        badge: "PALING DIMINATI",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp1.250.000",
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
      },
      {
        id: "design-uiux",
        unitId: "design",
        unitName: "Design",
        name: "UI/UX Prototype Studio",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp1.500.000",
        period: "/ proyek",
        sla: "SLA 10–14 Hari Kerja · 3x Revisi",
        description:
          "Desain antarmuka aplikasi web atau mobile modern di Figma yang siap diimplementasikan developer.",
        deliverables: [
          "Desain Antarmuka Figma Responsif (Mobile & Desktop)",
          "Interactive Clickable Prototype & User Flow",
          "Design Token & Component Library (Atoms-Molecules)",
          "Developer Handover File & Asset Export",
        ],
      },
    ],
  },
  {
    id: "webtech",
    title: "WebTech",
    subtitle: "Custom Web Engineering & Scalable Platforms",
    packages: [
      {
        id: "web-landing",
        unitId: "webtech",
        unitName: "WebTech",
        name: "High-Converting Landing Page",
        badge: "REKOMENDASI SCALE-UP",
        akad: "Akad Ijarah bi al-'Amal (DP 50%)",
        price: "Rp1.250.000",
        period: "/ proyek",
        sla: "SLA 7–10 Hari Kerja · Garansi Bug 30 Hari",
        description:
          "Landing page modern berbasis Next.js & Tailwind CSS, super cepat di ponsel dan teroptimasi konversi.",
        deliverables: [
          "1 Halaman Panjang Teroptimasi Konversi (CRO)",
          "Integrasi Tombol WhatsApp & Formulir Prospek",
          "Mobile-First, SEO On-Page, & Skor Kecepatan Tinggi",
          "Gratis Hosting Vercel & Sertifikat SSL Resmi",
        ],
      },
      {
        id: "web-company",
        unitId: "webtech",
        unitName: "WebTech",
        name: "Modern Corporate Website",
        akad: "Akad Ijarah bi al-'Amal (DP 50%)",
        price: "Rp2.500.000",
        period: "/ proyek",
        sla: "SLA 14–21 Hari Kerja · Pendampingan CMS",
        description:
          "Website multi-halaman lengkap untuk membangun otoritas bisnis di mata klien korporat dan mitra.",
        deliverables: [
          "5–7 Halaman Resmi (Home, About, Layanan, Portofolio, Kontak)",
          "Panel CMS Pengelolaan Konten Mandiri",
          "Setup Email Domain Bisnis Resmi (misal: halo@namabisnis.id)",
          "Gratis Domain Resmi 1 Tahun (.id / .com)",
        ],
      },
      {
        id: "web-app",
        unitId: "webtech",
        unitName: "WebTech",
        name: "Custom Web App & Dashboard",
        akad: "Akad Ijarah bi al-'Amal (DP 50%)",
        price: "Rp3.500.000",
        period: "/ sistem (mulai dari)",
        sla: "SLA 21–30 Hari Kerja · Sesuai Scope Fitur",
        description:
          "Sistem informasi berbasis web kustom: dashboard operasional, otomasi data, dan portal internal.",
        deliverables: [
          "Arsitektur Web App Kustom (Next.js App Router)",
          "Dashboard Internal & Role-Based Authentication",
          "Integrasi Database Cloud (Neon PostgreSQL / Supabase)",
          "Full Source Code & Dokumentasi Teknis Sistem",
        ],
      },
    ],
  },
  {
    id: "data",
    title: "Assist & Data",
    subtitle: "Technical Assistance & Business Documentation",
    packages: [
      {
        id: "data-analysis",
        unitId: "data",
        unitName: "Assist & Data",
        name: "Data Cleaning & Statistical Analysis",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp250.000",
        period: "/ modul (mulai dari)",
        sla: "SLA 2–4 Hari Kerja · 2x Revisi",
        description:
          "Pengolahan dan pembersihan data mentah bisnis menjadi visualisasi insight yang mudah dipahami.",
        deliverables: [
          "Pembersihan Data Mentah (Data Cleaning & Wrangling)",
          "Uji Statistik Deskriptif & Inferensial (Excel/SPSS/Python)",
          "Visualisasi Grafik Tren Bisnis Siap Presentasi",
          "Ringkasan Temuan Eksekutif (.pdf)",
        ],
      },
      {
        id: "data-pitchdeck",
        unitId: "data",
        unitName: "Assist & Data",
        name: "Executive Pitch Deck & SOP",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp500.000",
        period: "/ dokumen",
        sla: "SLA 4–7 Hari Kerja · 2x Revisi",
        description:
          "Penyusunan slide presentasi bisnis investor berstandar venture studio atau dokumen SOP operasional.",
        deliverables: [
          "10–15 Slide Pitch Deck Investor Berstruktur Logis",
          "Penyusunan Dokumen SOP Alur Bisnis / Modul Sistem",
          "Desain Visual Presentasi Profesional (.pptx & .pdf)",
          "Format Siap Cetak dan Siap Presentasi",
        ],
      },
      {
        id: "data-feasibility",
        unitId: "data",
        unitName: "Assist & Data",
        name: "Feasibility Study & Market Research",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp1.000.000",
        period: "/ laporan",
        sla: "SLA 7–12 Hari Kerja · Diskusi Pendampingan",
        description:
          "Riset pasar mendalam dan analisis kelayakan komersial untuk validasi produk baru sebelum rilis.",
        deliverables: [
          "Laporan Riset Pasar & Pemetaan Kompetitor Indonesia",
          "Analisis SWOT-TOWS & 5 Kekuatan Porter",
          "Model Proyeksi Keuangan & Perhitungan BEP",
          "Dokumen Lengkap 20–30 Halaman Standar Akademik/Industri",
        ],
      },
    ],
  },
  {
    id: "media",
    title: "Media & Affiliate",
    subtitle: "Performance Video Production & Growth Network",
    packages: [
      {
        id: "media-single",
        unitId: "media",
        unitName: "Media & Affiliate",
        name: "Single Performance Video",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp150.000",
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
      },
      {
        id: "media-retainer",
        unitId: "media",
        unitName: "Media & Affiliate",
        name: "Monthly Growth (10 Video)",
        badge: "PALING EFISIEN",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp1.250.000",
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
      },
    ],
  },
  {
    id: "academy",
    title: "AI Academy",
    subtitle: "Corporate AI Academy & Executive Enablement",
    packages: [
      {
        id: "academy-batch1",
        unitId: "academy",
        unitName: "AI Academy",
        name: "Workshop Publik AI One-to-Many",
        badge: "DISKON BATCH 1",
        akad: "Akad Ijarah (Upah Edukasi)",
        originalPrice: "Rp75.000",
        price: "Rp25.000",
        period: "/ peserta (lunas di muka)",
        sla: "Batch 1 · Terbatas 30 Kursi",
        description:
          "Sesi live praktik interaktif menguasai prompt engineering praktis untuk efisiensi kerja harian.",
        deliverables: [
          "1 Sesi Live Praktik Hands-On (2,5 Jam via Google Meet)",
          "Akses Rekaman Video Kelas Sepuasnya",
          "Template Prompt Pack Siap Pakai KaryaKita",
          "E-Sertifikat Resmi Terverifikasi KaryaKita AI Academy",
        ],
        directOrderHref: "/daftar/ai-academy",
      },
      {
        id: "academy-corporate",
        unitId: "academy",
        unitName: "AI Academy",
        name: "In-House Corporate AI Training",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp1.500.000",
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
      },
      {
        id: "academy-advisory",
        unitId: "academy",
        unitName: "AI Academy",
        name: "Executive AI Advisory (1-on-1)",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp750.000",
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
      },
    ],
  },
  {
    id: "bundle",
    title: "Ecosystem Bundling",
    subtitle: "Solusi Terpadu Venture Transformation — Hemat Hingga Rp1.250.000",
    packages: [
      {
        id: "bundle-launchpad",
        unitId: "bundle",
        unitName: "Ecosystem Bundling",
        name: "Paket 'Digital Launchpad'",
        badge: "HEMAT RP500.000",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp2.500.000",
        period: "/ paket terpadu",
        sla: "SLA 14 Hari Kerja · DP 50%",
        description:
          "Kombinasi identitas merek profesional dan landing page berkonversi tinggi untuk peluncuran bisnis baru.",
        deliverables: [
          "Design: Full Brand Identity Guidelines + Aset Lengkap",
          "WebTech: High-Converting Landing Page di Next.js",
          "Gratis Domain Resmi 1 Tahun & Hosting Vercel",
          "Integrasi WhatsApp Chatbot & Analitik Penjualan",
        ],
      },
      {
        id: "bundle-fullstack",
        unitId: "bundle",
        unitName: "Ecosystem Bundling",
        name: "Paket 'Full Venture Transformation'",
        badge: "PALING KOMPLIT",
        akad: "Akad Ijarah bi al-'Amal",
        price: "Rp4.500.000",
        period: "/ paket lengkap",
        sla: "SLA 30 Hari Kerja · DP 50%",
        description:
          "Transformasi digital ujung-ke-ujung: branding, web sistem, 10 konten video iklan, dan pelatihan AI tim.",
        deliverables: [
          "Design: Corporate Brand Identity Book Lengkap",
          "WebTech: Custom Multi-Page Website + Sistem Database",
          "Media: 10 Video Iklan Komersial Siap Posting",
          "AI Academy: 1 Sesi Pelatihan In-House AI untuk Tim Klien",
        ],
      },
    ],
  },
];

export const allPricingPackages: PricingPackage[] = pricingGroups.flatMap(
  (group) => group.packages
);
