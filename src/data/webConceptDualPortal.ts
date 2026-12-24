// Studio Konsep Web — Tipe ke-6 "Web Publik + Hub Internal (Dual-Portal)".
// Istilah pratinjau menyesuaikan bidang usaha: yayasan/sosial, pendidikan, atau bisnis umum.

import { CUSTOM_PRESET_ID, type SceneId } from "./webConceptPresets";

export type DualPortalGroup = "yayasan" | "pendidikan" | "bisnis";

/** 4 kapabilitas inti yang dicetak di PDF & ringkasan WhatsApp. */
export const DUAL_PORTAL_CAPABILITIES: { title: string; desc: string }[] = [
  {
    title: "Sinkronisasi Artikel/Berita dari Hub ke Web Publik",
    desc: "Tim menulis di Hub, sekali klik Terbitkan langsung tampil di website.",
  },
  {
    title: "Manajemen & Ganti QRIS Mandiri dengan Cek Nama Merchant & Audit Log",
    desc: "QRIS dan rekening resmi bisa diganti sewaktu-waktu; setiap perubahan tercatat.",
  },
  {
    title: "Kontrol Akses Pimpinan/Bendahara/Tim",
    desc: "Hak akses berbasis peran (RBAC) sehingga data keuangan hanya dibuka pihak berwenang.",
  },
  {
    title: "Ringkasan Transparansi & Tugas Internal",
    desc: "Angka kunci dan papan tugas tim dalam satu dashboard internal.",
  },
];

const YAYASAN_WORDS = ["yayasan", "masjid", "musala", "mushola", "zakat", "wakaf", "infak", "sedekah", "sosial", "panti", "lazis", "baznas", "dakwah", "amal"];
const PENDIDIKAN_WORDS = ["sekolah", "pesantren", "pondok", "kampus", "madrasah", "universitas", "kursus", "bimbel", "akademi", "tpa", "tpq", "paud", "sd ", "smp", "sma", "smk", "pendidikan"];

/** Kelompok istilah dari bidang usaha; bidang kustom dibaca dari nama bidang yang diketik klien. */
export function dualPortalGroup(presetId: string, customField = ""): DualPortalGroup {
  if (presetId === "sosial") return "yayasan";
  if (presetId === "edukasi") return "pendidikan";
  if (presetId === CUSTOM_PRESET_ID) {
    const field = ` ${customField.toLowerCase()} `;
    if (YAYASAN_WORDS.some((w) => field.includes(w))) return "yayasan";
    if (PENDIDIKAN_WORDS.some((w) => field.includes(w))) return "pendidikan";
  }
  return "bisnis";
}

export interface DualPortalArticle {
  id: string;
  title: string;
  tag: string;
  meta: string;
  scene: SceneId;
  /** Terbit sejak awal; selain itu masih Draft di Hub. */
  published: boolean;
}

export interface DualPortalCopy {
  group: DualPortalGroup;
  /** Sisi publik */
  publicNav: string[];
  articlesEyebrow: string;
  articlesTitle: string;
  paymentEyebrow: string;
  paymentTitle: string;
  paymentLead: string;
  paymentCta: string;
  profileEyebrow: string;
  profileTitle: string;
  profilePoints: [string, string][];
  /** Sisi Hub */
  hubName: string;
  editorTitle: string;
  qrisTitle: string;
  rbacTag: string;
  roleOwner: string;
  roleFinance: string;
  summaryTitle: string;
  kpis: [string, string][];
  tasks: { title: string; owner: string; pct: number }[];
  articles: DualPortalArticle[];
}

