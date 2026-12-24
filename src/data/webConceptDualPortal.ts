// Studio Konsep Web — Tipe ke-6 "Web Publik + Hub Internal (Dual-Portal)".
// 6 Blueprint alur kerja: susunan kartu Web Publik, modul Hub, KPI, dan simulasi berbeda per tupoksi.
// Lapis 1: dipilih otomatis dari bidang usaha. Lapis 2: klien bisa memilih manual (state.dualBlueprint).

import { CUSTOM_PRESET_ID, type SceneId } from "./webConceptPresets";

export type DualBlueprintId =
  | "yayasan-transparansi"
  | "pendidikan-ppdb"
  | "klinik-booking"
  | "fnb-operasional"
  | "retail-katalog"
  | "jasa-proyek-korporasi";

export interface DualArticle {
  id: string;
  title: string;
  tag: string;
  meta: string;
  scene: SceneId;
  /** Terbit sejak awal; selain itu masih Draft di Hub. */
  published: boolean;
}

export interface DualBlueprint {
  id: DualBlueprintId;
  /** Nama lengkap, mis. "Yayasan, Zakat & Masjid". */
  name: string;
  /** Label chip pemilih. */
  short: string;
  /** 4 tahap alur kerja. */
  flow: [string, string, string, string];
  /** Rincian modul untuk PDF & ringkasan. */
  publicModules: string[];
  hubModules: string[];
  /** Nama Hub di bilah atas pratinjau. */
  hubName: string;
  /** Label akses QRIS, mis. "RBAC Ketua/Bendahara". */
  rbac: string;
  roleFinance: string;
  roleOwner: string;
  /** Peran lain yang tidak boleh mengubah QRIS. */
  roleStaff: string;
  qrisModuleTitle: string;
  editorTitle: string;
  publishLabel: string;
  articlesEyebrow: string;
  articlesTitle: string;
  articles: DualArticle[];
  qrisEyebrow: string;
  qrisTitle: string;
  qrisLead: string;
  qrisNote: string;
  qrisCta: string;
  accountLabel: string;
}

