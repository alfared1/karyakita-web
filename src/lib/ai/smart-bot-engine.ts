/**
 * Smart Local Knowledge Engine untuk Bot WhatsApp KaryaKita
 * Berfungsi sebagai Local Knowledge Core & Offline Fallback yang Cerdas.
 * 
 * Memastikan bot SELALU memberikan jawaban yang akurat, informatif, dan solutif
 * mengenai 5 unit bisnis KaryaKita, harga resmi, skema DP 50%, workshop AI Academy,
 * dan link order resmi — TANPA PERNAH mengembalikan pesan error teknis ke pengguna.
 */

import { BOT_PERSONA, isHumanHandoverRequested } from "../../config/bot-persona";
import { OFFICIAL_WA } from "../../config/contacts";

export interface IntentMatch {
  intent: string;
  response: string;
}

// In-Memory tracker nomor telepon yang sedang aktif dalam sesi tanya jawab KaryaKita (TTL 30 menit)
const activeKaryaKitaSessions = new Map<string, number>();

/**
 * Filter Relevansi KaryaKita:
 * Memastikan bot HANYA membalas pesan yang berkaitan dengan KaryaKita (layanan, harga, workshop, order).
 * Pesan pribadi sehari-hari dari teman/keluarga (misal: "Bro di mana?", "Besok kuliah ga?") diabaikan agar dijawab manual oleh pemilik.
 */
export function isKaryaKitaRelevant(text: string, fromNumber?: string): boolean {
  if (!text || text.trim() === "") return false;

  const norm = normalizeText(text);
  const now = Date.now();
  const sessionTtlMs = 30 * 60 * 1000;

  // 1. Jika nomor ini sedang aktif dalam sesi konsultasi KaryaKita dalam 30 menit terakhir, izinkan percakapan lanjutan
  if (fromNumber) {
    const lastTime = activeKaryaKitaSessions.get(fromNumber);
    if (lastTime && now - lastTime < sessionTtlMs) {
      activeKaryaKitaSessions.set(fromNumber, now);
      return true;
    }
  }

  // 2. Daftar Kata Kunci Relevan Seputar KaryaKita, 5 Lini Bisnis, & Layanan Komersial
  const businessKeywords = [
    // Entitas & Brand
    "karyakita", "karya kita", "venture studio", "studio", "tazkia",

    // Lini 1: Design
    "desain", "design", "logo", "figma", "ui", "ux", "branding", "brand",
    "visual identity", "mockup", "guideline", "identitas visual", "bikin logo", "jasa logo",

    // Lini 2: WebTech
    "web", "website", "landing page", "landingpage", "webtech", "nextjs",
    "frontend", "backend", "dashboard", "aplikasi web", "custom web",
    "bikin web", "jasa web", "buat web", "buatkan web", "pembuatan web",
    "domain", "hosting", "sistem informasi", "coding",

    // Lini 3: Assist & Data
    "data", "olah data", "statistik", "spss", "analisis data", "skripsi",
    "tesis", "sop", "pitch deck", "pitchdeck", "feasibility", "kelayakan",
    "studi kelayakan", "bantu data",

    // Lini 4: Media & Affiliate
    "video", "reels", "tiktok", "konten", "promosi video", "video produk",
    "affiliate", "afiliasi", "komisi", "co selling", "co-selling", "marketing video",

    // Lini 5: AI Academy
    "academy", "ai academy", "workshop", "pelatihan", "kelas ai",
    "belajar ai", "webinar", "materi ai", "prompt", "sertifikat",
    "batch 1", "early bird", "45.000", "45rb", "55.000", "55rb", "daftar ai",
    "kursus ai", "training ai",

    // Paket Bundling
    "bundle", "bundling", "launchpad", "transformasi", "paket hemat", "paket lengkap",

    // Transaksional / Komersial / Keuangan
    "harga", "price", "pricelist", "daftar harga", "tarif", "biaya",
    "ongkos", "bayar berapa", "berapaan", "fee", "order", "pesan",
    "booking", "pembayaran", "bayar", "rekening", "norek", "bsi", "transfer",
    "gopay", "dana", "ovo", "shopeepay", "linkaja", "bca", "bri", "mandiri", "bni", "virtual account",
    "invoice", "dp", "down payment", "portofolio", "portfolio", "contoh karya",
    "akad", "syariah", "ijarah", "riba", "kode order", "nominal tagihan",
    "instruksi pembayaran", "konfirmasi pembayaran", "kk-",

    // Pertanyaan Jasa & Konsultasi
    "jasa", "layanan", "bisa bantu buat", "bisa buatin", "bisa bikinin",
    "ada jasa", "apakah melayani", "konsultasi",

    // Pesan Proyek & Alur Order
    "pesan proyek", "order proyek", "mau pesan", "mau order", "bikin order",
    "cara pesan", "cara order", "form order", "link order", "alur order",
    "status order", "pantau pesanan", "monitor", "bikin web", "pesan desain",

    // Human Handover & Perwakilan Tim
    "hubungi admin", "bicara dengan manusia", "bicara admin", "cs manusia",
    "kontak owner", "kontak admin", "chat admin", "chat manusia",
    "operator", "customer service", "perwakilan tim", "hubungi tim",
    "kontak tim", "kontak perwakilan", "bicara dengan tim", "founder", "pic tim"
  ];

  const words = norm.split(" ");
  const isMatched = businessKeywords.some((kw) => {
    // Jika kata kunci pendek (<= 3 huruf seperti "web", "ui", "ux", "dp"), harus cocok sebagai kata utuh
    if (kw.length <= 3) {
      return words.includes(kw);
    }
    return norm.includes(kw);
  });

  if (isMatched && fromNumber) {
    activeKaryaKitaSessions.set(fromNumber, now);
  }

  return isMatched;
}

