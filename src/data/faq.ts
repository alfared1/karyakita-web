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
      "Untuk proyek B2B, kami menggunakan Akad Ijarah bi al-'Amal dengan pembayaran DP 50% di awal setelah ruang lingkup kerja disepakati, dan pelunasan 50% setelah hasil akhir disetujui bersama—tanpa bunga atau denda keterlambatan ribawi. Khusus Workshop Publik AI Academy Batch 1 dibayar lunas Rp25.000 di muka.",
  },
  {
    id: "faq-3",
    category: "Proses & Akad",
    question: "Berapa lama estimasi pengerjaan desain, website, atau data?",
    answer:
      "Paket ringkas seperti analisis data atau video pendek umumnya selesai dalam 2–4 hari kerja. Desain logo & landing page Next.js berkisar 4–10 hari kerja, sedangkan website korporat dan web app kustom memakan waktu 14–30 hari kerja dengan staging preview berkala.",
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
      "Setiap paket mencantumkan kuota revisi terukur (2x–3x revisi sesuai ruang lingkup) pada tahap preview. Setelah serah terima, kami juga memberikan garansi perbaikan bug teknis selama 14–30 hari agar sistem berjalan stabil.",
  },
  {
    id: "faq-7",
    category: "Layanan & Harga",
    question: "Apakah melayani klien di luar Bogor atau bisa bertemu tatap muka?",
    answer:
      "Kami melayani klien dari seluruh Indonesia secara remote (WhatsApp/Google Meet). Untuk area Bogor Barat & Jabodetabek, pertemuan tatap muka dapat dijadwalkan di area Kampus STMIK Tazkia, Dramaga, Kota Bogor.",
  },
];
