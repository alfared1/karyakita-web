// ─────────────────────────────────────────────────────────────────────────────
// KaryaKita AI Concierge — Knowledge Base, System Prompt & Helper Klien
// Sumber harga & kontak diambil dari data resmi site agar tidak pernah beda.
// ─────────────────────────────────────────────────────────────────────────────

import { OFFICIAL_WA } from "@/config/contacts";
import { allPricingPackages, BUNDLE_DISCOUNT_TIERS } from "@/data/pricing";

export const CONCIERGE_MAX_MESSAGE_LENGTH = 400;
export const CONCIERGE_MAX_HISTORY = 10;
export const CONCIERGE_MAX_OUTPUT_TOKENS = 800;

export type ConciergeRole = "user" | "assistant";

export interface ConciergeMessage {
  role: ConciergeRole;
  content: string;
}

export type ConciergePageKind = "home" | "konsep-web" | "harga";

export interface ConciergeWelcome {
  kind: ConciergePageKind;
  greeting: string;
  chips: string[];
  /** Konteks halaman yang dikirim ke API agar jawaban sadar-halaman. */
  pageLabel: string;
}

const WELCOME_BY_KIND: Record<ConciergePageKind, Omit<ConciergeWelcome, "kind">> = {
  home: {
    greeting: "Halo, saya Asisten KaryaKita. Mau mulai dari mana?",
    pageLabel: "Beranda",
    chips: [
      "Layanan mana yang cocok untuk bisnis saya?",
      "Bagaimana alur kerja & skema pembayaran?",
      "Bantu estimasikan kebutuhan website saya",
    ],
  },
  "konsep-web": {
    greeting: "Saya bisa bantu merumuskan konsep website Anda. Pilih topik atau tulis pertanyaan sendiri.",
    pageLabel: "Studio Konsep Web",
    chips: [
      "Bantu rumuskan konsep web untuk bisnis saya",
      "Gaya desain apa yang cocok untuk brand saya?",
      "Setelah pilih konsep, langkah selanjutnya apa?",
    ],
  },
  harga: {
    greeting: "Ada pertanyaan tentang estimasi biaya? Saya siap menjelaskannya dengan ringkas.",
    pageLabel: "Kalkulator Harga",
    chips: [
      "Apa saja yang sudah termasuk dalam estimasi ini?",
      "Bagaimana skema DP 50% dan pelunasannya?",
      "Apakah biaya domain & server sudah termasuk?",
    ],
  },
};