export const DUAL_BLUEPRINTS: DualBlueprint[] = [
  {
    id: "yayasan-transparansi",
    name: "Yayasan, Zakat & Masjid",
    short: "Yayasan & Zakat",
    flow: ["Penghimpunan", "Verifikasi", "Penyaluran", "Transparansi"],
    publicModules: [
      "Program & Progress Bar Donasi (target vs terkumpul, tersinkron dari Hub)",
      "Berita Kegiatan & Laporan Penyaluran Transparan",
      "QRIS Donasi / Wakaf Resmi (0% biaya admin, update mandiri dari Hub)",
    ],
    hubModules: [
      "Kelola Kampanye & Realisasi Dana (Update Realisasi → progress bar web ikut naik)",
      "Redaksi Berita & Log Penyaluran (Draft/Terbit + Terbitkan ke Web)",
      "Pengaturan QRIS Donasi & Rekening (RBAC Ketua/Bendahara, cek nama merchant, Audit Log)",
    ],
    hubName: "Hub Pengurus",
    rbac: "RBAC Ketua/Bendahara",
    roleFinance: "Bendahara",
    roleOwner: "Ketua",
    roleStaff: "Relawan",
    qrisModuleTitle: "Pengaturan QRIS Donasi & Rekening",
    editorTitle: "Redaksi Berita & Log Penyaluran",
    publishLabel: "Terbitkan ke Web",
    articlesEyebrow: "Berita Kegiatan & Laporan Penyaluran",
    articlesTitle: "Kabar terbaru dari lapangan",
    articles: [
      { id: "a1", title: "Santunan 120 anak yatim di {kota}", tag: "Kegiatan", meta: "2 hari lalu", scene: "berbagi", published: true },
      { id: "a2", title: "Laporan penyaluran zakat bulan ini", tag: "Laporan", meta: "5 hari lalu", scene: "masjid", published: true },
      { id: "a3", title: "Log penyaluran paket sembako pekan ini", tag: "Log Penyaluran", meta: "Draft", scene: "buku", published: false },
    ],
    qrisEyebrow: "QRIS Donasi / Wakaf Resmi",
    qrisTitle: "Salurkan donasi lewat satu QRIS resmi",
    qrisLead: "Pindai dari aplikasi bank atau e-wallet mana pun. Pastikan nama merchant sesuai nama lembaga sebelum berdonasi.",
    qrisNote: "0% biaya admin · Update mandiri dari Hub",
    qrisCta: "Konfirmasi Donasi via WhatsApp",
    accountLabel: "Rekening donasi resmi (contoh)",
  },
  {
    id: "pendidikan-ppdb",
    name: "Sekolah, Pesantren & Bimbel",
    short: "Sekolah & PPDB",
    flow: ["Informasi & PPDB", "Verifikasi Pendaftar", "Pengumuman", "Pembayaran Resmi"],
    publicModules: [
      "Banner Status & Alur PPDB / Pendaftaran Aktif (kuota tersedia + tombol daftar)",
      "Portal Berita Sekolah & Agenda Akademik",
      "QRIS Pembayaran Resmi (biaya pendaftaran/SPP) + rekening resmi lembaga",
    ],
    hubModules: [
      "Antrean Verifikasi Pendaftar PPDB (Verifikasi → kuota di web ikut berkurang)",
      "Editor Berita & Agenda Akademik (Terbitkan Pengumuman)",
      "Pengaturan QRIS Bendahara & Tugas Panitia (RBAC Bendahara, Audit Log, KPI pendaftar)",
    ],
    hubName: "Hub Sekolah",
    rbac: "RBAC Bendahara",
    roleFinance: "Bendahara",
    roleOwner: "Kepala Sekolah",
    roleStaff: "Panitia PPDB",
    qrisModuleTitle: "Pengaturan QRIS Bendahara & Tugas Panitia",
    editorTitle: "Editor Berita & Agenda Akademik",
    publishLabel: "Terbitkan Pengumuman",
    articlesEyebrow: "Portal Berita Sekolah & Agenda Akademik",
    articlesTitle: "Berita & pengumuman terbaru",
    articles: [
      { id: "a1", title: "Siswa {nama} juara lomba sains tingkat kota", tag: "Prestasi", meta: "3 hari lalu", scene: "buku", published: true },
      { id: "a2", title: "Agenda ujian akhir semester & libur", tag: "Agenda", meta: "1 minggu lalu", scene: "kelas", published: true },
      { id: "a3", title: "Pengumuman hasil seleksi PPDB gelombang 1", tag: "Pengumuman", meta: "Draft", scene: "pilar", published: false },
    ],
    qrisEyebrow: "QRIS Pembayaran Resmi",
    qrisTitle: "Bayar pendaftaran & SPP lewat QRIS resmi",
    qrisLead: "Satu QRIS resmi untuk biaya pendaftaran, SPP, dan kegiatan. Cek nama merchant sebelum membayar.",
    qrisNote: "0% biaya admin · Dikelola Bendahara dari Hub",
    qrisCta: "Konfirmasi Pembayaran via WhatsApp",
    accountLabel: "Rekening resmi lembaga (contoh)",
  },
  {
    id: "klinik-booking",
    name: "Klinik, Kesehatan & Layanan Janji Temu",
    short: "Klinik & Janji Temu",
    flow: ["Jadwal Praktik", "Reservasi Pasien/Klien", "Konfirmasi", "Pembayaran"],
    publicModules: [
      "Jadwal Praktik & Slot Tersedia Hari Ini (status slot live dari Hub) + Buat Janji",
      "Artikel Edukasi & Tips Layanan",
      "QRIS Pembayaran Layanan Resmi (0% biaya admin)",
    ],
    hubModules: [
      "Kontrol Jadwal & Kuota Slot Harian (toggle Buka / Penuh)",
      "Antrean Konfirmasi Booking (Konfirmasi Jadwal)",
      "Pengaturan QRIS Kasir & Editor Artikel (RBAC Admin/Keuangan, Audit Log)",
    ],
    hubName: "Hub Layanan",
    rbac: "RBAC Admin/Keuangan",
    roleFinance: "Keuangan",
    roleOwner: "Admin Klinik",
    roleStaff: "Resepsionis",
    qrisModuleTitle: "Pengaturan QRIS Kasir & Editor Artikel",
    editorTitle: "Editor Artikel Edukasi",
    publishLabel: "Terbitkan ke Web",
    articlesEyebrow: "Artikel Edukasi & Tips Layanan",
    articlesTitle: "Tips sehat dari tim kami",
    articles: [
      { id: "a1", title: "5 tanda Anda perlu periksa rutin", tag: "Edukasi", meta: "2 hari lalu", scene: "periksa", published: true },
      { id: "a2", title: "Persiapan sebelum datang ke {nama}", tag: "Tips", meta: "6 hari lalu", scene: "klinik", published: true },
      { id: "a3", title: "Jadwal layanan selama libur akhir tahun", tag: "Info", meta: "Draft", scene: "kantor", published: false },
    ],
    qrisEyebrow: "QRIS Pembayaran Layanan Resmi",
    qrisTitle: "Bayar layanan cepat di kasir atau dari rumah",
    qrisLead: "Pindai QRIS resmi setelah jadwal dikonfirmasi. Pastikan nama merchant sesuai sebelum membayar.",
    qrisNote: "0% biaya admin · Diperbarui dari Hub",
    qrisCta: "Konfirmasi Janji via WhatsApp",
    accountLabel: "Rekening resmi (contoh)",
  },
  {
    id: "fnb-operasional",
    name: "F&B, Kafe & Katering",
    short: "F&B & Kafe",
    flow: ["Update Menu & Promo", "Pesanan/Reservasi", "Operasional Shift", "Kasir"],
    publicModules: [
      "Menu Digital & Status Ketersediaan (Tersedia/Habis sinkron dari Hub) + Banner Promo Hari Ini",
      "Cerita Menu / Artikel Kuliner + Pesan / Reservasi via WA",
      "QRIS Pembayaran Kasir Resmi",
    ],
    hubModules: [
      "Kontrol Menu & Toggle Stok Cepat (Tersedia ↔ Habis langsung tampil di web)",
      "Kelola Promo Harian & Tugas Shift (progres persiapan dapur)",
      "Pengaturan QRIS Kasir & Rekening (RBAC Owner/Kasir, Audit Log)",
    ],
    hubName: "Hub Operasional",
    rbac: "RBAC Owner/Kasir",
    roleFinance: "Kasir",
    roleOwner: "Owner",
    roleStaff: "Tim Dapur",
    qrisModuleTitle: "Pengaturan QRIS Kasir & Rekening",
    editorTitle: "Cerita Menu",
    publishLabel: "Terbitkan ke Web",
    articlesEyebrow: "Cerita Menu & Artikel Kuliner",
    articlesTitle: "Cerita di balik dapur kami",
    articles: [
      { id: "a1", title: "Rahasia sambal racikan dapur {nama}", tag: "Cerita Menu", meta: "3 hari lalu", scene: "dapur", published: true },
      { id: "a2", title: "Paket katering kantor untuk acara akhir tahun", tag: "Katering", meta: "1 minggu lalu", scene: "hidangan", published: true },
      { id: "a3", title: "Menu musiman baru minggu depan", tag: "Menu Baru", meta: "Draft", scene: "kopi", published: false },
    ],
    qrisEyebrow: "QRIS Pembayaran Kasir Resmi",
    qrisTitle: "Bayar di meja atau saat ambil pesanan",
    qrisLead: "Satu QRIS resmi untuk dine-in, takeaway, dan katering. Cek nama merchant sebelum membayar.",
    qrisNote: "0% biaya admin · Diperbarui dari Hub",
    qrisCta: "Pesan / Reservasi via WhatsApp",
    accountLabel: "Rekening resmi (contoh)",
  },
  {
    id: "retail-katalog",
    name: "UMKM, Toko Retail & Produk Fisik",
    short: "Toko & Katalog",
    flow: ["Katalog & Stok", "Pesanan Masuk", "Pengiriman", "Pembukuan"],
    publicModules: [
      "Katalog Produk, Harga & Stok Ringkas + Koleksi Promo",
      "Artikel Panduan Produk / Tips + Order via WA",
      "QRIS Pembayaran Resmi & Rekening Toko",
    ],
    hubModules: [
      "Manajemen Katalog & Update Harga/Stok (Sinkronkan Katalog)",
      "Pelacakan Status Pesanan (Diproses → Dikirim) + KPI omzet",
      "Pengaturan QRIS Toko & Editor Artikel (RBAC Owner/Keuangan, Audit Log)",
    ],
    hubName: "Hub Toko",
    rbac: "RBAC Owner/Keuangan",
    roleFinance: "Keuangan",
    roleOwner: "Owner",
    roleStaff: "Admin Gudang",
    qrisModuleTitle: "Pengaturan QRIS Toko & Editor Artikel",
    editorTitle: "Editor Artikel Panduan",
    publishLabel: "Terbitkan ke Web",
    articlesEyebrow: "Artikel Panduan Produk & Tips",
    articlesTitle: "Panduan memilih produk",
    articles: [
      { id: "a1", title: "Cara memilih ukuran yang pas", tag: "Panduan", meta: "4 hari lalu", scene: "baju", published: true },
      { id: "a2", title: "Tips merawat produk agar awet", tag: "Tips", meta: "1 minggu lalu", scene: "tas", published: true },
      { id: "a3", title: "Koleksi baru tiba akhir pekan ini", tag: "Koleksi", meta: "Draft", scene: "sepatu", published: false },
    ],
    qrisEyebrow: "QRIS Pembayaran Resmi",
    qrisTitle: "Bayar pesanan lewat QRIS resmi toko",
    qrisLead: "Setelah order via WhatsApp, bayar dengan QRIS atau transfer ke rekening toko. Cek nama merchant dulu.",
    qrisNote: "0% biaya admin · Diperbarui dari Hub",
    qrisCta: "Order via WhatsApp",
    accountLabel: "Rekening toko resmi (contoh)",
  },
  {
    id: "jasa-proyek-korporasi",
    name: "Jasa Profesional, Agensi, Properti & Korporasi",
    short: "Jasa & Korporasi",
    flow: ["Portofolio & Penawaran", "Prospek Klien", "Eksekusi Proyek", "Invoicing"],
    publicModules: [
      "Portofolio Studi Kasus & Daftar Paket Layanan",
      "Newsroom Artikel Resmi (terbit otomatis dari Hub)",
      "QRIS & Rekening Pembayaran DP/Termin Resmi",
    ],
    hubModules: [
      "Pipeline Prospek Klien (Lead → Deal) & Papan Tugas Tim (Tandai Selesai)",
      "Editor Artikel Newsroom & Portofolio (Terbitkan ke Web)",
      "Pengaturan QRIS & Rekening Perusahaan (RBAC Pimpinan/Keuangan, Audit Log)",
    ],
    hubName: "Hub Internal",
    rbac: "RBAC Pimpinan/Keuangan",
    roleFinance: "Keuangan",
    roleOwner: "Pimpinan",
    roleStaff: "Tim Proyek",
    qrisModuleTitle: "Pengaturan QRIS & Rekening Perusahaan",
    editorTitle: "Editor Artikel Newsroom & Portofolio",
    publishLabel: "Terbitkan ke Web",
    articlesEyebrow: "Newsroom Artikel Resmi",
    articlesTitle: "Artikel & kabar terbaru",
    articles: [
      { id: "a1", title: "{nama} menuntaskan proyek strategis di {kota}", tag: "Kabar", meta: "2 hari lalu", scene: "proyek", published: true },
      { id: "a2", title: "Panduan memilih mitra {bidang} yang tepat", tag: "Artikel", meta: "6 hari lalu", scene: "kantor", published: true },
      { id: "a3", title: "Studi kasus: efisiensi operasional klien korporat", tag: "Studi Kasus", meta: "Draft", scene: "gudang", published: false },
    ],
    qrisEyebrow: "QRIS & Rekening DP/Termin Resmi",
    qrisTitle: "Pembayaran DP & termin lewat kanal resmi",
    qrisLead: "Gunakan QRIS atau rekening perusahaan untuk DP dan termin proyek. Invoice resmi dikirim tim keuangan.",
    qrisNote: "0% biaya admin · Diperbarui dari Hub",
    qrisCta: "Minta Penawaran via WhatsApp",
    accountLabel: "Rekening perusahaan resmi (contoh)",
  },
];