const COPY: Record<DualPortalGroup, Omit<DualPortalCopy, "group">> = {
  yayasan: {
    publicNav: ["Program", "Berita", "Laporan", "Donasi"],
    articlesEyebrow: "Berita Kegiatan & Program",
    articlesTitle: "Kabar terbaru dari lapangan",
    paymentEyebrow: "QRIS Donasi / Wakaf Resmi",
    paymentTitle: "Salurkan donasi lewat satu QRIS resmi",
    paymentLead: "Pindai QRIS di bawah dari aplikasi bank atau e-wallet mana pun. Pastikan nama merchant sesuai sebelum membayar.",
    paymentCta: "Konfirmasi Donasi via WhatsApp",
    profileEyebrow: "Laporan Penyaluran Transparan",
    profileTitle: "Setiap rupiah tercatat & dilaporkan",
    profilePoints: [
      ["Laporan bulanan", "Ringkasan penyaluran terbit rutin di website."],
      ["Dokumentasi kegiatan", "Foto & berita program langsung dari tim lapangan."],
      ["Rekening & QRIS resmi", "Hanya satu kanal resmi yang dikelola bendahara."],
    ],
    hubName: "Hub Pengurus",
    editorTitle: "Redaksi Berita Yayasan",
    qrisTitle: "Pengaturan QRIS Donasi",
    rbacTag: "Khusus Pengurus & Bendahara (RBAC)",
    roleOwner: "Ketua Pengurus",
    roleFinance: "Bendahara",
    summaryTitle: "Tugas Tim & Transparansi Kas",
    kpis: [
      ["Dana tersalurkan", "Rp48,2 jt"],
      ["Penerima manfaat", "312 orang"],
    ],
    tasks: [
      { title: "Laporan penyaluran Desember", owner: "Bendahara", pct: 80 },
      { title: "Dokumentasi santunan yatim", owner: "Tim Media", pct: 55 },
      { title: "Verifikasi donasi masuk", owner: "Admin", pct: 30 },
    ],
    articles: [
      { id: "a1", title: "Santunan 120 anak yatim di {kota}", tag: "Program", meta: "2 hari lalu", scene: "berbagi", published: true },
      { id: "a2", title: "Laporan penyaluran zakat bulan ini", tag: "Laporan", meta: "5 hari lalu", scene: "masjid", published: true },
      { id: "a3", title: "Agenda kajian & bakti sosial pekan depan", tag: "Agenda", meta: "Draft", scene: "buku", published: false },
    ],
  },
  pendidikan: {
    publicNav: ["Profil", "Berita", "PPDB", "Pembayaran"],
    articlesEyebrow: "Portal Berita Sekolah & PPDB",
    articlesTitle: "Berita & pengumuman terbaru",
    paymentEyebrow: "QRIS Pembayaran Resmi",
    paymentTitle: "Bayar SPP & pendaftaran lewat QRIS resmi",
    paymentLead: "Satu QRIS resmi untuk SPP, PPDB, dan kegiatan. Cek nama merchant sebelum membayar, lalu kirim bukti ke admin.",
    paymentCta: "Konfirmasi Pembayaran via WhatsApp",
    profileEyebrow: "Profil & Prestasi",
    profileTitle: "Sekolah yang tumbuh bersama siswanya",
    profilePoints: [
      ["Prestasi terbaru", "Juara dan karya siswa terbit langsung di website."],
      ["Info PPDB", "Jadwal, kuota, dan syarat pendaftaran selalu terkini."],
      ["Pembayaran resmi", "QRIS dan rekening resmi dikelola bagian keuangan."],
    ],
    hubName: "Hub Sekolah",
    editorTitle: "Editor Berita & Pengumuman",
    qrisTitle: "Pengaturan QRIS & Rekening Resmi",
    rbacTag: "Khusus Kepala Sekolah & Keuangan (RBAC)",
    roleOwner: "Kepala Sekolah",
    roleFinance: "Bagian Keuangan",
    summaryTitle: "Manajemen Tugas Staf",
    kpis: [
      ["Pembayaran terverifikasi", "186"],
      ["Pendaftar PPDB", "94 siswa"],
    ],
    tasks: [
      { title: "Rekap pembayaran SPP Desember", owner: "Keuangan", pct: 75 },
      { title: "Verifikasi berkas PPDB gelombang 1", owner: "Panitia PPDB", pct: 60 },
      { title: "Unggah dokumentasi class meeting", owner: "Humas", pct: 25 },
    ],
    articles: [
      { id: "a1", title: "PPDB tahun ajaran baru resmi dibuka", tag: "PPDB", meta: "1 hari lalu", scene: "kelas", published: true },
      { id: "a2", title: "Siswa {nama} juara lomba sains tingkat kota", tag: "Prestasi", meta: "4 hari lalu", scene: "buku", published: true },
      { id: "a3", title: "Jadwal ujian akhir semester & libur", tag: "Pengumuman", meta: "Draft", scene: "pilar", published: false },
    ],
  },
  bisnis: {
    publicNav: ["Layanan", "Artikel", "Pembayaran", "Kontak"],
    articlesEyebrow: "Website Resmi & Newsroom Artikel",
    articlesTitle: "Artikel & kabar terbaru",
    paymentEyebrow: "QRIS Pembayaran / Pemesanan",
    paymentTitle: "Bayar pesanan cepat lewat QRIS resmi",
    paymentLead: "Pindai QRIS resmi dari aplikasi bank atau e-wallet. Cek nama merchant, lalu konfirmasi pesanan ke admin.",
    paymentCta: "Konfirmasi Pesanan via WhatsApp",
    profileEyebrow: "Katalog Layanan",
    profileTitle: "Layanan unggulan kami",
    profilePoints: [
      ["Layanan inti", "Daftar layanan & harga yang mudah diperbarui tim."],
      ["Promo terbaru", "Pengumuman promo terbit langsung dari Hub."],
      ["Pembayaran resmi", "QRIS dan rekening resmi dikelola tim keuangan."],
    ],
    hubName: "Hub Internal",
    editorTitle: "Editor Artikel Newsroom",
    qrisTitle: "Pengaturan Pembayaran & QRIS",
    rbacTag: "Khusus Pimpinan & Keuangan (RBAC)",
    roleOwner: "Pimpinan",
    roleFinance: "Tim Keuangan",
    summaryTitle: "Papan Tugas Tim & Ringkasan Keuangan",
    kpis: [
      ["Pembayaran QRIS bulan ini", "Rp36,4 jt"],
      ["Pesanan diproses", "128"],
    ],
    tasks: [
      { title: "Rekonsiliasi pembayaran QRIS", owner: "Keuangan", pct: 70 },
      { title: "Tulis artikel promo akhir tahun", owner: "Marketing", pct: 45 },
      { title: "Perbarui katalog layanan", owner: "Admin", pct: 20 },
    ],
    articles: [
      { id: "a1", title: "{nama} membuka layanan baru di {kota}", tag: "Kabar", meta: "2 hari lalu", scene: "toko", published: true },
      { id: "a2", title: "Tips memilih {bidang} yang tepat", tag: "Artikel", meta: "6 hari lalu", scene: "kantor", published: true },
      { id: "a3", title: "Promo akhir tahun untuk pelanggan setia", tag: "Promo", meta: "Draft", scene: "kopi", published: false },
    ],
  },
};

export function dualPortalCopy(presetId: string, customField = ""): DualPortalCopy {
  const group = dualPortalGroup(presetId, customField);
  return { group, ...COPY[group] };
}
