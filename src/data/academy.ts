/**
 * Data publik halaman /ai-academy (aman berada di bundle klien).
 * Isi prompt terkunci & tautan rekaman TIDAK ada di sini — keduanya
 * hanya disajikan server lewat /api/academy/materials (lihat src/server/academyContent.ts).
 */
import { getPackage } from "@/data/pricing";
import { OFFICIAL_WA } from "@/config/contacts";
import { OFFICIAL_BANK } from "@/config/official-payment";

const workshopPkg = getPackage("academy-batch1");
const advisoryPkg = getPackage("academy-advisory");
const corporatePkg = getPackage("academy-corporate");

export const ACADEMY_WORKSHOP_PRICE = workshopPkg?.priceIdr ?? 45_000;
export const ACADEMY_WORKSHOP_PRICE_LABEL = workshopPkg?.price ?? "Rp45.000";
export const ACADEMY_WORKSHOP_ORIGINAL = workshopPkg?.originalPrice ?? "Rp55.000";
/** Harga normal setelah kuota Early Bird habis. */
export const ACADEMY_WORKSHOP_REGULAR_PRICE = 55_000;
export const ACADEMY_SEATS = 30;
export const ACADEMY_ADMIN_HOURS = "Senin–Sabtu, 09.00–20.00 WIB";
export const ACADEMY_LOGIN_URL = "https://karyakita-ai.vercel.app/ai-academy?akses=login";

export const ACADEMY_BANK = OFFICIAL_BANK;

export type AcademyProgramCta =
  | { kind: "payment"; label: string }
  | { kind: "link"; label: string; href: string; external?: boolean };

export interface AcademyProgram {
  id: string;
  name: string;
  badge?: string;
  originalPrice?: string;
  price: string;
  period: string;
  summary: string;
  features: string[];
  cta: AcademyProgramCta;
  featured?: boolean;
}

function waLink(text: string): string {
  return `https://wa.me/${OFFICIAL_WA.number}?text=${encodeURIComponent(text)}`;
}

export const ACADEMY_PROGRAMS: AcademyProgram[] = [
  {
    id: "workshop",
    name: "Workshop Publik AI One-to-Many",
    badge: `EARLY BIRD · ${ACADEMY_SEATS} KURSI PERTAMA`,
    originalPrice: ACADEMY_WORKSHOP_ORIGINAL,
    price: ACADEMY_WORKSHOP_PRICE_LABEL,
    period: "/ peserta (sekali bayar, akses sepuasnya)",
    summary: "Kelas live praktik untuk umum: mahasiswa, karyawan, dan pelaku UMKM.",
    features: [
      "1 Sesi Live Praktik 2,5 Jam (Google Meet)",
      "Akses Rekaman Video Webinar Sepuasnya",
      "Template Prompt Pack KaryaKita",
      "E-Sertifikat Resmi",
    ],
    cta: { kind: "payment", label: "Daftar & Bayar Sekarang" },
    featured: true,
  },
  {
    id: "advisory",
    name: advisoryPkg?.name ?? "Executive AI Advisory (1-on-1)",
    price: advisoryPkg?.price ?? "Rp1.300.000",
    period: "/ orang",
    summary: "Sesi privat untuk pimpinan, pemilik usaha, dan profesional.",
    features: [
      "2 Sesi Konsultasi Privat (Total 3 Jam)",
      "Audit Alur Kerja & Peta Jalan AI",
      "Pilihan Tools Efisien Sesuai Kebutuhan",
      "Konsultasi WA 1 Bulan + Akses Penuh Prompt Pack & Video",
    ],
    cta: {
      kind: "link",
      label: "Jadwalkan Sesi Privat",
      href: waLink(
        `Halo Admin KaryaKita AI Academy, saya ingin menjadwalkan Executive AI Advisory (1-on-1) seharga ${advisoryPkg?.price ?? "Rp1.300.000"}. Mohon info jadwal yang tersedia.`
      ),
      external: true,
    },
  },
  {
    id: "corporate",
    name: corporatePkg?.name ?? "In-House Corporate AI Training",
    price: corporatePkg?.price ?? "Rp3.000.000",
    period: "/ sesi (hingga 15 peserta)",
    summary: "Pelatihan khusus untuk tim kantor, sekolah, atau lembaga.",
    features: [
      "Pelatihan Kustom 1 Hari (Online / Tatap Muka Bogor–Jabodetabek)",
      "Panduan SOP AI untuk Tim",
      "Pendampingan 14 Hari Setelah Pelatihan",
      "Akses Prompt Pack & Video untuk Seluruh Peserta",
    ],
    cta: {
      kind: "link",
      label: "Minta Penawaran Tim",
      href: "/kontak?service=AI%20Academy&package=In-House%20Corporate%20AI%20Training",
    },
  },
];

export type PromptCategoryId = "bisnis" | "konten" | "data" | "kuliah";

