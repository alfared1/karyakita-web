export type ForumCategory = "Tanya KaryaKita" | "Web & AI" | "Bisnis & UMKM";

export interface ForumReplyItem {
  id: string;
  threadId: string;
  author: string;
  role: string;
  isTeam: boolean;
  text: string;
  createdAt: string;
}

export interface ForumThreadItem {
  id: string;
  category: ForumCategory;
  title: string;
  body: string;
  author: string;
  role: string;
  isTeam: boolean;
  upvotes: number;
  createdAt: string;
  replies: ForumReplyItem[];
}

export const forumSeedThreads: ForumThreadItem[] = [
  {
    id: "seed-thread-1",
    category: "Tanya KaryaKita",
    title: "Apakah UMKM kuliner pemula lebih cocok ambil Landing Page saja atau bundling Brand & Launchpad?",
    body: "Assalamu'alaikum Tim KaryaKita. Kami baru merintis usaha frozen food halal di Bogor dan belum punya logo rapi maupun website pemesanan ke WhatsApp. Baiknya mulai dari paket mana ya?",
    author: "Rizky Pratama",
    role: "Calon Klien",
    isTeam: false,
    upvotes: 14,
    createdAt: "2026-12-16T09:15:00.000Z",
    replies: [
      {
        id: "seed-reply-1",
        threadId: "seed-thread-1",
        author: "Ilham Akbar",
        role: "Tim KaryaKita",
        isTeam: true,
        text: "Wa'alaikumussalam Kak Rizky! Jika belum memiliki panduan logo sama sekali dan ingin langsung siap jualan online dengan website Next.js, bundling Design + WebTech (Brand & Launchpad) seharga Rp3.915.000 lebih hemat Rp435.000 (diskon 10%) dibanding mengambil Corporate Brand Guidelines + Landing Page terpisah, dan Landing Page-nya sudah bergaransi teknis 1 tahun. Namun bila logo sudah ada, High-Converting Landing Page (Rp2.700.000) sudah sangat cukup untuk mulai mengalirkan order ke WhatsApp.",
        createdAt: "2026-12-16T09:42:00.000Z",
      },
      {
        id: "seed-reply-2",
        threadId: "seed-thread-1",
        author: "Nadya Aulia",
        role: "Calon Klien",
        isTeam: false,
        text: "Kemarin saya sempat diskusi sesi gratis 20 menitnya, sangat membantu untuk memetakan fitur mana yang benar-benar perlu dulu di awal.",
        createdAt: "2026-12-16T11:05:00.000Z",
      },
    ],
  },
  {
    id: "seed-thread-2",
    category: "Web & AI",
    title: "Bagaimana integrasi WhatsApp AI di website bekerja untuk melayani calon pembeli malam hari?",
    body: "Saya lihat KaryaKita juga membantu otomasi chat WhatsApp. Apakah asisten AI bisa menjawab daftar harga produk kita otomatis tanpa terasa kaku seperti robot?",
    author: "Hendra Wijaya",
    role: "Calon Klien",
    isTeam: false,
    upvotes: 11,
    createdAt: "2026-12-17T14:20:00.000Z",
    replies: [
      {
        id: "seed-reply-3",
        threadId: "seed-thread-2",
        author: "Syauqi Muhammad Al Fatih",
        role: "Tim KaryaKita",
        isTeam: true,
        text: "Betul Kak Hendra! Kami melatih instruksi AI dengan katalog resmi, aturan akad, dan gaya bahasa ramah dalam Bahasa Indonesia. Selain itu, ada pengaman kata kunci khusus seperti 'hubungi admin' agar ketika pembeli siap negosiasi atau bayar, percakapan langsung ditangani tim manusia secara mulus.",
        createdAt: "2026-12-17T14:50:00.000Z",
      },
    ],
  },
  {
    id: "seed-thread-3",
    category: "Bisnis & UMKM",
    title: "Berapa lama alur DP 50% sampai website selesai tayang dan serah terima source code?",
    body: "Untuk lembaga pendidikan di area Jabodetabek yang membutuhkan website profil resmi + formulir pendaftaran, bagaimana jaminan timeline dan transparansi progress pengerjaannya?",
    author: "Ustadz Farhan",
    role: "Calon Klien",
    isTeam: false,
    upvotes: 9,
    createdAt: "2026-12-18T08:10:00.000Z",
    replies: [
      {
        id: "seed-reply-4",
        threadId: "seed-thread-3",
        author: "Hilwa Mufida",
        role: "Tim KaryaKita",
        isTeam: true,
        text: "Estimasi untuk Corporate Website multi-halaman berada di 14–21 hari kerja sesuai kelengkapan materi awal. Setiap pekan kami membagikan tautan staging preview untuk dicek bersama pengurus, dan pelunasan 50% baru dilakukan setelah seluruh halaman disetujui sebelum serah terima penuh akses & source code.",
        createdAt: "2026-12-18T08:48:00.000Z",
      },
    ],
  },
];