export const DEFAULT_DUAL_BLUEPRINT: DualBlueprintId = "jasa-proyek-korporasi";

export function getDualBlueprint(id: DualBlueprintId): DualBlueprint {
  return DUAL_BLUEPRINTS.find((b) => b.id === id) ?? DUAL_BLUEPRINTS[DUAL_BLUEPRINTS.length - 1];
}

const PRESET_BLUEPRINT: Record<string, DualBlueprintId> = {
  sosial: "yayasan-transparansi",
  edukasi: "pendidikan-ppdb",
  klinik: "klinik-booking",
  kuliner: "fnb-operasional",
  ritel: "retail-katalog",
};

/** Kata kunci bidang kustom → blueprint (dicek berurutan). */
const CUSTOM_KEYWORDS: [DualBlueprintId, string[]][] = [
  ["yayasan-transparansi", ["yayasan", "masjid", "musala", "mushola", "zakat", "wakaf", "infak", "sedekah", "sosial", "panti", "lazis", "nirlaba", "dakwah", "amal"]],
  ["pendidikan-ppdb", ["sekolah", "pesantren", "pondok", "kampus", "madrasah", "universitas", "kursus", "bimbel", "pelatihan", "akademi", "tpq", "paud", "pendidikan"]],
  ["klinik-booking", ["klinik", "dokter", "apotek", "fisioterapi", "salon", "barber", "spa", "dental", "gigi", "bidan", "terapi", "reservasi", "janji"]],
  ["fnb-operasional", ["restoran", "resto", "kafe", "cafe", "kopi", "katering", "catering", "bakery", "roti", "kuliner", "warung", "kedai", "makanan", "minuman"]],
  ["retail-katalog", ["toko", "retail", "fashion", "butik", "umkm", "produk", "elektronik", "kosmetik", "skincare", "agribisnis", "grosir", "online shop", "laundry"]],
];

/** Lapis 1: blueprint otomatis dari bidang usaha (kustom dibaca dari nama bidangnya). */
export function autoDualBlueprint(presetId: string, customField = ""): DualBlueprintId {
  if (PRESET_BLUEPRINT[presetId]) return PRESET_BLUEPRINT[presetId];
  if (presetId === CUSTOM_PRESET_ID) {
    const field = customField.toLowerCase();
    const hit = CUSTOM_KEYWORDS.find(([, words]) => words.some((w) => field.includes(w)));
    if (hit) return hit[0];
  }
  return DEFAULT_DUAL_BLUEPRINT;
}

/** Blueprint aktif: pilihan manual klien, atau otomatis dari bidang usaha. */
export function activeDualBlueprint(state: { presetId: string; customField: string; dualBlueprint: DualBlueprintId | null }): DualBlueprint {
  return getDualBlueprint(state.dualBlueprint ?? autoDualBlueprint(state.presetId, state.customField));
}

export function dualBlueprintFlow(bp: DualBlueprint): string {
  return bp.flow.join(" → ");
}