export const PROMPT_CATEGORIES: { id: PromptCategoryId | "semua"; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "bisnis", label: "Bisnis & UMKM" },
  { id: "konten", label: "Konten & Promosi" },
  { id: "data", label: "Data & Dokumen" },
  { id: "kuliah", label: "Kuliah & Riset" },
];

export interface AcademyPromptMeta {
  id: string;
  title: string;
  desc: string;
  category: PromptCategoryId;
  /** Hanya prompt gratis yang membawa teks lengkap di klien. */
  body?: string;
}

export const FREE_PROMPTS: AcademyPromptMeta[] = [
  {
    id: "balas-chat-pelanggan",
    category: "bisnis",
    title: "Balas Chat Pelanggan dengan Ramah",
    desc: "Ubah pertanyaan atau keluhan pelanggan menjadi balasan WhatsApp yang sopan, jelas, dan menutup penjualan.",
    body: `Peran: Kamu adalah admin layanan pelanggan untuk usaha [jenis usaha, misal: katering rumahan] yang ramah, sopan, dan solutif.

Tugas: Tulis balasan WhatsApp untuk pesan pelanggan di bawah ini.

Konteks:
- Pesan pelanggan: "[tempel pesan pelanggan di sini]"
- Info penting yang boleh disebut: [harga, jam operasional, cara pesan, ongkir]
- Hal yang tidak boleh dijanjikan: [misal: diskon di luar promo resmi]

Format:
- Maksimal 5 kalimat, bahasa Indonesia santai tapi sopan.
- Buka dengan sapaan dan ucapan terima kasih.
- Jawab inti pertanyaan lebih dulu.
- Tutup dengan 1 ajakan yang jelas (misal: "Mau saya bantu catat pesanannya, Kak?").
- Beri 2 versi: versi singkat dan versi lebih hangat.`,
  },
  {
    id: "ringkas-materi-kuliah",
    category: "kuliah",
    title: "Ringkas Jurnal atau Materi Kuliah",
    desc: "Pecah bacaan panjang menjadi ringkasan, istilah penting, dan pertanyaan latihan untuk belajar lebih cepat.",
    body: `Peran: Kamu adalah asisten belajar yang menjelaskan dengan bahasa sederhana untuk mahasiswa semester [angka].

Tugas: Ringkas teks yang saya tempel di bawah ini.

Konteks:
- Mata kuliah: [nama mata kuliah]
- Tujuan saya: [misal: persiapan UTS / bahan presentasi / tinjauan pustaka]
- Teks: """[tempel isi jurnal atau materi di sini]"""

Format:
1. Ringkasan inti dalam 5 poin (maksimal 2 kalimat per poin).
2. Tabel 5 istilah penting beserta artinya dalam bahasa awam.
3. 3 pertanyaan latihan beserta kunci jawabannya.
4. Jika ada klaim yang perlu dicek ulang ke sumber asli, tandai dengan [CEK SUMBER].

Jangan menambahkan fakta yang tidak ada di teks.`,
  },
];

export const LOCKED_PROMPTS: AcademyPromptMeta[] = [
  {
    id: "promosi-30-hari",
    category: "bisnis",
    title: "Rencana Promosi 30 Hari untuk UMKM",
    desc: "Jadwal promosi harian lengkap dengan ide konten, penawaran, dan target sederhana per minggu.",
  },
  {
    id: "deskripsi-produk-marketplace",
    category: "bisnis",
    title: "Deskripsi Produk Marketplace yang Menjual",
    desc: "Judul, deskripsi, dan poin keunggulan produk yang rapi untuk Shopee, Tokopedia, atau katalog WA.",
  },
  {
    id: "naskah-video-pendek",
    category: "konten",
    title: "Naskah Video Pendek Hook–Story–Offer",
    desc: "Naskah Reels/TikTok 30–45 detik dengan pembuka kuat, cerita singkat, dan ajakan beli.",
  },
  {
    id: "kalender-konten",
    category: "konten",
    title: "Kalender Konten Instagram 1 Bulan",
    desc: "12 ide unggahan terjadwal beserta caption, tagar, dan pilar konten yang seimbang.",
  },
  {
    id: "analisis-data-penjualan",
    category: "data",
    title: "Analisis Data Penjualan dari Tabel Excel",
    desc: "Temukan tren, produk terlaris, dan rekomendasi tindakan dari data penjualan Anda.",
  },
  {
    id: "penyusun-sop",
    category: "data",
    title: "Penyusun SOP Kerja Tim",
    desc: "Ubah cara kerja yang masih di kepala menjadi SOP langkah demi langkah yang mudah diikuti.",
  },
  {
    id: "kerangka-proposal-penelitian",
    category: "kuliah",
    title: "Kerangka Proposal Penelitian",
    desc: "Susun latar belakang, rumusan masalah, tujuan, dan metode yang runtut untuk skripsi atau tugas.",
  },
  {
    id: "simulasi-sidang",
    category: "kuliah",
    title: "Simulasi Tanya Jawab Sidang & Presentasi",
    desc: "Latihan menjawab pertanyaan penguji dengan umpan balik dan saran jawaban yang lebih kuat.",
  },
];

