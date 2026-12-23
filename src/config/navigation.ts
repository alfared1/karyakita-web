/**
 * Struktur navigasi global KaryaKita — satu sumber untuk
 * Frosted Mega Menu (desktop) dan Full-Screen Drawer (ponsel).
 */

export interface NavLinkItem {
  label: string;
  href: string;
  desc?: string;
  badge?: string;
}

export interface NavColumn {
  title: string;
  links: NavLinkItem[];
}

export type NavEntry =
  | { kind: "link"; id: string; label: string; href: string }
  | {
      kind: "menu";
      id: string;
      label: string;
      /** Halaman induk: dipakai untuk penanda aktif. */
      matchPrefixes: string[];
      badge?: string;
      columns: NavColumn[];
    };

export const NAV_ENTRIES: NavEntry[] = [
  { kind: "link", id: "beranda", label: "Beranda", href: "/" },
  {
    kind: "menu",
    id: "layanan",
    label: "Layanan",
    matchPrefixes: ["/layanan", "/konsep-web", "/cara-kerja"],
    columns: [
      {
        title: "Layanan Utama",
        links: [
          { label: "Desain & Brand", href: "/layanan#design", desc: "Logo, identitas merek & UI/UX" },
          { label: "Website & Aplikasi", href: "/layanan#webtech", desc: "Landing page, web perusahaan, dashboard" },
          { label: "Data & Dokumen", href: "/layanan#data", desc: "Analisis data, pitch deck & SOP" },
          { label: "Video & Afiliasi", href: "/layanan#media", desc: "Video promosi & penjualan bersama" },
          { label: "Solusi Korporasi PT", href: "/harga#enterprise", desc: "Proposal khusus perusahaan & institusi" },
        ],
      },
      {
        title: "Alat Interaktif",
        links: [
          { label: "Simulasi & Konsep Web", href: "/konsep-web", desc: "Rancang tampilan website Anda sendiri", badge: "BARU" },
          { label: "Demo Dashboard Real-Time", href: "/demo-dashboard", desc: "Coba dashboard monitoring yayasan & usaha", badge: "BARU" },
          { label: "Kalkulator Bundling 2–5 Layanan", href: "/harga#bundle-builder", desc: "Gabungkan layanan, hemat hingga 25%" },
        ],
      },
      {
        title: "Panduan & Jaminan",
        links: [
          { label: "Cara Pesan & Pembayaran", href: "/cara-kerja", desc: "6 langkah dari konsultasi sampai serah terima" },
          { label: "Garansi Teknis 1 Tahun", href: "/cara-kerja#garansi", desc: "Apa saja yang kami tanggung" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    id: "academy",
    label: "AI Academy",
    badge: "BARU",
    matchPrefixes: ["/ai-academy", "/daftar/ai-academy"],
    columns: [
      {
        title: "Program Pelatihan",
        links: [
          { label: "Workshop Publik Batch 1", href: "/ai-academy#program", desc: "Kelas live 2,5 jam + rekaman sepuasnya", badge: "RP25RB" },
          { label: "Executive AI 1-on-1", href: "/ai-academy#program", desc: "Sesi privat untuk pimpinan & profesional" },
          { label: "In-House Corporate Training", href: "/ai-academy#program", desc: "Pelatihan khusus tim perusahaan" },
        ],
      },
      {
        title: "Akses Materi Peserta",
        links: [
          { label: "Perpustakaan Prompt Pack", href: "/ai-academy#prompt", desc: "Prompt siap pakai, 2 gratis untuk dicoba" },
          { label: "Video Rekaman Webinar", href: "/ai-academy#video", desc: "4 modul rekaman, total 2,5 jam" },
          { label: "Masuk / Buka Akses Peserta", href: "/ai-academy?akses=login", desc: "Masukkan kode akses dari admin" },
        ],
      },
    ],
  },
  { kind: "link", id: "harga", label: "Harga", href: "/harga" },
  {
    kind: "menu",
    id: "komunitas",
    label: "Karya & Komunitas",
    matchPrefixes: ["/portofolio", "/karya", "/artikel", "/forum", "/faq", "/tentang", "/kontak"],
    columns: [
      {
        title: "Bukti Karya",
        links: [
          { label: "Portofolio Aktif", href: "/portofolio", desc: "Proyek yang sudah kami kerjakan" },
          { label: "Artikel & Press Release", href: "/artikel", desc: "Rilis resmi, liputan media & panduan" },
          { label: "Forum Diskusi", href: "/forum", desc: "Tanya jawab bersama komunitas" },
        ],
      },
      {
        title: "Informasi",
        links: [
          { label: "Pertanyaan Umum (FAQ)", href: "/faq", desc: "Jawaban singkat yang sering ditanyakan" },
          { label: "Tentang KaryaKita", href: "/tentang", desc: "7 pendiri & cerita kami" },
          { label: "Hubungi Kami", href: "/kontak", desc: "WhatsApp, formulir & alamat" },
        ],
      },
    ],
  },
];

export function isEntryActive(entry: NavEntry, pathname: string): boolean {
  if (entry.kind === "link") {
    return entry.href === "/" ? pathname === "/" : pathname === entry.href || pathname.startsWith(`${entry.href}/`);
  }
  return entry.matchPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Penyimpanan kecil bersama untuk status drawer ponsel (tombol atas & tombol Menu bawah). */
type Listener = () => void;
let drawerOpen = false;
const listeners = new Set<Listener>();

export const navDrawerStore = {
  get: () => drawerOpen,
  set(next: boolean) {
    if (drawerOpen === next) return;
    drawerOpen = next;
    listeners.forEach((l) => l());
  },
  toggle() {
    navDrawerStore.set(!drawerOpen);
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