/**
 * Utilitas untuk mengosongkan riwayat nomor aktif (berguna untuk testing)
 */
export function clearActiveSessions(): void {
  activeKaryaKitaSessions.clear();
}

/**
 * Normalisasi teks input pengguna untuk pencarian keyword yang tangguh
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Menghasilkan balasan berbasis Local Knowledge Engine yang cerdas
 */
export function getSmartKnowledgeReply(userMessage: string, senderName?: string): string {
  const norm = normalizeText(userMessage);
  const nameTag = senderName && senderName.trim() !== "" ? `Kak ${senderName}` : "Kak";

  // 1. Cek Human Handover / Hubungi Perwakilan Tim
  if (isHumanHandoverRequested(userMessage)) {
    return BOT_PERSONA.handoverMessage;
  }

  // 1.0 Intent Khusus: Pesan Otomatis dari Tombol "Daftar / Bayar via WhatsApp" di Website
  const isWebAcademyCheckout =
    norm.includes("daftar membayar workshop") ||
    norm.includes("paket tiket") ||
    (norm.includes("jadwal live") && norm.includes("nama lengkap")) ||
    norm.includes("menanyakan instruksi pembayarannya");
  if (isWebAcademyCheckout) {
    return `🎓 *Konfirmasi Pendaftaran Workshop KaryaKita AI Academy*

Halo ${nameTag}! Data pendaftaran Workshop *KaryaKita AI Academy* Anda sudah kami terima di WhatsApp resmi studio. 🙏

Tim Admin & Keuangan kami (*Novita Rani - CFO* / tim AI Academy) akan segera membalas chat ini untuk mengirimkan *instruksi pembayaran resmi* (Early Bird Rp45.000 / Reguler Rp55.000, via BSI atau QRIS 0% admin) serta mengamankan kursi & tautan kelas live Anda.

Mohon ditunggu sebentar ya, tim kami segera merespons langsung di nomor ini!`;
  }

  const orderCodeMatch = userMessage.match(/\b(KK-\d{6}-\d{4})\b/i);
  const isWebOrderPayment =
    Boolean(orderCodeMatch) ||
    norm.includes("kode order") ||
    norm.includes("nominal tagihan") ||
    norm.includes("dp 50 tahap awal") ||
    norm.includes("pembayaran melalui whatsapp resmi") ||
    norm.includes("melakukan pembayaran layanan karyakita");
  if (isWebOrderPayment) {
    const codeLabel = orderCodeMatch ? orderCodeMatch[1].toUpperCase() : null;
    return `💳 *Konfirmasi Pembayaran Resmi KaryaKita Studio*

Halo ${nameTag}! Terima kasih telah menghubungi WhatsApp resmi KaryaKita${codeLabel ? ` untuk tiket pesanan *${codeLabel}*` : ""}. 🙏

Tim Admin & CFO kami (*Novita Rani*) telah menerima permintaan pembayaran Anda dan akan segera mengirimkan rincian invoice serta instruksi penyelesaian (*Akad Ijarah Syariah*, Zero Riba) langsung di chat WhatsApp ini.${
      codeLabel
        ? `\n\n🔍 *Portal Monitoring Progres Proyek:*\nhttps://karyakita-ai.vercel.app/monitor/${codeLabel}`
        : ""
    }

Mohon ditunggu sebentar ya, perwakilan kami segera membalas di nomor ini!`;
  }

  // 1.1 Intent Khusus: Pesan Proyek & Alur Order B2B
  const orderKeywords = [
    "pesan proyek", "order proyek", "mau pesan proyek", "mau pesan", "mau order",
    "bikin proyek", "buat proyek", "cara pesan", "cara order", "link order",
    "form order", "formulir order", "formulir pemesanan", "alur pemesanan",
    "bagaimana cara pesan", "gimana cara order", "order b2b", "pesan web", "pesan desain"
  ];
  const hasSpecificUnitTopic = [
    "video", "reels", "tiktok", "affiliate", "afiliasi",
    "logo", "figma", "landing page", "landingpage", "spss", "skripsi",
    "workshop", "academy", "bundle", "bundling"
  ].some((u) => norm.includes(u));
  if (!hasSpecificUnitTopic && orderKeywords.some((k) => norm.includes(k))) {
    return `📝 *Panduan Pemesanan & Pembayaran Resmi KaryaKita*

Halo ${nameTag}! Untuk menjamin transparansi akad dan kemudahan layanan, alur pemesanan proyek B2B kami berlangsung cepat langsung via WhatsApp resmi:

🚀 *3 Langkah Mudah Memesan Proyek:*
1️⃣ *Pilih Layanan & Isi Spesifikasi:*
   👉 https://karyakita-ai.vercel.app/order
   Pilih unit layanan (*WebTech, Design, Assist & Data, Media, atau Bundling*) untuk membuat kode tiket pesanan Anda.
2️⃣ *Pembayaran & Akad Syariah DP 50% via WhatsApp Resmi:*
   Setelah menekan tombol *Bayar & Hubungi WhatsApp Resmi*, tim Admin & CFO kami (*Novita Rani*) akan langsung mengirimkan invoice resmi & memandu pembayaran Anda di chat WhatsApp ini (${OFFICIAL_WA.display}). Transaksi bebas gharar & tanpa denda bunga riba!
3️⃣ *Akses Portal Monitoring Real-Time:*
   Setelah pembayaran terkonfirmasi, Anda mendapatkan tautan monitoring live (https://karyakita-ai.vercel.app/monitor/[orderCode]) yang tersinkronisasi dengan *KaryaKita Hub OS*.

💬 Ingin langsung konsultasi sebelum membuat tiket? Ketik *hubungi perwakilan tim* untuk berdiskusi langsung dengan tim kami!`;
  }

  // 2. Intent: Sapaan / Salam / Greeting
  const greetingKeywords = [
    "halo", "hello", "hai", "hi", "hey", "helo",
    "assalamu", "assalamualaikum", "assalam", "samlikum", "salam",
    "selamat pagi", "selamat siang", "selamat sore", "selamat malam",
    "ping", "halo bot", "karyakita"
  ];
  const words = norm.split(" ");
  const isGreetingWord = words.some((w) => ["pagi", "siang", "sore", "malam", "halo", "hai", "p", "tes", "test"].includes(w));
  if (
    (greetingKeywords.some((k) => norm.includes(k)) || isGreetingWord) &&
    norm.length < 35 &&
    !norm.includes("video") &&
    !norm.includes("bundle") &&
    !norm.includes("harga") &&
    !norm.includes("web")
  ) {
    return `Halo ${nameTag}! Selamat datang di *KaryaKita AI & Venture Studio*. 🙏

Kami adalah venture studio digital yang digerakkan oleh 7 mahasiswa Sistem Informasi STMIK Tazkia, siap membantu bisnis & institusi Anda dengan solusi digital modern berstandar syariah.

Ada yang bisa kami bantu hari ini? Anda bisa menanyakan seputar:
1️⃣ *Website & Landing Page* (KaryaKita WebTech)
2️⃣ *Workshop AI Academy* (Early Bird Rp45.000 untuk 30 kursi pertama)
3️⃣ *Desain Logo & UI/UX* (KaryaKita Design)
4️⃣ *Olah Data & Pitch Deck* (KaryaKita Assist & Data)
5️⃣ *Video Konten & Affiliate* (KaryaKita Media)
💰 *Daftar Harga & Paket Bundling*

📌 *Perintah Cepat:*
• Ketik *pesan proyek* untuk membuka form order & skema DP 50%
• Ketik *hubungi perwakilan tim* untuk berdiskusi langsung dengan PIC
Website resmi: https://karyakita-ai.vercel.app`;
  }

  // 3. Intent: Workshop AI Academy (Early Bird Rp45.000, normal Rp55.000)
  const aiKeywords = [
    "academy", "ai academy", "workshop", "pelatihan", "kelas ai",
    "belajar ai", "webinar", "materi ai", "prompt", "sertifikat",
    "batch 1", "early bird", "45.000", "45rb", "55.000", "55rb", "daftar ai",
    "kursus", "training ai"
  ];
  if (aiKeywords.some((k) => norm.includes(k))) {
    return `🎓 *KaryaKita AI Academy*

Program edukasi & akselerasi kecerdasan buatan praktis untuk mahasiswa, profesional, dan pelaku usaha.

🔥 *Workshop Publik AI One-to-Many*
• Harga Early Bird (30 kursi pertama): *Rp45.000* (harga normal Rp55.000)
• Fasilitas: Akses live interactive, template AI prompt siap pakai, studi kasus nyata, dan e-sertifikat resmi.
• Pembayaran: 100% lunas di muka via transfer BSI 7350300672 a.n. Syauqi Muhammad Al Fatih atau QRIS resmi (0% biaya admin), lalu bukti dikonfirmasi via WhatsApp resmi ini (${OFFICIAL_WA.display}).

📌 *Layanan Korporat / In-House:*
• Corporate In-House AI Training: *Rp3.000.000* (hingga 15 peserta)
• Executive AI Advisory (1-on-1): *Rp1.300.000*

🔗 *Lihat Jadwal Live & Formulir Pendaftaran:*
https://karyakita-ai.vercel.app/daftar/ai-academy

Atau balas chat ini dengan nama & email Anda agar tim kami langsung membantu pendaftaran workshop ya ${nameTag}!`;
  }

  // 4. Intent: WebTech / Website / Landing Page
  const webKeywords = [
    "web", "website", "landing page", "landingpage", "webtech",
    "nextjs", "frontend", "backend", "dashboard", "aplikasi web",
    "custom web", "bikin web", "jasa web", "buat web", "buatkan web"
  ];
  if (webKeywords.some((k) => norm.includes(k))) {
    return `💻 *KaryaKita WebTech*

Layanan pembuatan website modern berbasis *Next.js App Router* dan cloud serverless yang cepat, responsif di ponsel, dan SEO-friendly. Semua paket sudah termasuk *Garansi Teknis 1 Tahun*.

📋 *Pilihan Paket:*
1. *High-Converting Landing Page*: *Rp2.700.000* (DP 50%: Rp1.350.000)
   Cocok untuk promosi produk, UMKM, personal branding, & event. Belum termasuk domain baru (opsional +Rp750.000 domain Hostinger tahun pertama).
2. *Modern Corporate Website*: *Rp5.100.000* (DP 50%: Rp2.550.000)
   5–7 halaman, CMS mandiri, email domain bisnis, & sudah termasuk domain Hostinger tahun pertama.
3. *Custom Web App & Dashboard*: Mulai *Rp7.900.000* (DP 50%: Rp3.950.000)
   Sistem database (Neon PostgreSQL), login role-based, & manajemen operasional. Sudah termasuk domain Hostinger tahun pertama.
4. *Fast-Track Dashboard Growth*: *Rp9.200.000* (14–16 hari kerja, termasuk domain tahun pertama)
5. *Fast-Track Dashboard Scale-Up*: *Rp11.800.000* (17–20 hari kerja, termasuk domain tahun pertama)

🛡️ *Skema Pembayaran Syariah:*
DP 50% di muka sebagai pengikat komitmen produksi (Akad Ijarah), pelunasan 50% setelah website selesai dan disetujui bersama (*zero riba*).

🔗 *Formulir Pemesanan Resmi:*
https://karyakita-ai.vercel.app/order?unit=webtech`;
  }

  // 5. Intent: Design / Logo / UI UX / Branding
  const designKeywords = [
    "desain", "design", "logo", "figma", "ui", "ux", "branding",
    "visual identity", "mockup", "brand guideline", "identitas visual",
    "bikin logo", "jasa logo"
  ];
  if (designKeywords.some((k) => norm.includes(k))) {
    return `🎨 *KaryaKita Design*

Identitas visual dan desain antarmuka digital yang berkarakter kuat, estetik, dan fungsional.

📋 *Pilihan Paket:*
• *Starter Brand Asset*: *Rp750.000* (DP 50%: Rp375.000)
  Logo vektor (3 konsep), palet warna, panduan tipografi, & master file (AI/PNG/SVG).
• *Corporate Brand Guidelines*: *Rp1.650.000* (DP 50%: Rp825.000)
  Brand guideline book, kartu nama, kop surat, map bisnis, & mockup kemasan.
• *UI/UX Prototype Studio*: *Rp2.200.000* (DP 50%: Rp1.100.000)
  High-fidelity wireframe, sistem komponen Figma, dan interactive prototype aplikasi.

🔗 *Formulir Pemesanan Desain:*
https://karyakita-ai.vercel.app/order?unit=design`;
  }

  // 6. Intent: Assist & Data / Skripsi / Olah Data / SOP / Pitch Deck
  const dataKeywords = [
    "data", "olah data", "statistik", "spss", "analisis data",
    "skripsi", "tesis", "sop", "pitch deck", "pitchdeck",
    "feasibility", "kelayakan", "studi kelayakan", "assist", "bantu data"
  ];
  if (dataKeywords.some((k) => norm.includes(k))) {
    return `📊 *KaryaKita Assist & Data*

Dukungan riset data, olah data statistik kuantitatif, dan penyusunan dokumen bisnis strategis. Semua paket termasuk *Garansi Data & Rumus 1 Tahun*.

📋 *Pilihan Paket:*
• *Data Cleaning & Statistical Analysis*: Mulai *Rp750.000* (DP 50%: Rp375.000)
  Olah data SPSS/Python, uji instrumen (validitas/reliabilitas), regresi, & interpretasi ilmiah.
• *Executive Pitch Deck & SOP*: *Rp1.300.000* (DP 50%: Rp650.000)
  Slide presentasi bisnis persuasif untuk investor & dokumen standar operasional rapi.
• *Feasibility Study & Market Research*: *Rp2.200.000* (DP 50%: Rp1.100.000)
  Riset pasar mendalam, proyeksi keuangan & BEP, dan analisis kelayakan investasi.

🔗 *Konsultasi & Order Layanan Data:*
https://karyakita-ai.vercel.app/order?unit=assist`;
  }

  // 7. Intent: Media & Affiliate / Video
  const mediaKeywords = [
    "media", "video", "affiliate", "tiktok", "reels", "konten",
    "promosi video", "video produk", "afiliasi", "komisi",
    "co selling", "marketing", "bikin video"
  ];
  if (mediaKeywords.some((k) => norm.includes(k))) {
    return `🎬 *KaryaKita Media & Affiliate*

Produksi video promosi berkonversi tinggi dan jaringan promosi afiliasi digital.

📋 *Pilihan Paket:*
• *Single Performance Video*: *Rp300.000* (DP 50%: Rp150.000)
  1 video vertikal (Reels/TikTok) dengan hook persuasif, audio jernih, & visual dinamis.
• *Monthly Growth (10 Video)*: *Rp2.200.000* (DP 50%: Rp1.100.000)
  Paket konten video bulanan terencana untuk membangun konsistensi brand Anda.
• *Dedicated Affiliate Co-Selling*: bagi hasil 10%–25% per penjualan berhasil, tanpa biaya di muka (Akad Ju'alah).

🔗 *Formulir Pemesanan Media:*
https://karyakita-ai.vercel.app/order?unit=media`;
  }

  // 8. Intent: Bundling / Paket Hemat
  const bundleKeywords = [
    "bundle", "bundling", "paket hemat", "paket lengkap", "launchpad",
    "transformasi", "semua layanan", "paket komplit", "borongan"
  ];
  if (bundleKeywords.some((k) => norm.includes(k))) {
    return `🚀 *Paket Bundling Ekosistem KaryaKita*

Gabungkan 2 sampai 5 layanan dan dapatkan potongan otomatis:
• 2 Layanan: hemat *10%*
• 3 Layanan: hemat *15%*
• 4 Layanan: hemat *20%*
• 5 Layanan: hemat *25%*

📋 *Contoh Bundling Unggulan:*
1. *Design + WebTech (Brand & Launchpad)*: *Rp3.915.000* (normal Rp4.350.000)
   Corporate Brand Guidelines + Landing Page, Garansi 1 Tahun (WebTech).
2. *Design + WebTech + Media (Growth Accelerator)*: *Rp5.567.500* (normal Rp6.550.000)
3. *Complete Ecosystem (5 Layanan)*: mulai *Rp8.812.500* (normal Rp11.750.000)
   Tersedia skala Starter, Corporate (Rp10.612.500), & Pro (Rp12.712.500).

🧮 *Rakit Paket Sendiri & Lihat 26 Kombinasi:*
https://karyakita-ai.vercel.app/harga

🔗 *Formulir Pemesanan Bundling:*
https://karyakita-ai.vercel.app/order?unit=bundle`;
  }

  // 9. Intent: Pricelist / Daftar Harga / Biaya
  const priceKeywords = [
    "harga", "price", "pricelist", "daftar harga", "tarif",
    "biaya", "ongkos", "bayar berapa", "berapaan", "fee"
  ];
  if (priceKeywords.some((k) => norm.includes(k))) {
    return `💰 *Daftar Harga Resmi Layanan KaryaKita:*\n
🎨 *1. KaryaKita Design:* Mulai Rp750 rb (Logo, Branding, UI/UX Figma)
💻 *2. KaryaKita WebTech:* Mulai Rp2,7 jt (Landing Page, Corporate Web, Web App, Fast-Track Dashboard) · Garansi 1 Tahun
📊 *3. KaryaKita Assist & Data:* Mulai Rp750 rb (Olah data SPSS, Pitch Deck, SOP, Studi Kelayakan) · Garansi 1 Tahun
🎬 *4. KaryaKita Media:* Mulai Rp300 rb (Video Reels/TikTok & Affiliate Co-Selling)
🎓 *5. KaryaKita AI Academy:* Workshop *Rp55.000* (Early Bird Rp45.000) · Corporate Training Rp3 jt
🚀 *Bundling 2–5 Layanan:* hemat otomatis 10%–25%

🧮 Daftar lengkap & kalkulator bundling: https://karyakita-ai.vercel.app/harga

🛡️ Semua pengerjaan proyek B2B menerapkan *Akad Syariah DP 50% di muka* dan pelunasan setelah selesai.

🔗 *Formulir Pemesanan & Hitung Estimasi:*
https://karyakita-ai.vercel.app/order`;
  }

  // 10. Intent: Pembayaran / Rekening / Transfer / Skema Syariah / Metode Pembayaran
  const paymentKeywords = [
    "pembayaran", "bayar", "rekening", "bsi", "transfer", "invoice",
    "akad", "syariah", "ijarah", "dp", "denda", "bunga", "riba", "norek",
    "gopay", "dana", "ovo", "shopeepay", "linkaja", "bca", "bri", "mandiri", "bni",
    "virtual account", "qris", "metode pembayaran"
  ];
  if (paymentKeywords.some((k) => norm.includes(k))) {
    return `🛡️ *Metode Pembayaran Resmi KaryaKita Studio*

Pembayaran hanya melalui dua kanal resmi, lalu bukti transfer dikonfirmasi di chat WhatsApp resmi ini (${OFFICIAL_WA.display}) bersama Admin & CFO (*Novita Rani*):
• Transfer langsung *Bank Syariah Indonesia (BSI) 7350300672* a.n. *Syauqi Muhammad Al Fatih*
• *QRIS resmi KaryaKita* (0% biaya admin)


1. *Proyek B2B (Akad Ijarah bi al-'Amal):* DP 50% di muka sebagai komitmen pengerjaan dan pelunasan 50% setelah hasil disetujui bersama (*Zero Riba*, bebas denda bunga).
2. *Workshop Publik AI Academy:* Lunas di awal *Rp55.000* (Early Bird 30 kursi pertama *Rp45.000*).
3. *Konfirmasi Cepat & Personal:* Sebutkan paket/layanan atau kode order Anda (*KK-...*) di chat ini, tim keuangan kami akan segera mengirimkan invoice resmi & panduan pembayarannya.

📌 Ketik *hubungi admin* jika Anda siap menyelesaikan pembayaran sekarang, atau isi formulir awal di https://karyakita-ai.vercel.app/order`;
  }

  // 11. Intent: Portofolio & Sistem yang Sudah Dibuat
  const portfolioKeywords = [
    "portofolio", "portfolio", "contoh web", "hasil karya", "karya",
    "project", "proyek", "studi kasus", "si26", "karyakita hub", "edulms"
  ];
  if (portfolioKeywords.some((k) => norm.includes(k))) {
    return `🌐 *Portofolio & Karya Nyata KaryaKita*

Kami telah merancang dan mengoperasikan sistem digital live:

1. *KaryaKita Hub* (https://karyakita-hub.vercel.app/)
Pusat komando operasional internal venture studio untuk manajemen tugas 7 anggota, presensi kilat, dan tata kelola keuangan syariah.

2. *SI.26 Class Information Hub* (https://hub-si26.vercel.app/)
Portal informasi kelas resmi untuk 41 mahasiswa Sistem Informasi STMIK Tazkia yang mengelola kas transparan, presensi berbasis NIM, dan deadline tugas.

3. *EduLMS SMA* (https://edulms-sma.vercel.app/)
Demo live white-label LMS & manajemen sekolah Kurikulum Merdeka: 4 peran, presensi QR, CBT, dan e-Rapor (memakai data sekolah demonstrasi).

Lihat tampilan dan solusi lengkapnya di website kami:
🔗 https://karyakita-ai.vercel.app/#portofolio`;
  }

  // 12. Intent: Tentang Studio / Lokasi / Tim / Pendiri
  const aboutKeywords = [
    "siapa", "tentang", "lokasi", "alamat", "kantor", "tazkia",
    "bogor", "kampus", "pendiri", "founder", "alfatih", "tim", "latar belakang"
  ];
  if (aboutKeywords.some((k) => norm.includes(k))) {
    return `🏢 *Tentang KaryaKita AI & Venture Studio*

KaryaKita adalah AI & Venture Studio yang diinisiasi oleh 7 mahasiswa program studi Sistem Informasi STMIK Tazkia, Bogor, di bawah kepemimpinan *Syauqi Muhammad Al Fatih (Alfatih)*.

📍 *Lokasi:* Sentul City, Bogor, Jawa Barat (Kampus STMIK Tazkia).
Prinsip kerja kami berlandaskan nilai-nilai etika Islam: Shiddiq, Amanah, Fathanah, dan Tabligh.

Informasi lengkap profil tim:
🔗 https://karyakita-ai.vercel.app/#tim`;
  }

  // 13. Default Smart Directory (Pengganti pesan kendala teknis)
  return `Halo ${nameTag}! Terima kasih telah menghubungi *KaryaKita AI & Venture Studio*. 🙏

Kami siap membantu kebutuhan digitalisasi, pengembangan web, desain, olah data, dan pelatihan AI untuk bisnis maupun organisasi Anda.

Berikut panduan layanan kami:
1️⃣ *KaryaKita WebTech*: Landing page & web app cepat (mulai Rp2,7 jt)
2️⃣ *KaryaKita AI Academy*: Workshop AI praktis (Early Bird Rp45.000)
3️⃣ *KaryaKita Design*: Logo & UI/UX Figma (mulai Rp750 rb)
4️⃣ *KaryaKita Assist & Data*: Olah data statistik, SOP & Pitch Deck (mulai Rp750 rb)
5️⃣ *KaryaKita Media*: Video performa TikTok/Reels & Affiliate co-selling

🔗 *Tautan Resmi:*
• Website Utama: https://karyakita-ai.vercel.app
• Formulir Order Proyek (DP 50% via WhatsApp): https://karyakita-ai.vercel.app/order
• Jadwal Live & Daftar AI Academy: https://karyakita-ai.vercel.app/daftar/ai-academy

📌 *Perintah Cepat Chat:*
• Ketik *pembayaran* atau sebutkan kode order untuk dipandu bayar di WA ini
• Ketik *pesan proyek* untuk panduan pemesanan & monitoring real-time
• Ketik *hubungi perwakilan tim* untuk berdiskusi langsung dengan PIC`;
}