export interface AcademyVideoMeta {
  id: string;
  title: string;
  minutes: number;
  topics: string[];
}

export const INTRO_VIDEO = {
  title: "Pengenalan: AI Praktis untuk Kerja, Bisnis & Kuliah",
  summary:
    "Gambaran isi workshop Batch 1 — AI Productivity & Prompt Engineering Praktis — sebelum Anda mendaftar.",
  syllabus: [
    "Mindset & etika memakai AI dengan bertanggung jawab",
    "Kerangka prompt R-T-C-F (Peran, Tugas, Konteks, Format)",
    "3 studi kasus live: bisnis, konten, dan kuliah",
    "Menyusun Personal AI Workflow & memakai Prompt Pack",
    "Sesi tanya jawab bersama pemateri",
  ],
};

export const VIDEO_MODULES: AcademyVideoMeta[] = [
  {
    id: "modul-1",
    title: "Modul 1 — Mindset & Etika Memakai AI",
    minutes: 25,
    topics: ["Apa yang bisa & tidak bisa dilakukan AI", "Menjaga data pribadi & kerahasiaan", "Memeriksa ulang jawaban AI"],
  },
  {
    id: "modul-2",
    title: "Modul 2 — Kerangka Prompt R-T-C-F",
    minutes: 35,
    topics: ["Peran, Tugas, Konteks, Format", "Memperbaiki prompt yang hasilnya kurang pas", "Latihan langsung"],
  },
  {
    id: "modul-3",
    title: "Modul 3 — 3 Studi Kasus Live Hands-On",
    minutes: 55,
    topics: ["Studi kasus UMKM & layanan pelanggan", "Studi kasus konten promosi", "Studi kasus tugas kuliah & riset"],
  },
  {
    id: "modul-4",
    title: "Modul 4 — Personal AI Workflow, Prompt Pack & Tanya Jawab",
    minutes: 35,
    topics: ["Menyusun alur kerja AI harian", "Cara memakai Prompt Pack KaryaKita", "Tanya jawab peserta"],
  },
];

export const VIDEO_TOTAL_MINUTES = VIDEO_MODULES.reduce((s, v) => s + v.minutes, 0);

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} menit`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} jam ${m} menit` : `${h} jam`;
}

export function academyPaymentWaUrl(name: string, email: string): string {
  const text = `Halo Admin KaryaKita AI Academy, saya sudah melakukan pembayaran Workshop Publik Batch 1 (${ACADEMY_WORKSHOP_PRICE_LABEL}). Nama: ${name.trim()}, Email: ${email.trim()}. Berikut saya lampirkan bukti transfernya agar akses Video & Prompt Pack saya bisa diaktifkan.`;
  return waLink(text);
}

export function academyCertificateWaUrl(name: string, email: string): string {
  return waLink(
    `Halo Admin KaryaKita AI Academy, saya peserta Workshop Publik Batch 1 dan ingin mengklaim E-Sertifikat. Nama: ${name}, Email: ${email}. Terima kasih.`
  );
}

export function academyHelpWaUrl(): string {
  return waLink("Halo Admin KaryaKita AI Academy, saya butuh bantuan terkait kode akses peserta.");
}

/** Ubah nomor WA bebas-format menjadi format internasional (62…) untuk wa.me. */
export function normalizeWaNumber(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = `62${d.slice(1)}`;
  else if (d.startsWith("8")) d = `62${d}`;
  return d;
}

export function accessCodeWaUrl(participant: { name: string; whatsapp: string; code: string; email: string }): string {
  const text = [
    `Assalamu'alaikum ${participant.name},`,
    "",
    "Pembayaran Workshop Publik KaryaKita AI Academy Batch 1 sudah kami verifikasi. Terima kasih!",
    "",
    `Kode Akses Pribadi Anda: ${participant.code}`,
    `Email terdaftar: ${participant.email}`,
    "",
    "Cara membuka materi:",
    `1. Buka ${ACADEMY_LOGIN_URL}`,
    "2. Masukkan email & kode akses di atas",
    "3. Seluruh Video Webinar & Prompt Pack langsung terbuka, sepuasnya.",
    "",
    "Mohon tidak membagikan kode ini ke orang lain. Salam, Admin KaryaKita AI Academy",
  ].join("\n");
  return `https://wa.me/${normalizeWaNumber(participant.whatsapp)}?text=${encodeURIComponent(text)}`;
}

/** Format kode: KK-AI-XXXX (huruf/angka tanpa karakter yang mirip). */
export const ACCESS_CODE_PATTERN = /^KK-AI-[A-Z0-9]{4}$/;

export function normalizeAccessCode(raw: string): string {
  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const tail = compact.startsWith("KKAI") ? compact.slice(4) : compact;
  return `KK-AI-${tail}`;
}
