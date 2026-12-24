import { OFFICIAL_WA } from "../config/contacts";

export type FaqCategory =
  | "Layanan & Harga"
  | "Proses & Akad"
  | "Teknologi & Legalitas";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const faqCategories: Array<"Semua" | FaqCategory> = [
  "Semua",
  "Layanan & Harga",
  "Proses & Akad",
  "Teknologi & Legalitas",
];

export const faqData: FaqItem[] = [
  {
    id: "faq-1",
    category: "Layanan & Harga",
    question: "Apakah diskusi dan pemetaan kebutuhan awal dikenakan biaya?",
    answer:
      "Tidak. Sesi diskusi awal selama 15–30 menit via WhatsApp Bisnis atau Google Meet 100% gratis. Anda dapat memesan satu layanan saja (misalnya hanya logo atau hanya landing page) maupun paket bundling sesuai anggaran saat ini.",
  },
  {
    id: "faq-2",
    category: "Proses & Akad",
    question: "Bagaimana skema pembayaran DP 50% dan akad syariah di KaryaKita?",
    answer:
      "Untuk proyek B2B, kami menggunakan Akad Ijarah bi al-'Amal dengan pembayaran DP 50% di awal setelah ruang lingkup kerja disepakati, dan pelunasan 50% setelah hasil akhir disetujui bersama—tanpa bunga atau denda keterlambatan ribawi. Khusus Workshop Publik AI Academy dibayar lunas di muka: Rp55.000 per peserta, atau Rp45.000 untuk 30 kursi Early Bird pertama.",
  },
  {
    id: "faq-3",
    category: "Proses & Akad",
    question: "Berapa lama estimasi pengerjaan desain, website, atau data?",
    answer:
      "Paket ringkas seperti olah data atau video pendek umumnya selesai dalam 2–4 hari kerja. Desain identitas merek berkisar 4–14 hari kerja dan landing page 7–10 hari kerja. Website korporat membutuhkan 14–21 hari kerja, sedangkan web app kustom sekitar 4–6 minggu kerja, dengan tautan pratinjau progres berkala.",
  },
  {
    id: "faq-4",
    category: "Teknologi & Legalitas",
    question: "Apakah KaryaKita memakai software bajakan untuk menekan harga?",
    answer:
      "Tidak pernah. Kami berkomitmen 100% menggunakan perangkat lunak resmi, font berlisensi bebas komersial/open-source sah, dan stack cloud modern (Next.js, Tailwind CSS, Prisma, PostgreSQL, Vercel) demi keberkahan dan keamanan jangka panjang bisnis Anda.",
  },
  {
    id: "faq-5",
    category: "Teknologi & Legalitas",
    question: "Apakah website yang dibangun pasti nyaman dibuka dari HP (mobile-first)?",
    answer:
      "Ya. Setiap website maupun web app dirancang dengan pendekatan mobile-first sehingga tombol mudah ditekan di layar ponsel, teks rapi terbaca, dan performanya ringan meski dibuka dengan jaringan seluler.",
  },
  {
    id: "faq-6",
    category: "Proses & Akad",
    question: "Bagaimana ketentuan revisi dan garansi setelah proyek rilis?",
    answer:
      "Seluruh layanan Pembuatan Website & Aplikasi (WebTech) serta Bantuan Data & Dokumen Bisnis (Assist & Data) mendapat Garansi Teknis 1 Tahun: 12 bulan penuh perbaikan bug, kendala fungsi, dan error rumus/skrip buatan KaryaKita, dengan respons maks. 1×24 jam kerja. Layanan Desain serta Konten Video & Afiliasi memakai kuota revisi terukur (2x–3x sesuai paket). Penambahan fitur baru, desain ulang, dan biaya domain/server berbayar berada di luar garansi.",
  },
  {
    id: "faq-8",
    category: "Proses & Akad",
    question: "Ke mana saya membayar, dan bagaimana cara konfirmasinya?",
    answer:
      "Proyek jasa dibayar bertahap (DP 50% di awal, pelunasan 50% setelah serah terima) hanya ke rekening resmi Bank Syariah Indonesia (BSI) 7350300672 a.n. Syauqi Muhammad Al Fatih, atau lewat QRIS resmi KaryaKita (0% biaya admin), lalu bukti transfer dikonfirmasi via WhatsApp " + OFFICIAL_WA.display + ". Kelas Publik AI Academy dibayar lunas di muka lewat kanal yang sama. Panduan lengkapnya ada di halaman Cara Kerja.",
  },
  {
    id: "faq-7",
    category: "Layanan & Harga",
    question: "Apakah melayani klien di luar Bogor atau bisa bertemu tatap muka?",
    answer:
      "Kami melayani klien dari seluruh Indonesia secara remote (WhatsApp/Google Meet). Untuk area Bogor Barat & Jabodetabek, pertemuan tatap muka dapat dijadwalkan di area Kampus STMIK Tazkia, Dramaga, Kota Bogor.",
  },
];