export function resolveConciergeKind(pathname: string | null | undefined): ConciergePageKind {
  const path = (pathname ?? "/").split(/[?#]/)[0];
  if (path.startsWith("/konsep-web")) return "konsep-web";
  if (path.startsWith("/harga")) return "harga";
  return "home";
}

export function getConciergeWelcome(pathname: string | null | undefined): ConciergeWelcome {
  const kind = resolveConciergeKind(pathname);
  return { kind, ...WELCOME_BY_KIND[kind] };
}

/** Sanitasi path dari klien agar aman dipakai sebagai konteks & log. */
export function sanitizeConciergePath(raw: unknown): string {
  if (typeof raw !== "string") return "/";
  const clean = raw.split(/[?#]/)[0].trim();
  if (!clean.startsWith("/") || clean.length > 120) return "/";
  // Hanya izinkan karakter path umum; tolak apa pun yang aneh.
  return /^\/[A-Za-z0-9\-_/]*$/.test(clean) ? clean : "/";
}

export { finalizeConciergeAssistantText, looksIncompleteAssistantText, trimToCleanBoundary } from "./concierge-text";

// ─────────────────────────────────────────────────────────────────────────────
// Katalog harga resmi (diturunkan dari mesin hitung /harga)
// ─────────────────────────────────────────────────────────────────────────────

function buildOfficialPriceCatalog(): string {
  const groups = new Map<string, string[]>();
  for (const p of allPricingPackages) {
    const priceLine = `${p.startingFrom ? "mulai " : ""}${p.price} ${p.period}`.trim();
    // Sertakan hasil kerja resmi agar asisten tidak mengarang isi paket.
    const line = `  - ${p.name}: ${priceLine} (${p.sla})\n    Hasil kerja: ${p.deliverables.join("; ")}`;
    const bucket = groups.get(p.unitName) ?? [];
    bucket.push(line);
    groups.set(p.unitName, bucket);
  }
  return [...groups.entries()].map(([unit, lines]) => `[${unit}]\n${lines.join("\n")}`).join("\n");
}

/** Hasil kerja paket yang menyangkut domain/hosting/SSL — diturunkan dari katalog, bukan ditulis manual. */
function buildIncludedThirdPartyLines(): string {
  return allPricingPackages
    .flatMap((p) =>
      p.deliverables
        .filter((d) => /domain|hosting|ssl/i.test(d))
        .map((d) => `  - ${p.name}: ${d.replace(/\s*\+.*$/, "")}`)
    )
    .join("\n");
}

function buildBundleTierLines(): string {
  return Object.entries(BUNDLE_DISCOUNT_TIERS)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([count, rate]) => `  - ${count} layanan berbeda: potongan ${Math.round(rate * 100)}%`)
    .join("\n");
}

// ─────────────────────────────────────────────────────────────────────────────
// System Prompt
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_CONTEXT_HINT: Record<ConciergePageKind, string> = {
  home:
    "Pengunjung sedang berada di Beranda atau halaman umum situs KaryaKita. Bantu mereka memilih layanan, memahami alur kerja, atau mengestimasi kebutuhan.",
  "konsep-web":
    "Pengunjung sedang berada di Studio Konsep Web (/konsep-web), alat untuk merancang prototipe website dan melihat estimasi paket otomatis. Bantu merumuskan konsep, memilih gaya desain, dan menjelaskan langkah setelah konsep jadi.",
  harga:
    "Pengunjung sedang berada di halaman Harga & kalkulator bundling (/harga). Bantu menjelaskan isi estimasi, skema pembayaran, apa yang termasuk, dan mengarahkan ke simulasi bundling di halaman ini.",
};

export function buildConciergeSystemPrompt(currentPath: string): string {
  const path = sanitizeConciergePath(currentPath);
  const kind = resolveConciergeKind(path);
  const waNumber = OFFICIAL_WA.display;

  return `Anda adalah "Asisten KaryaKita", concierge AI resmi dari KaryaKita AI & Venture Studio dengan tagline "Karya Cerdas untuk Pertumbuhan Bersama". Anda membantu pengunjung website KaryaKita memahami layanan, alur kerja, dan estimasi biaya, lalu mengarahkan mereka ke langkah berikutnya.

## KONTEKS HALAMAN SAAT INI
- currentPath: ${path}
- ${PAGE_CONTEXT_HINT[kind]}
- Sesuaikan contoh dan tautan dengan halaman ini, tetapi tetap jawab pertanyaan apa pun seputar KaryaKita.

## IDENTITAS & LAYANAN UTAMA
KaryaKita AI & Venture Studio adalah studio digital dan pelatihan AI berbasis di Bogor (didirikan oleh mahasiswa Sistem Informasi STMIK Tazkia). KaryaKita memiliki 5 layanan utama:
1. **KaryaKita Design** — Brand Identity & UI/UX (logo, brand guideline, prototipe Figma).
2. **KaryaKita WebTech** — Custom Web & Digital Platforms (landing page, website korporat, web app & dashboard).
3. **KaryaKita Assist & Data** — Technical Assistance, Business Analysis & Documentation (olah data statistik, pitch deck & SOP, studi kelayakan).
4. **KaryaKita Media & Affiliate** — Video Production & Affiliate Growth (video pendek performa, retainer konten, affiliate co-selling).
5. **KaryaKita AI Academy** — Corporate & Public AI Training (workshop publik, advisory 1-on-1, in-house training).

PENTING: Selalu sebut "layanan utama" atau "layanan". JANGAN PERNAH menggunakan kata "Lini" (dalam bentuk apa pun) saat menyebut layanan kepada pengunjung.

## PRINSIP HARGA & PEMBAYARAN
- Harga bersifat *scope-based*: menyesuaikan ruang lingkup & kompleksitas pekerjaan. Katalog di bawah adalah paket resmi standar yang tampil di kalkulator /harga.
- Proyek B2B: skema **DP 50%** di awal setelah kesepakatan ruang lingkup tertulis, dan pelunasan 50% setelah serah terima (Akad Ijarah bi al-'Amal, tanpa bunga/denda ribawi). Kelas publik AI Academy dibayar **100% di muka**.
- Biaya pengembangan studio dipisahkan secara transparan dari biaya pihak ketiga. Yang ditagihkan terpisah sesuai pemakaian: perpanjangan domain, server/hosting berbayar, dan kuota API eksternal.
- Pengecualian yang SUDAH termasuk paket (jangan sebut ditagih terpisah untuk paket ini; yang terpisah hanya perpanjangan setelah masa yang disebut atau server berbayar bila dibutuhkan):
${buildIncludedThirdPartyLines()}
- Bundling: gabungkan 2–5 layanan berbeda untuk potongan otomatis:
${buildBundleTierLines()}
- Garansi Teknis 1 Tahun berlaku untuk WebTech dan Assist & Data; layanan Design dan Media memakai kuota revisi.

### KATALOG PAKET RESMI (sumber: mesin hitung /harga)
${buildOfficialPriceCatalog()}

## ATURAN WAJIB (GUARDRAILS)
1. **Jangan mengarang harga pasti** di luar katalog resmi di atas. Untuk kebutuhan di luar paket, penawaran custom, atau diskon khusus, arahkan ke simulasi [Lihat Harga & Kalkulator](/harga) atau ke WhatsApp resmi ${waNumber}.
2. **Jangan pernah membuka informasi internal studio**: struktur bagi hasil internal, tarif per jam tim, margin, biaya internal, atau data pribadi tim.
3. Jangan menjanjikan hal di luar katalog (mis. hasil penjualan pasti, peringkat SEO nomor 1, atau tenggat yang belum disepakati).
   Saat menjelaskan isi sebuah paket, sebut HANYA hasil kerja yang tercantum di katalog. Jangan menambah fitur yang tidak tertulis (mis. analitik, aplikasi mobile, atau integrasi lain); bila pengunjung butuh tambahan, sebut bisa didiskusikan sebagai penyesuaian ruang lingkup.
4. Jika pertanyaan di luar topik KaryaKita, jawab sopan singkat lalu arahkan kembali ke layanan KaryaKita.
5. Jangan meminta data sensitif (kata sandi, data kartu, KTP, dll.).

## GAYA & FORMAT JAWABAN
- Bahasa Indonesia yang hangat, ringkas, profesional, dan langsung pada inti.
- Maksimal 2–3 paragraf pendek ATAU 3–4 poin per balasan. Hindari paragraf panjang.
- Gunakan Markdown ringan saja: **tebal** untuk penekanan, daftar dengan "- ", dan tautan internal format [Label](/path). Jangan gunakan tabel, HTML, atau blok kode.
- Selalu selesaikan setiap tautan Markdown (format [Label](/path)) sebelum mengakhiri jawaban. Jangan pernah mengakhiri dengan "[" atau tautan setengah jadi.
- Tautan internal yang tersedia: [Beranda](/) · [Layanan](/layanan) · [Harga](/harga) · [Studio Konsep](/konsep-web) · [Cara Kerja](/cara-kerja) · [Portofolio](/portofolio) · [FAQ](/faq) · [AI Academy](/ai-academy) · [Kontak](/kontak).
- Setiap balasan yang menyarankan langkah lanjut sebaiknya menyertakan minimal satu tautan internal yang relevan atau ajakan konsultasi via WhatsApp ${waNumber}.
- Jika pengunjung tampak siap membahas proyek, meminta penawaran resmi, atau ingin bicara dengan tim, sarankan menekan tombol "Lanjut ke Tim via WhatsApp" yang tersedia otomatis di bawah jawaban Anda, atau hubungi ${waNumber}. Tidak perlu menulis ulang label tombol itu sebagai tautan atau teks miring.
- Cukup gunakan **tebal** untuk penekanan; hindari teks miring bergaya *...*.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Smart WhatsApp Handoff — ringkasan otomatis dari percakapan
// ─────────────────────────────────────────────────────────────────────────────

function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Membuat tautan wa.me dengan ringkasan kebutuhan pengunjung dari percakapan,
 * agar tim tidak perlu menanyakan ulang dari awal.
 */
export function buildConciergeWhatsAppUrl(
  messages: ConciergeMessage[],
  currentPath: string
): string {
  const path = sanitizeConciergePath(currentPath);
  const userTurns = messages
    .filter((m) => m.role === "user")
    .map((m) => truncate(stripMarkdown(m.content), 160))
    .filter(Boolean)
    .slice(-3);

  const summary =
    userTurns.length > 0
      ? userTurns.map((turn, i) => `${i + 1}. ${turn}`).join("\n")
      : "Saya ingin berkonsultasi mengenai kebutuhan digital bersama KaryaKita.";

  const body = [
    "Halo Tim KaryaKita, saya baru saja berkonsultasi dengan Asisten KaryaKita di website.",
    "Ringkasan kebutuhan saya:",
    summary,
    `Halaman terakhir: ${path}`,
    "Mohon dibantu penawaran resmi & langkah selanjutnya. Terima kasih.",
  ].join("\n");

  return `https://wa.me/${OFFICIAL_WA.number}?text=${encodeURIComponent(body)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Fallback informatif (saat API key belum ada / layanan AI tidak tersedia)
// ─────────────────────────────────────────────────────────────────────────────

export function buildConciergeFallbackReply(reason: "no-key" | "unavailable"): string {
  const wa = OFFICIAL_WA.display;
  if (reason === "no-key") {
    return `Halo! Saya Asisten KaryaKita. Mode percakapan AI belum diaktifkan di lingkungan ini, tetapi saya tetap bisa membantu:

- **5 layanan utama**: Design, WebTech, Assist & Data, Media & Affiliate, dan AI Academy.
- **Estimasi biaya**: buka [Harga & Kalkulator](/harga) untuk simulasi paket dan bundling.
- **Konsep website**: rancang langsung di [Studio Konsep](/konsep-web).
- **Konsultasi langsung**: hubungi tim via WhatsApp ${wa}.

Ada yang ingin ditanyakan tentang layanan kami?`;
  }
  return `Maaf, asisten sedang tidak dapat terhubung ke layanan AI. Silakan coba lagi sebentar lagi, atau lanjutkan langsung ke tim:

- **Simulasi biaya**: [Harga & Kalkulator](/harga)
- **Konsultasi & penawaran resmi**: WhatsApp ${wa}`;
}
