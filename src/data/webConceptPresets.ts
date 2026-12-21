// ─────────────────────────────────────────────────────────────────────────────
// Studio Konsep & Prototype Web (/konsep-web)
// 5 pustaka pembangun: bidang usaha, tipe website, tema visual, modul seksi,
// dan fitur tambahan. Semua teks sampel memakai placeholder {nama}, {kota},
// dan {bidang} yang diisi dari input klien di sisi browser.
// ─────────────────────────────────────────────────────────────────────────────

// ── Pustaka 1: Bidang usaha, organisasi & instansi ───────────────────────────

export type PresetGroupId = "bisnis" | "pendidikan" | "komunitas";

export const PRESET_GROUPS: { id: PresetGroupId; label: string }[] = [
  { id: "bisnis", label: "Bisnis, UMKM & Korporasi" },
  { id: "pendidikan", label: "Pendidikan, Sosial & Keagamaan" },
  { id: "komunitas", label: "Komunitas, Instansi & Personal" },
];

/** Kunci ikon; dipetakan ke ikon lucide di komponen. */
export type PresetIconKey =
  | "teknik"
  | "kuliner"
  | "fashion"
  | "properti"
  | "otomotif"
  | "klinik"
  | "profesional"
  | "pabrik"
  | "travel"
  | "agro"
  | "sekolah"
  | "kampus"
  | "yayasan"
  | "masjid"
  | "kursus"
  | "komunitas"
  | "instansi"
  | "personal"
  | "kustom";

export interface ConceptItem {
  name: string;
  category: string;
  label: string;
  price: string;
}

export interface ConceptTier {
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
}

export interface ConceptPreset {
  id: string;
  group: PresetGroupId;
  label: string;
  /** Label pendek untuk kartu pilihan. */
  short: string;
  icon: PresetIconKey;
  keywords: string;
  theme: ThemeId;
  archetype: ArchetypeId;
  sampleName: string;
  sampleTagline: string;
  sampleCity: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  catalogTitle: string;
  about: string;
  stats: [string, string][];
  items: ConceptItem[];
  advantages: [string, string][];
  steps: [string, string][];
  gallery: string[];
  tiers: ConceptTier[];
  testimonials: [string, string, string][];
  faqs: [string, string][];
  hours: string;
  admins: string[];
  dashboard: {
    entity: string;
    kpis: [string, string, string][];
  };
}

const item = (name: string, category: string, label: string, price: string): ConceptItem => ({
  name,
  category,
  label,
  price,
});

const tier = (
  name: string,
  price: string,
  features: string[],
  highlight = false
): ConceptTier => ({ name, price, features, highlight });

export const CUSTOM_PRESET_ID = "kustom";

export const conceptPresets: ConceptPreset[] = [
  // ── Grup 1: Bisnis, UMKM & Korporasi ──────────────────────────────────────
  {
    id: "alat-teknik",
    group: "bisnis",
    label: "Alat Teknik, Besi Baja & Bahan Bangunan",
    short: "Alat Teknik & Baja",
    icon: "teknik",
    keywords: "besi baja bangunan material toko teknik perkakas hardware",
    theme: "industrial",
    archetype: "company",
    sampleName: "Sentosa Baja Teknik",
    sampleTagline: "Pemasok besi baja & alat teknik terpercaya",
    sampleCity: "Bekasi",
    heroTitle: "Besi Baja & Alat Teknik Siap Kirim untuk Proyek di {kota}",
    heroSubtitle:
      "{nama} menyediakan material konstruksi, alat teknik, dan perkakas proyek dengan stok jelas serta penawaran harga cepat via WhatsApp.",
    primaryCta: "Minta Penawaran via WA",
    secondaryCta: "Lihat Katalog",
    catalogTitle: "Katalog Produk Teknik",
    about:
      "{nama} melayani kontraktor, bengkel, dan pemilik proyek di {kota} dan sekitarnya. Kami mengutamakan stok yang jelas, harga yang transparan, dan pengiriman tepat waktu.",
    stats: [
      ["1.200+", "Item ready stock"],
      ["350+", "Proyek terlayani"],
      ["H+1", "Pengiriman area kota"],
    ],
    items: [
      item("Besi Beton Ulir 10 mm SNI", "Besi & Baja", "Ready Stock", "Rp92.000/batang"),
      item("Baja Ringan C75 Tebal 0,75", "Besi & Baja", "Ready Stock", "Rp98.000/batang"),
      item("Mesin Bor Listrik 13 mm", "Alat Teknik", "Garansi Resmi", "Rp685.000/unit"),
      item("Semen Portland 50 kg", "Bahan Bangunan", "Harga Grosir", "Rp68.000/sak"),
    ],
    advantages: [
      ["Stok Real-Time", "Ketersediaan barang diperbarui setiap hari agar proyek tidak tertunda."],
      ["Harga Proyek", "Potongan khusus untuk pembelian partai besar dan kontraktor langganan."],
      ["Armada Sendiri", "Pengiriman truk dan pikap langsung ke lokasi proyek."],
    ],
    steps: [
      ["Pilih Produk", "Cari material di katalog atau kirim daftar kebutuhan proyek."],
      ["Terima Penawaran", "Tim kami mengirim harga dan estimasi ongkos kirim via WhatsApp."],
      ["Barang Dikirim", "Material diantar ke lokasi sesuai jadwal yang disepakati."],
    ],
    gallery: ["Gudang material utama", "Pengiriman ke proyek perumahan", "Display alat teknik", "Bongkar muat besi beton"],
    tiers: [
      tier("Pembelian Eceran", "Harga Etalase", ["Tanpa minimal order", "Ambil di toko", "Nota resmi"]),
      tier("Paket Proyek", "Diskon s.d. 7%", ["Minimal Rp10 juta", "Gratis antar area kota", "Termin pembayaran"], true),
      tier("Kontraktor Langganan", "Harga Khusus", ["Akun kontraktor", "Prioritas stok", "Laporan pembelian bulanan"]),
    ],
    testimonials: [
      ["Pak Darmawan", "Kontraktor Perumahan", "Penawaran harga cepat keluar dan barang datang sesuai jadwal. Proyek jadi lancar."],
      ["Bu Ratna", "Pemilik Bengkel Las", "Stoknya lengkap, tinggal kirim daftar lewat WhatsApp lalu diantar."],
    ],
    faqs: [
      ["Apakah bisa minta penawaran untuk daftar material proyek?", "Bisa. Kirim daftar kebutuhan lewat WhatsApp, tim {nama} akan membalas dengan penawaran lengkap."],
      ["Apakah melayani pengiriman ke luar {kota}?", "Ya, kami melayani pengiriman ke kota sekitar dengan ongkos kirim sesuai jarak dan tonase."],
      ["Apakah produk berstandar SNI?", "Seluruh besi beton dan semen yang kami jual berstandar SNI dan dilengkapi nota resmi."],
    ],
    hours: "Senin – Sabtu, 07.30 – 17.00 WIB",
    admins: ["Admin Penawaran Proyek", "Admin Eceran & Toko", "Admin Pengiriman"],
    dashboard: {
      entity: "Permintaan Penawaran",
      kpis: [
        ["Penawaran Bulan Ini", "148", "+12%"],
        ["Nilai Penawaran", "Rp1,8 M", "+9%"],
        ["Order Terkonfirmasi", "61", "+6%"],
        ["Item Stok Menipis", "14", "-3"],
      ],
    },
  },
  {
    id: "kuliner",
    group: "bisnis",
    label: "Kuliner, Kafe, Restoran & Katering Halal",
    short: "Kuliner & Katering Halal",
    icon: "kuliner",
    keywords: "makanan minuman restoran kafe katering warung frozen food halal",
    theme: "warm",
    archetype: "landing",
    sampleName: "Dapur Nusantara",
    sampleTagline: "Masakan rumahan halal, hangat setiap hari",
    sampleCity: "Bogor",
    heroTitle: "Masakan Halal Hangat, Siap Antar di {kota}",
    heroSubtitle:
      "{nama} menyajikan menu rumahan pilihan untuk makan siang, acara keluarga, hingga katering kantor. Pesan cukup lewat WhatsApp.",
    primaryCta: "Pesan via WhatsApp",
    secondaryCta: "Lihat Menu",
    catalogTitle: "Menu Unggulan",
    about:
      "Berawal dari dapur keluarga di {kota}, {nama} kini melayani ratusan pesanan setiap pekan dengan bahan segar, bumbu asli, dan proses halal yang terjaga.",
    stats: [
      ["4,9/5", "Rating pelanggan"],
      ["25.000+", "Porsi tersaji"],
      ["30 menit", "Rata-rata antar"],
    ],
    items: [
      item("Nasi Liwet Ayam Bakar", "Makanan Utama", "Terlaris", "Rp32.000"),
      item("Paket Katering Kantor", "Katering", "Min. 20 Porsi", "Rp28.000/porsi"),
      item("Es Kopi Susu Gula Aren", "Minuman", "Favorit", "Rp18.000"),
      item("Tumpeng Mini Syukuran", "Acara", "Pesan H-1", "Rp350.000"),
    ],
    advantages: [
      ["Bahan Segar Harian", "Sayur, daging, dan bumbu dibeli setiap pagi dari pemasok lokal."],
      ["Proses Halal", "Bahan dan dapur dikelola sesuai prinsip halal yang terjaga."],
      ["Antar Tepat Waktu", "Kurir internal untuk pesanan kantor dan acara."],
    ],
    steps: [
      ["Pilih Menu", "Lihat menu dan tentukan jumlah porsi."],
      ["Konfirmasi via WA", "Admin mengonfirmasi pesanan, alamat, dan jam antar."],
      ["Makanan Diantar", "Pesanan tiba hangat sesuai jadwal."],
    ],
    gallery: ["Suasana ruang makan", "Persiapan katering kantor", "Menu nasi liwet", "Tumpeng acara keluarga"],
    tiers: [
      tier("Paket Hemat", "Rp25.000/porsi", ["Nasi + lauk + sayur", "Air mineral", "Min. 10 porsi"]),
      tier("Paket Kantor", "Rp35.000/porsi", ["2 lauk pilihan", "Buah & kerupuk", "Gratis antar"], true),
      tier("Paket Acara", "Rp55.000/porsi", ["Prasmanan lengkap", "Pramusaji", "Dekorasi meja"]),
    ],
    testimonials: [
      ["Mbak Sari", "Staf HRD Perusahaan", "Katering kantor selalu tepat waktu dan rasanya konsisten enak."],
      ["Pak Hendra", "Pelanggan Setia", "Pesan lewat WhatsApp gampang, nasi liwetnya juara."],
    ],
    faqs: [
      ["Berapa minimal pesanan katering?", "Minimal 20 porsi untuk katering kantor dan 10 porsi untuk paket hemat."],
      ["Apakah melayani antar ke seluruh {kota}?", "Ya, gratis antar untuk radius 5 km dan berbayar ringan di atasnya."],
      ["Apakah bahan dan proses masaknya halal?", "Seluruh bahan dan proses di dapur {nama} dijaga sesuai prinsip halal."],
    ],
    hours: "Setiap hari, 08.00 – 21.00 WIB",
    admins: ["Admin Pesanan Harian", "Admin Katering & Acara", "Admin Kurir"],
    dashboard: {
      entity: "Pesanan",
      kpis: [
        ["Pesanan Hari Ini", "86", "+14%"],
        ["Omzet Bulan Ini", "Rp42,5 Jt", "+11%"],
        ["Katering Terjadwal", "9", "+2"],
        ["Rating Rata-rata", "4,9", "+0,1"],
      ],
    },
  },
  {
    id: "fashion",
    group: "bisnis",
    label: "Fashion, Butik & Ritel Produk",
    short: "Fashion & Ritel",
    icon: "fashion",
    keywords: "baju busana muslim butik hijab ritel toko pakaian sepatu tas",
    theme: "apple",
    archetype: "company",
    sampleName: "Laras Modest Wear",
    sampleTagline: "Busana muslimah modern untuk setiap momen",
    sampleCity: "Bandung",
    heroTitle: "Koleksi Busana Muslimah Terbaru dari {kota}",
    heroSubtitle:
      "{nama} menghadirkan gamis, tunik, dan hijab dengan bahan nyaman serta potongan modern. Tersedia di WhatsApp dan marketplace resmi.",
    primaryCta: "Belanja via WhatsApp",
    secondaryCta: "Lihat Koleksi",
    catalogTitle: "Koleksi Terbaru",
    about:
      "{nama} lahir dari keinginan menghadirkan busana sopan yang tetap modis. Setiap koleksi dirancang dan dijahit di {kota} dengan kontrol kualitas ketat.",
    stats: [
      ["40+", "Model per musim"],
      ["18.000+", "Pelanggan puas"],
      ["S–XXL", "Pilihan ukuran"],
    ],
    items: [
      item("Gamis Linen Aira", "Gamis", "Koleksi Baru", "Rp289.000"),
      item("Tunik Katun Nayla", "Atasan", "S, M, L, XL", "Rp179.000"),
      item("Hijab Voal Premium", "Hijab", "12 Warna", "Rp85.000"),
      item("Set Kulot & Blouse", "Setelan", "Terlaris", "Rp249.000"),
    ],
    advantages: [
      ["Bahan Adem", "Linen, katun, dan voal pilihan yang nyaman dipakai seharian."],
      ["Varian Lengkap", "Ukuran S sampai XXL dengan panduan ukuran yang jelas."],
      ["Tukar Ukuran Mudah", "Gratis tukar ukuran dalam 7 hari setelah barang diterima."],
    ],
    steps: [
      ["Pilih Koleksi", "Tentukan model, warna, dan ukuran."],
      ["Checkout", "Pesan lewat WhatsApp atau marketplace resmi."],
      ["Paket Dikirim", "Pesanan dikemas rapi dan dikirim di hari yang sama."],
    ],
    gallery: ["Lookbook koleksi lebaran", "Studio foto produk", "Proses jahit di workshop", "Toko offline"],
    tiers: [
      tier("Pembeli Satuan", "Harga Normal", ["Tanpa minimal", "Gratis tukar ukuran", "Kemasan eksklusif"]),
      tier("Reseller", "Diskon 20%", ["Min. 6 pcs campur", "Foto katalog gratis", "Grup info stok"], true),
      tier("Agen Kota", "Diskon 30%", ["Min. 24 pcs", "Wilayah eksklusif", "Materi promosi"]),
    ],
    testimonials: [
      ["Kak Dinda", "Pelanggan Bandung", "Bahannya adem dan jahitannya rapi. Sudah repeat order tiga kali."],
      ["Bu Wulan", "Reseller", "Katalognya jelas, stok selalu diperbarui di grup reseller."],
    ],
    faqs: [
      ["Bagaimana cara memilih ukuran yang tepat?", "Setiap produk dilengkapi tabel ukuran. Admin juga siap membantu via WhatsApp."],
      ["Apakah bisa tukar ukuran?", "Bisa, gratis tukar ukuran dalam 7 hari selama label masih terpasang."],
      ["Apakah {nama} membuka program reseller?", "Ya, cukup belanja minimal 6 pcs campur untuk mendapat harga reseller."],
    ],
    hours: "Senin – Sabtu, 09.00 – 20.00 WIB",
    admins: ["Admin Pembelian Satuan", "Admin Reseller", "Admin Retur & Tukar"],
    dashboard: {
      entity: "Pesanan",
      kpis: [
        ["Pesanan Bulan Ini", "412", "+18%"],
        ["Omzet", "Rp96 Jt", "+15%"],
        ["Reseller Aktif", "73", "+5"],
        ["Stok Menipis", "11", "-2"],
      ],
    },
  },
  {
    id: "properti",
    group: "bisnis",
    label: "Properti, Kontraktor & Jasa Arsitektur",
    short: "Properti & Kontraktor",
    icon: "properti",
    keywords: "rumah perumahan developer kontraktor renovasi arsitek interior bangun",
    theme: "navy",
    archetype: "company",
    sampleName: "Griya Karya Konstruksi",
    sampleTagline: "Bangun dan renovasi rumah tanpa drama",
    sampleCity: "Depok",
    heroTitle: "Bangun & Renovasi Rumah dengan Biaya Transparan di {kota}",
    heroSubtitle:
      "{nama} menangani desain, pembangunan, dan renovasi dengan RAB terbuka, jadwal tertulis, dan laporan progres mingguan.",
    primaryCta: "Jadwalkan Survei Lokasi",
    secondaryCta: "Lihat Proyek",
    catalogTitle: "Layanan & Tipe Proyek",
    about:
      "Sejak berdiri di {kota}, {nama} telah menyelesaikan ratusan proyek rumah tinggal dan ruko. Kami percaya bangunan yang baik dimulai dari perencanaan yang jujur.",
    stats: [
      ["240+", "Proyek selesai"],
      ["12 tahun", "Pengalaman"],
      ["100%", "RAB transparan"],
    ],
    items: [
      item("Bangun Rumah Baru Tipe 45", "Bangun Baru", "Termasuk Desain", "Mulai Rp4,2 Jt/m²"),
      item("Renovasi Dapur & Kamar Mandi", "Renovasi", "Selesai 3–4 Minggu", "Mulai Rp35 Jt"),
      item("Desain Arsitektur & 3D", "Desain", "2x Revisi", "Rp75.000/m²"),
      item("Tambah Lantai 2", "Renovasi", "Cek Struktur Gratis", "Mulai Rp3,8 Jt/m²"),
    ],
    advantages: [
      ["RAB Terbuka", "Rincian biaya per item pekerjaan disepakati sebelum mulai."],
      ["Laporan Mingguan", "Foto dan progres pekerjaan dikirim setiap pekan."],
      ["Garansi Struktur", "Garansi pemeliharaan setelah serah terima kunci."],
    ],
    steps: [
      ["Survei Lokasi", "Tim datang mengukur dan memahami kebutuhan Anda."],
      ["Desain & RAB", "Kami siapkan gambar kerja dan rincian biaya."],
      ["Pembangunan", "Pekerjaan berjalan sesuai jadwal dengan laporan rutin."],
    ],
    gallery: ["Rumah modern tropis", "Renovasi dapur minimalis", "Proyek ruko dua lantai", "Interior ruang keluarga"],
    tiers: [
      tier("Desain Saja", "Rp75.000/m²", ["Gambar kerja lengkap", "Visual 3D", "2x revisi"]),
      tier("Desain & Bangun", "Mulai Rp4,2 Jt/m²", ["Gratis desain", "RAB terbuka", "Garansi pemeliharaan"], true),
      tier("Renovasi", "Survei Gratis", ["Estimasi biaya cepat", "Tim tukang tetap", "Jadwal tertulis"]),
    ],
    testimonials: [
      ["Pak Rudi", "Pemilik Rumah", "RAB-nya jelas dari awal, tidak ada biaya tiba-tiba di tengah jalan."],
      ["Bu Laila", "Pemilik Ruko", "Laporan mingguan membuat saya tenang meski jarang ke lokasi."],
    ],
    faqs: [
      ["Apakah survei lokasi dikenakan biaya?", "Survei untuk area {kota} gratis. Di luar kota menyesuaikan jarak."],
      ["Bagaimana sistem pembayarannya?", "Pembayaran bertahap mengikuti progres pekerjaan yang disepakati di kontrak."],
      ["Apakah ada garansi setelah selesai?", "Ya, ada masa pemeliharaan setelah serah terima untuk perbaikan pekerjaan."],
    ],
    hours: "Senin – Sabtu, 08.00 – 17.00 WIB",
    admins: ["Admin Survei & Konsultasi", "Admin Proyek Berjalan", "Admin Keuangan"],
    dashboard: {
      entity: "Proyek",
      kpis: [
        ["Proyek Berjalan", "17", "+3"],
        ["Nilai Kontrak", "Rp6,4 M", "+12%"],
        ["Survei Terjadwal", "11", "+4"],
        ["Progres Rata-rata", "64%", "+8%"],
      ],
    },
  },
  {
    id: "otomotif",
    group: "bisnis",
    label: "Otomotif, Bengkel & Rental Kendaraan",
    short: "Otomotif & Rental",
    icon: "otomotif",
    keywords: "bengkel mobil motor servis rental sewa kendaraan cuci spare part",
    theme: "industrial",
    archetype: "landing",
    sampleName: "Prima Auto Service",
    sampleTagline: "Servis cepat, harga jujur, mekanik bersertifikat",
    sampleCity: "Tangerang",
    heroTitle: "Servis & Rental Kendaraan Terpercaya di {kota}",
    heroSubtitle:
      "{nama} melayani servis berkala, perbaikan, dan sewa kendaraan harian dengan estimasi biaya jelas sebelum dikerjakan.",
    primaryCta: "Booking Jadwal Servis",
    secondaryCta: "Lihat Layanan",
    catalogTitle: "Layanan & Armada",
    about:
      "{nama} hadir di {kota} dengan mekanik bersertifikat dan peralatan diagnostik modern. Setiap pekerjaan dimulai dengan estimasi biaya tertulis.",
    stats: [
      ["9.000+", "Kendaraan diservis"],
      ["45 menit", "Servis ringan"],
      ["24 unit", "Armada rental"],
    ],
    items: [
      item("Servis Berkala Mobil", "Servis", "Estimasi 1 Jam", "Mulai Rp350.000"),
      item("Tune Up & Scan Diagnostik", "Servis", "Hasil Tertulis", "Rp250.000"),
      item("Sewa Avanza + Sopir", "Rental", "12 Jam", "Rp550.000/hari"),
      item("Sewa Innova Lepas Kunci", "Rental", "24 Jam", "Rp650.000/hari"),
    ],
    advantages: [
      ["Estimasi di Awal", "Biaya dan suku cadang disampaikan sebelum pekerjaan dimulai."],
      ["Mekanik Bersertifikat", "Ditangani mekanik berpengalaman dengan alat diagnostik."],
      ["Garansi Servis", "Garansi pekerjaan bila keluhan yang sama muncul kembali."],
    ],
    steps: [
      ["Booking Jadwal", "Pilih layanan dan jam kedatangan lewat WhatsApp."],
      ["Cek & Estimasi", "Mekanik memeriksa dan mengirim estimasi biaya."],
      ["Selesai & Bayar", "Kendaraan siap, bayar sesuai estimasi yang disetujui."],
    ],
    gallery: ["Area servis utama", "Ruang tunggu pelanggan", "Armada rental siap jalan", "Peralatan diagnostik"],
    tiers: [
      tier("Servis Ringan", "Mulai Rp150.000", ["Ganti oli", "Cek 20 titik", "Cuci gratis"]),
      tier("Servis Berkala", "Mulai Rp350.000", ["Tune up lengkap", "Scan diagnostik", "Garansi pekerjaan servis"], true),
      tier("Rental Harian", "Mulai Rp550.000", ["Unit terawat", "Opsi sopir", "Asuransi perjalanan"]),
    ],
    testimonials: [
      ["Mas Andri", "Pemilik Mobil Keluarga", "Estimasi dikirim dulu lewat WA, jadi tidak kaget waktu bayar."],
      ["Bu Fitri", "Pelanggan Rental", "Mobil bersih, sopir ramah, dan tepat waktu menjemput."],
    ],
    faqs: [
      ["Apakah bisa booking servis untuk hari yang sama?", "Bisa selama slot tersedia. Cek jadwal kosong langsung via WhatsApp."],
      ["Apa syarat sewa lepas kunci?", "KTP, SIM A aktif, dan deposit yang dikembalikan setelah unit kembali."],
      ["Apakah {nama} melayani servis panggilan?", "Ya, untuk servis ringan di area {kota} dengan biaya kunjungan terjangkau."],
    ],
    hours: "Senin – Minggu, 08.00 – 18.00 WIB",
    admins: ["Admin Booking Servis", "Admin Rental", "Admin Suku Cadang"],
    dashboard: {
      entity: "Booking",
      kpis: [
        ["Booking Minggu Ini", "64", "+10%"],
        ["Unit Rental Keluar", "18/24", "+3"],
        ["Pendapatan Bulan Ini", "Rp118 Jt", "+7%"],
        ["Antrean Servis", "6", "-2"],
      ],
    },
  },
  {
    id: "klinik",
    group: "bisnis",
    label: "Klinik Kesehatan, Apotek & Wellness",
    short: "Klinik & Apotek",
    icon: "klinik",
    keywords: "klinik dokter apotek kesehatan gigi bidan fisioterapi wellness puskesmas",
    theme: "medical",
    archetype: "company",
    sampleName: "Klinik Sehat Utama",
    sampleTagline: "Layanan kesehatan keluarga yang ramah dan cepat",
    sampleCity: "Bogor",
    heroTitle: "Layanan Kesehatan Keluarga yang Nyaman di {kota}",
    heroSubtitle:
      "{nama} melayani poli umum, gigi, dan KIA dengan jadwal dokter yang jelas serta pendaftaran antrean lewat WhatsApp.",
    primaryCta: "Daftar Antrean via WA",
    secondaryCta: "Lihat Jadwal Dokter",
    catalogTitle: "Poli & Layanan",
    about:
      "{nama} berkomitmen menghadirkan layanan kesehatan yang ramah, bersih, dan terjangkau bagi keluarga di {kota}, didukung tenaga medis berpengalaman.",
    stats: [
      ["12", "Dokter & tenaga medis"],
      ["150+", "Pasien per hari"],
      ["< 15 menit", "Waktu tunggu"],
    ],
    items: [
      item("Poli Umum", "Poli", "Senin – Sabtu", "Mulai Rp75.000"),
      item("Poli Gigi & Scaling", "Poli", "Dengan Janji", "Mulai Rp150.000"),
      item("Pemeriksaan Ibu & Anak", "KIA", "Bidan & Dokter", "Mulai Rp90.000"),
      item("Cek Lab Darah Lengkap", "Laboratorium", "Hasil 2 Jam", "Rp185.000"),
    ],
    advantages: [
      ["Antrean Online", "Daftar dari rumah dan datang sesuai nomor antrean."],
      ["Dokter Berpengalaman", "Tenaga medis bersertifikat dengan jadwal praktik tetap."],
      ["Apotek Lengkap", "Obat tersedia di tempat sehingga tidak perlu pindah lokasi."],
    ],
    steps: [
      ["Pilih Poli", "Tentukan poli dan jadwal dokter yang diinginkan."],
      ["Ambil Antrean", "Kirim data pasien lewat WhatsApp untuk nomor antrean."],
      ["Datang & Periksa", "Datang sesuai estimasi jam dan langsung diperiksa."],
    ],
    gallery: ["Ruang tunggu nyaman", "Ruang poli gigi", "Apotek klinik", "Area laboratorium"],
    tiers: [
      tier("Pemeriksaan Umum", "Mulai Rp75.000", ["Konsultasi dokter", "Resep obat", "Surat keterangan sehat"]),
      tier("Medical Check-Up", "Rp350.000", ["Lab darah lengkap", "Pemeriksaan fisik", "Konsultasi hasil"], true),
      tier("Paket Perusahaan", "Harga Khusus", ["MCU karyawan", "Jadwal di lokasi", "Laporan rekap"]),
    ],
    testimonials: [
      ["Bu Ani", "Pasien Poli Umum", "Daftar antrean lewat WA, datang tinggal periksa. Tidak menunggu lama."],
      ["Pak Yusuf", "Pasien Poli Gigi", "Dokternya sabar menjelaskan dan tempatnya bersih."],
    ],
    faqs: [
      ["Apakah menerima pasien BPJS?", "Informasi kerja sama BPJS dan asuransi dapat ditanyakan ke admin {nama}."],
      ["Bagaimana cara daftar antrean?", "Kirim nama, tanggal lahir, dan poli tujuan lewat WhatsApp, admin akan memberi nomor antrean."],
      ["Apakah ada layanan di hari Minggu?", "Poli umum buka Minggu pagi. Jadwal lengkap ada di bagian jadwal dokter."],
    ],
    hours: "Senin – Sabtu 07.00 – 21.00, Minggu 08.00 – 12.00 WIB",
    admins: ["Admin Pendaftaran Pasien", "Admin Apotek", "Admin Kerja Sama Perusahaan"],
    dashboard: {
      entity: "Antrean Pasien",
      kpis: [
        ["Pasien Hari Ini", "137", "+6%"],
        ["Antrean Aktif", "12", "-4"],
        ["Kunjungan Bulan Ini", "3.420", "+9%"],
        ["Stok Obat Menipis", "8", "-1"],
      ],
    },
  },
  {
    id: "profesional",
    group: "bisnis",
    label: "Jasa Profesional (Konsultan, Hukum, Akuntansi & Agensi)",
    short: "Jasa Profesional",
    icon: "profesional",
    keywords: "konsultan hukum notaris akuntan pajak agensi marketing jasa profesional",
    theme: "navy",
    archetype: "company",
    sampleName: "Amanah Konsultan",
    sampleTagline: "Pendamping hukum & pajak untuk bisnis Anda",
    sampleCity: "Jakarta",
    heroTitle: "Konsultasi Hukum & Pajak yang Jelas untuk Bisnis di {kota}",
    heroSubtitle:
      "{nama} membantu UMKM dan perusahaan mengurus legalitas, perpajakan, dan kontrak bisnis dengan biaya yang disepakati di awal.",
    primaryCta: "Jadwalkan Konsultasi",
    secondaryCta: "Lihat Keahlian",
    catalogTitle: "Bidang Keahlian",
    about:
      "{nama} didirikan oleh praktisi hukum dan pajak berpengalaman di {kota}. Kami fokus pada solusi yang praktis, tepat waktu, dan mudah dipahami klien.",
    stats: [
      ["600+", "Klien dibantu"],
      ["15 tahun", "Pengalaman tim"],
      ["98%", "Klien puas"],
    ],
    items: [
      item("Pendirian PT & CV", "Legalitas", "Selesai 7–14 Hari", "Mulai Rp4,5 Jt"),
      item("Pelaporan Pajak Bulanan", "Pajak", "Retainer", "Mulai Rp1,5 Jt/bln"),
      item("Review & Drafting Kontrak", "Hukum Bisnis", "2x Revisi", "Mulai Rp2 Jt"),
      item("Pendaftaran Merek (HKI)", "Legalitas", "Pendampingan Penuh", "Mulai Rp3 Jt"),
    ],
    advantages: [
      ["Biaya Disepakati di Awal", "Ruang lingkup dan biaya tertulis sebelum pekerjaan dimulai."],
      ["Tim Bersertifikat", "Ditangani konsultan hukum dan pajak berpengalaman."],
      ["Kerahasiaan Terjaga", "Dokumen klien dikelola dengan protokol kerahasiaan ketat."],
    ],
    steps: [
      ["Konsultasi Awal", "Ceritakan kebutuhan Anda dalam sesi singkat."],
      ["Proposal & Biaya", "Kami kirim ruang lingkup kerja dan biaya tetap."],
      ["Pendampingan", "Tim mengerjakan dan melaporkan progres hingga tuntas."],
    ],
    gallery: ["Ruang konsultasi", "Seminar legalitas UMKM", "Penandatanganan kontrak klien", "Tim konsultan"],
    tiers: [
      tier("Konsultasi", "Rp500.000/sesi", ["60 menit", "Online atau tatap muka", "Ringkasan saran tertulis"]),
      tier("Paket Legalitas", "Mulai Rp4,5 Jt", ["Akta & NIB", "NPWP badan", "Pendampingan penuh"], true),
      tier("Retainer Bisnis", "Mulai Rp3 Jt/bln", ["Konsultasi tanpa batas", "Pajak bulanan", "Review kontrak"]),
    ],
    testimonials: [
      ["Bu Mega", "Pemilik UMKM", "Pengurusan PT selesai cepat dan semua langkahnya dijelaskan dengan sabar."],
      ["Pak Teguh", "Direktur CV", "Laporan pajak bulanan rapi dan selalu tepat waktu."],
    ],
    faqs: [
      ["Apakah konsultasi bisa dilakukan online?", "Bisa, melalui video call atau WhatsApp sesuai jadwal yang disepakati."],
      ["Berapa lama pendirian PT?", "Umumnya 7–14 hari kerja setelah dokumen lengkap diterima tim {nama}."],
      ["Apakah biaya bisa dicicil?", "Untuk paket tertentu pembayaran dapat dilakukan bertahap sesuai progres."],
    ],
    hours: "Senin – Jumat, 08.30 – 17.30 WIB",
    admins: ["Admin Konsultasi Hukum", "Admin Perpajakan", "Admin Keuangan Klien"],
    dashboard: {
      entity: "Perkara & Proyek",
      kpis: [
        ["Klien Aktif", "86", "+7"],
        ["Pekerjaan Berjalan", "34", "+5"],
        ["Tenggat Pekan Ini", "9", "-2"],
        ["Tagihan Terbit", "Rp212 Jt", "+10%"],
      ],
    },
  },
  {
    id: "pabrik",
    group: "bisnis",
    label: "Pabrik, Manufaktur & Distributor Grosir (PT/CV)",
    short: "Pabrik & Distributor",
    icon: "pabrik",
    keywords: "pabrik manufaktur distributor grosir pt cv industri produksi supplier",
    theme: "navy",
    archetype: "enterprise",
    sampleName: "PT Sinar Makmur Industri",
    sampleTagline: "Produsen & distributor kemasan plastik nasional",
    sampleCity: "Cikarang",
    heroTitle: "Mitra Produksi & Distribusi Skala Nasional dari {kota}",
    heroSubtitle:
      "{nama} memproduksi dan mendistribusikan ratusan produk dengan kapasitas besar, kontrol mutu ketat, dan tim sales yang siap melayani.",
    primaryCta: "Minta Katalog & Penawaran",
    secondaryCta: "Lihat Produk",
    catalogTitle: "Katalog Produk Grosir",
    about:
      "Berdiri di kawasan industri {kota}, {nama} melayani distributor, ritel modern, dan pelaku usaha di seluruh Indonesia dengan standar mutu yang konsisten.",
    stats: [
      ["500+", "SKU produk"],
      ["120 ton", "Kapasitas per bulan"],
      ["28 provinsi", "Jangkauan distribusi"],
    ],
    items: [
      item("Standing Pouch Kraft 250 g", "Kemasan Fleksibel", "MOQ 5.000 pcs", "Rp780/pcs"),
      item("Botol PET 600 ml", "Botol & Wadah", "MOQ 10.000 pcs", "Rp1.150/pcs"),
      item("Thinwall 500 ml", "Wadah Makanan", "Ready Stock", "Rp690/pcs"),
      item("Custom Print Kemasan", "Layanan OEM", "Desain Gratis", "Penawaran Khusus"),
    ],
    advantages: [
      ["Kapasitas Besar", "Mesin produksi otomatis untuk pesanan rutin maupun musiman."],
      ["Mutu Konsisten", "Kontrol mutu bertahap dan sertifikasi produk."],
      ["Tim Sales per Wilayah", "Penawaran cepat melalui admin sales sesuai wilayah."],
    ],
    steps: [
      ["Pilih Produk", "Cari SKU di katalog atau kirim spesifikasi kebutuhan."],
      ["Penawaran Resmi", "Tim sales mengirim penawaran dan jadwal produksi."],
      ["Produksi & Kirim", "Barang diproduksi dan dikirim sesuai jadwal kontrak."],
    ],
    gallery: ["Area produksi otomatis", "Gudang barang jadi", "Laboratorium mutu", "Armada distribusi"],
    tiers: [
      tier("Pembelian Grosir", "Harga Grosir", ["MOQ per SKU", "Ready stock", "Kirim ekspedisi"]),
      tier("Kontrak Distributor", "Harga Khusus", ["Wilayah eksklusif", "Termin pembayaran", "Prioritas stok"], true),
      tier("OEM / Custom", "Penawaran Khusus", ["Desain gratis", "Sampel produksi", "Jadwal produksi tetap"]),
    ],
    testimonials: [
      ["Pak Gunawan", "Distributor Jawa Tengah", "Penawaran keluar cepat dan jadwal produksi selalu ditepati."],
      ["Bu Melati", "Pemilik Brand Minuman", "Kemasan custom sesuai sampel, mutunya konsisten tiap batch."],
    ],
    faqs: [
      ["Berapa minimal order (MOQ)?", "MOQ berbeda per produk dan tercantum di katalog {nama}."],
      ["Apakah bisa custom desain kemasan?", "Bisa, tim desain kami membantu tanpa biaya untuk pesanan OEM."],
      ["Apakah melayani pengiriman luar pulau?", "Ya, kami bekerja sama dengan ekspedisi untuk pengiriman ke seluruh Indonesia."],
    ],
    hours: "Senin – Jumat 08.00 – 17.00, Sabtu 08.00 – 13.00 WIB",
    admins: ["Sales Jabodetabek", "Sales Jawa & Bali", "Sales Luar Jawa"],
    dashboard: {
      entity: "Pesanan Grosir",
      kpis: [
        ["Pesanan Bulan Ini", "286", "+13%"],
        ["Nilai Penjualan", "Rp3,9 M", "+11%"],
        ["Kapasitas Terpakai", "82%", "+6%"],
        ["Penawaran Menunggu", "37", "+8"],
      ],
    },
  },
  {
    id: "travel",
    group: "bisnis",
    label: "Travel, Biro Umrah & Pariwisata",
    short: "Travel & Umrah",
    icon: "travel",
    keywords: "travel umrah haji wisata tour biro perjalanan pariwisata halal",
    theme: "royal",
    archetype: "company",
    sampleName: "Baitullah Mulia Tour",
    sampleTagline: "Ibadah umrah nyaman, amanah, dan terbimbing",
    sampleCity: "Bogor",
    heroTitle: "Wujudkan Perjalanan Ibadah yang Nyaman dari {kota}",
    heroSubtitle:
      "{nama} menghadirkan paket umrah dan wisata halal dengan jadwal keberangkatan pasti, pembimbing berpengalaman, dan biaya transparan.",
    primaryCta: "Konsultasi Paket via WA",
    secondaryCta: "Lihat Jadwal",
    catalogTitle: "Paket & Jadwal Keberangkatan",
    about:
      "{nama} telah memberangkatkan ribuan jamaah dari {kota} dan sekitarnya. Kami mengutamakan kenyamanan ibadah, kejelasan jadwal, dan pendampingan penuh.",
    stats: [
      ["8.500+", "Jamaah diberangkatkan"],
      ["14 tahun", "Pengalaman"],
      ["100%", "Jadwal pasti berangkat"],
    ],
    items: [
      item("Umrah Reguler 9 Hari", "Umrah", "Berangkat 12 Mar", "Rp29,9 Jt"),
      item("Umrah Plus Turki 12 Hari", "Umrah Plus", "Kuota 25 Kursi", "Rp38,5 Jt"),
      item("Umrah Ramadhan 15 Hari", "Umrah", "Hotel Dekat Masjid", "Rp42 Jt"),
      item("Wisata Halal Jepang 7 Hari", "Wisata Halal", "Musim Semi", "Rp24,5 Jt"),
    ],
    advantages: [
      ["Jadwal Pasti", "Tanggal keberangkatan dan maskapai jelas sejak pendaftaran."],
      ["Pembimbing Berpengalaman", "Didampingi ustadz pembimbing selama perjalanan ibadah."],
      ["Hotel Dekat Masjid", "Pilihan hotel dengan jarak berjalan kaki yang nyaman."],
    ],
    steps: [
      ["Pilih Paket", "Tentukan paket dan tanggal keberangkatan."],
      ["Daftar & DP", "Kirim data jamaah dan pembayaran uang muka."],
      ["Manasik & Berangkat", "Ikuti manasik lalu berangkat bersama rombongan."],
    ],
    gallery: ["Manasik jamaah", "Rombongan di Madinah", "Hotel dekat Masjidil Haram", "Wisata halal Jepang"],
    tiers: [
      tier("Umrah Reguler", "Rp29,9 Jt", ["Hotel bintang 4", "Pesawat langsung", "Pembimbing ibadah"]),
      tier("Umrah Plus", "Rp38,5 Jt", ["Tambahan kota wisata", "Hotel bintang 5", "City tour"], true),
      tier("Umrah Keluarga", "Harga Khusus", ["Kamar keluarga", "Jadwal fleksibel", "Pendamping khusus"]),
    ],
    testimonials: [
      ["Bu Hajjah Rahmah", "Jamaah Umrah", "Pembimbingnya sabar, hotelnya dekat, ibadah jadi khusyuk."],
      ["Pak Ahmad", "Jamaah Umrah Plus", "Jadwal sesuai janji dan semua informasi disampaikan jelas."],
    ],
    faqs: [
      ["Apa saja dokumen yang perlu disiapkan?", "Paspor aktif, KTP, KK, foto, dan buku vaksin. Admin {nama} akan memandu."],
      ["Apakah bisa mencicil biaya umrah?", "Bisa dengan skema tabungan umrah tanpa bunga sesuai kesepakatan."],
      ["Apakah ada manasik sebelum berangkat?", "Ya, manasik diadakan di {kota} beberapa pekan sebelum keberangkatan."],
    ],
    hours: "Senin – Sabtu, 08.00 – 17.00 WIB",
    admins: ["Admin Pendaftaran Jamaah", "Admin Dokumen & Visa", "Admin Wisata Halal"],
    dashboard: {
      entity: "Pendaftaran Jamaah",
      kpis: [
        ["Jamaah Terdaftar", "312", "+21"],
        ["Kursi Tersisa", "48", "-9"],
        ["DP Masuk Bulan Ini", "Rp486 Jt", "+14%"],
        ["Dokumen Belum Lengkap", "27", "-6"],
      ],
    },
  },
  {
    id: "agro",
    group: "bisnis",
    label: "Pertanian, Peternakan & Produk Agro/Pangan",
    short: "Pertanian & Agro",
    icon: "agro",
    keywords: "pertanian peternakan sayur buah beras ternak ayam sapi agro pangan perikanan",
    theme: "emerald",
    archetype: "company",
    sampleName: "Tani Makmur Sejahtera",
    sampleTagline: "Hasil panen segar langsung dari petani",
    sampleCity: "Cianjur",
    heroTitle: "Pasokan Hasil Panen Segar dari Petani {kota}",
    heroSubtitle:
      "{nama} menyalurkan sayur, beras, dan hasil ternak berkualitas untuk ritel, restoran, dan mitra usaha dengan pasokan yang stabil.",
    primaryCta: "Ajukan Kemitraan Pasok",
    secondaryCta: "Lihat Komoditas",
    catalogTitle: "Komoditas Hasil Panen",
    about:
      "{nama} bermitra dengan ratusan petani dan peternak di {kota}. Kami menjaga mutu dari lahan hingga gudang agar mitra menerima produk segar setiap hari.",
    stats: [
      ["320+", "Petani mitra"],
      ["45 ton", "Pasokan per bulan"],
      ["60+", "Mitra usaha aktif"],
    ],
    items: [
      item("Beras Pandan Wangi", "Beras", "Panen Baru", "Rp15.500/kg"),
      item("Sayur Hidroponik Campur", "Sayur", "Pasok Harian", "Rp28.000/kg"),
      item("Telur Ayam Kampung", "Peternakan", "Grade A", "Rp2.400/butir"),
      item("Cabai Merah Keriting", "Sayur", "Harga Mingguan", "Rp42.000/kg"),
    ],
    advantages: [
      ["Langsung dari Petani", "Rantai pasok pendek sehingga lebih segar dan adil bagi petani."],
      ["Pasokan Stabil", "Jadwal tanam terencana untuk kebutuhan rutin mitra."],
      ["Sortir & Grading", "Produk disortir sesuai standar mutu sebelum dikirim."],
    ],
    steps: [
      ["Ajukan Kebutuhan", "Sampaikan komoditas, volume, dan jadwal pasok."],
      ["Kesepakatan Harga", "Kami kirim penawaran harga dan kontrak pasok."],
      ["Pengiriman Rutin", "Produk dikirim sesuai jadwal ke lokasi mitra."],
    ],
    gallery: ["Lahan sayur hidroponik", "Panen padi bersama petani", "Gudang sortir", "Pengiriman ke mitra"],
    tiers: [
      tier("Pembelian Eceran", "Harga Harian", ["Tanpa minimal", "Ambil di gudang", "Produk segar"]),
      tier("Mitra Restoran", "Harga Kontrak", ["Pasok harian", "Gratis antar", "Grading premium"], true),
      tier("Mitra Ritel & Pabrik", "Penawaran Khusus", ["Volume besar", "Kontrak musiman", "Laporan mutu"]),
    ],
    testimonials: [
      ["Chef Bayu", "Pemilik Restoran", "Sayurnya selalu segar dan datang tepat sebelum jam buka."],
      ["Bu Yanti", "Pemilik Toko Sayur", "Harga transparan dan pasokan stabil walau musim hujan."],
    ],
    faqs: [
      ["Berapa minimal pasokan untuk mitra?", "Mulai 50 kg per pengiriman untuk sayur dan 100 kg untuk beras."],
      ["Apakah harga berubah setiap minggu?", "Harga komoditas tertentu menyesuaikan pasar dan diinformasikan setiap pekan."],
      ["Apakah bisa kirim ke luar {kota}?", "Bisa, dengan armada berpendingin untuk wilayah Jabodetabek dan Bandung."],
    ],
    hours: "Senin – Sabtu, 05.00 – 15.00 WIB",
    admins: ["Admin Kemitraan Pasok", "Admin Gudang", "Admin Pengiriman"],
    dashboard: {
      entity: "Pesanan Mitra",
      kpis: [
        ["Pesanan Pekan Ini", "94", "+8%"],
        ["Volume Terkirim", "11,2 ton", "+5%"],
        ["Mitra Aktif", "63", "+4"],
        ["Stok Gudang", "18,6 ton", "-2%"],
      ],
    },
  },

  // ── Grup 2: Pendidikan, Sosial & Keagamaan ───────────────────────────────
  {
    id: "sekolah",
    group: "pendidikan",
    label: "Sekolah (SD/SMP/SMA/Pesantren)",
    short: "Sekolah & Pesantren",
    icon: "sekolah",
    keywords: "sekolah sd smp sma smk pesantren madrasah tk paud ppdb pendidikan",
    theme: "royal",
    archetype: "portal",
    sampleName: "SMP Islam Cendekia",
    sampleTagline: "Berakhlak mulia, berprestasi, dan mandiri",
    sampleCity: "Bogor",
    heroTitle: "Membentuk Generasi Berakhlak dan Berprestasi di {kota}",
    heroSubtitle:
      "{nama} memadukan kurikulum nasional dan pembinaan karakter islami. Pendaftaran Peserta Didik Baru kini dapat dilakukan secara online.",
    primaryCta: "Daftar PPDB Online",
    secondaryCta: "Lihat Program",
    catalogTitle: "Program Unggulan",
    about:
      "{nama} berdiri untuk menghadirkan pendidikan bermutu yang menyeimbangkan ilmu, adab, dan keterampilan hidup bagi putra-putri di {kota}.",
    stats: [
      ["640", "Siswa aktif"],
      ["48", "Guru & tenaga didik"],
      ["Akreditasi A", "Status sekolah"],
    ],
    items: [
      item("Tahfidz Al-Qur'an", "Keagamaan", "Target 5 Juz", "Program Inti"),
      item("Kelas Sains & Robotik", "Akademik", "Ekstrakurikuler", "Program Pilihan"),
      item("Bilingual Class", "Bahasa", "Arab & Inggris", "Program Inti"),
      item("Boarding Putra & Putri", "Asrama", "Kuota Terbatas", "Program Pilihan"),
    ],
    advantages: [
      ["Karakter Islami", "Pembiasaan ibadah dan adab dalam keseharian siswa."],
      ["Guru Berpengalaman", "Pendidik bersertifikat dengan pendampingan personal."],
      ["Fasilitas Lengkap", "Laboratorium, perpustakaan, dan lapangan olahraga."],
    ],
    steps: [
      ["Isi Formulir Online", "Lengkapi data calon siswa di formulir PPDB."],
      ["Tes & Wawancara", "Ikuti tes akademik dan wawancara orang tua."],
      ["Daftar Ulang", "Selesaikan administrasi dan siswa resmi diterima."],
    ],
    gallery: ["Kegiatan tahfidz pagi", "Laboratorium sains", "Lomba robotik", "Wisuda kelas 9"],
    tiers: [
      tier("Reguler", "Rp850.000/bln", ["Kurikulum nasional", "Tahfidz dasar", "Ekstrakurikuler"]),
      tier("Bilingual", "Rp1.250.000/bln", ["Kelas dwibahasa", "Tahfidz 5 juz", "Klub sains"], true),
      tier("Boarding", "Rp2.900.000/bln", ["Asrama & makan", "Pembinaan 24 jam", "Program tahfidz intensif"]),
    ],
    testimonials: [
      ["Ibu Nurul", "Wali Murid Kelas 8", "Anak saya makin rajin ibadah dan nilainya meningkat."],
      ["Bapak Fajar", "Wali Murid Kelas 7", "Pendaftaran online mudah, informasi sekolah selalu jelas."],
    ],
    faqs: [
      ["Kapan PPDB tahun ajaran baru dibuka?", "Gelombang pertama dibuka Januari. Jadwal lengkap diumumkan di website {nama}."],
      ["Apakah tersedia beasiswa?", "Ada beasiswa prestasi dan beasiswa yatim/dhuafa dengan kuota terbatas."],
      ["Apakah ada layanan antar-jemput?", "Tersedia antar-jemput untuk beberapa rute di wilayah {kota}."],
    ],
    hours: "Senin – Jumat, 07.00 – 15.30 WIB",
    admins: ["Panitia PPDB", "Tata Usaha", "Admin Asrama"],
    dashboard: {
      entity: "Pendaftar PPDB",
      kpis: [
        ["Pendaftar Masuk", "284", "+36"],
        ["Berkas Terverifikasi", "212", "+28"],
        ["Kuota Tersisa", "46", "-12"],
        ["Jadwal Tes Pekan Ini", "58", "+10"],
      ],
    },
  },
  {
    id: "kampus",
    group: "pendidikan",
    label: "Kampus, Fakultas, Himpunan & Portal Organisasi",
    short: "Kampus & Organisasi",
    icon: "kampus",
    keywords: "kampus universitas fakultas himpunan bem ukm organisasi mahasiswa prodi",
    theme: "emerald",
    archetype: "portal",
    sampleName: "Himpunan Mahasiswa Sistem Informasi",
    sampleTagline: "Wadah kolaborasi dan prestasi mahasiswa",
    sampleCity: "Bogor",
    heroTitle: "Portal Resmi Kegiatan & Informasi Mahasiswa di {kota}",
    heroSubtitle:
      "{nama} menyajikan informasi akademik, agenda kegiatan, struktur pengurus, dan laporan kas yang transparan dalam satu portal.",
    primaryCta: "Gabung Kegiatan",
    secondaryCta: "Lihat Agenda",
    catalogTitle: "Program & Divisi",
    about:
      "{nama} menjadi ruang belajar, berkarya, dan berkontribusi bagi mahasiswa di {kota}. Seluruh program dikelola terbuka dan dapat diikuti setiap anggota.",
    stats: [
      ["420", "Anggota aktif"],
      ["36", "Kegiatan per tahun"],
      ["100%", "Laporan kas terbuka"],
    ],
    items: [
      item("Bootcamp Pemrograman Web", "Pengembangan Skill", "Batch 3", "Gratis Anggota"),
      item("Seminar Karier Digital", "Karier", "Tiket Terbatas", "Rp25.000"),
      item("Pengabdian Masyarakat", "Sosial", "Pendaftaran Dibuka", "Gratis"),
      item("Liga Futsal Antar Angkatan", "Olahraga", "Agustus", "Rp150.000/tim"),
    ],
    advantages: [
      ["Informasi Terpusat", "Agenda, pengumuman, dan dokumen ada di satu tempat."],
      ["Transparansi Kas", "Pemasukan dan pengeluaran dapat dipantau anggota."],
      ["Mudah Bergabung", "Pendaftaran kegiatan cukup lewat formulir online."],
    ],
    steps: [
      ["Pilih Kegiatan", "Lihat agenda dan pilih kegiatan yang diminati."],
      ["Isi Formulir", "Daftar dengan NIM dan data singkat."],
      ["Ikuti Kegiatan", "Dapatkan pengingat dan sertifikat setelah selesai."],
    ],
    gallery: ["Musyawarah besar", "Bootcamp pemrograman", "Pengabdian di desa binaan", "Malam keakraban"],
    tiers: [
      tier("Anggota Reguler", "Iuran Rp10.000/bln", ["Akses semua kegiatan", "Grup informasi", "Sertifikat kegiatan"]),
      tier("Kepanitiaan", "Gratis", ["Pengalaman organisasi", "Pelatihan kepemimpinan", "Sertifikat panitia"], true),
      tier("Mitra & Sponsor", "Proposal Kerja Sama", ["Publikasi logo", "Booth kegiatan", "Laporan dampak"]),
    ],
    testimonials: [
      ["Rizka", "Mahasiswa Angkatan 2024", "Semua info kegiatan dan laporan kas sekarang gampang dicek."],
      ["Dimas", "Ketua Panitia Seminar", "Pendaftaran peserta jadi rapi dan tidak tercecer di chat."],
    ],
    faqs: [
      ["Siapa saja yang bisa bergabung?", "Seluruh mahasiswa aktif program studi terkait dapat bergabung sebagai anggota."],
      ["Di mana laporan kas bisa dilihat?", "Laporan kas diperbarui setiap bulan di halaman transparansi portal {nama}."],
      ["Bagaimana cara mengajukan kerja sama?", "Kirim proposal melalui formulir kemitraan atau hubungi humas via WhatsApp."],
    ],
    hours: "Sekretariat: Senin – Jumat, 10.00 – 16.00 WIB",
    admins: ["Humas & Informasi", "Bendahara", "Divisi Acara"],
    dashboard: {
      entity: "Pendaftaran Kegiatan",
      kpis: [
        ["Anggota Aktif", "420", "+32"],
        ["Pendaftar Kegiatan", "186", "+24%"],
        ["Saldo Kas", "Rp18,4 Jt", "+6%"],
        ["Agenda Bulan Ini", "4", "+1"],
      ],
    },
  },
  {
    id: "yayasan",
    group: "pendidikan",
    label: "Yayasan, Lembaga Zakat/Wakaf & Program Sosial",
    short: "Yayasan & Lembaga Zakat",
    icon: "yayasan",
    keywords: "yayasan zakat wakaf infaq sedekah panti asuhan lembaga sosial donasi amil",
    theme: "emerald",
    archetype: "portal",
    sampleName: "Yayasan Peduli Umat",
    sampleTagline: "Menyalurkan kebaikan, melaporkan dengan amanah",
    sampleCity: "Bogor",
    heroTitle: "Salurkan Zakat & Sedekah dengan Amanah dan Transparan",
    heroSubtitle:
      "{nama} menyalurkan dana umat untuk pendidikan, kesehatan, dan pemberdayaan ekonomi di {kota} dengan laporan penyaluran terbuka.",
    primaryCta: "Donasi Sekarang",
    secondaryCta: "Lihat Program",
    catalogTitle: "Program Penyaluran",
    about:
      "{nama} hadir sebagai jembatan kebaikan antara donatur dan penerima manfaat di {kota}. Setiap rupiah dicatat dan dilaporkan secara berkala.",
    stats: [
      ["12.400+", "Penerima manfaat"],
      ["Rp3,2 M", "Dana tersalurkan"],
      ["100%", "Laporan dipublikasikan"],
    ],
    items: [
      item("Beasiswa Anak Yatim", "Pendidikan", "Terkumpul 68%", "Target Rp150 Jt"),
      item("Sedekah Pangan Jumat", "Sosial", "Rutin Pekan", "Mulai Rp25.000"),
      item("Wakaf Sumur Bor", "Wakaf", "Terkumpul 41%", "Target Rp85 Jt"),
      item("Modal Usaha Dhuafa", "Ekonomi", "12 Penerima", "Mulai Rp50.000"),
    ],
    advantages: [
      ["Laporan Terbuka", "Laporan penyaluran dan keuangan dipublikasikan rutin."],
      ["Penyaluran Tepat Sasaran", "Penerima manfaat diverifikasi langsung oleh relawan."],
      ["Konfirmasi Mudah", "Konfirmasi donasi cukup lewat WhatsApp dan langsung tercatat."],
    ],
    steps: [
      ["Pilih Program", "Tentukan program yang ingin Anda dukung."],
      ["Transfer Donasi", "Kirim donasi ke rekening resmi yayasan."],
      ["Konfirmasi & Laporan", "Konfirmasi via WA dan terima laporan penyaluran."],
    ],
    gallery: ["Penyaluran beasiswa", "Sedekah pangan Jumat", "Peresmian sumur wakaf", "Pelatihan usaha dhuafa"],
    tiers: [
      tier("Sedekah Sekali", "Nominal Bebas", ["Pilih program", "Bukti donasi", "Laporan penyaluran"]),
      tier("Donatur Tetap", "Mulai Rp100.000/bln", ["Laporan bulanan", "Doa bersama", "Kartu donatur"], true),
      tier("Mitra CSR", "Proposal Program", ["Program khusus", "Publikasi dampak", "Laporan audit"]),
    ],
    testimonials: [
      ["Bapak Hasan", "Donatur Tetap", "Laporannya rapi dan selalu dikirim setiap bulan. Saya jadi tenang."],
      ["Ibu Siti", "Penerima Modal Usaha", "Bantuan modal membuat warung saya bisa berjalan kembali."],
    ],
    faqs: [
      ["Bagaimana cara konfirmasi donasi?", "Kirim bukti transfer melalui tombol konfirmasi WhatsApp di website {nama}."],
      ["Apakah ada laporan penyaluran?", "Ya, laporan penyaluran dan keuangan dipublikasikan setiap bulan."],
      ["Apakah bisa menunaikan zakat mal di sini?", "Bisa, tersedia kalkulator dan konsultasi zakat bersama amil kami."],
    ],
    hours: "Senin – Sabtu, 08.00 – 16.00 WIB",
    admins: ["Admin Konfirmasi Donasi", "Admin Program & Relawan", "Konsultasi Zakat"],
    dashboard: {
      entity: "Donasi",
      kpis: [
        ["Donasi Bulan Ini", "Rp284 Jt", "+17%"],
        ["Donatur Aktif", "1.268", "+64"],
        ["Dana Tersalurkan", "Rp236 Jt", "+12%"],
        ["Konfirmasi Menunggu", "23", "-5"],
      ],
    },
  },
  {
    id: "masjid",
    group: "pendidikan",
    label: "Masjid, Majelis Taklim & Pusat Dakwah",
    short: "Masjid & Majelis Taklim",
    icon: "masjid",
    keywords: "masjid musholla majelis taklim dakwah kajian dkm pengajian infaq",
    theme: "royal",
    archetype: "portal",
    sampleName: "Masjid Al-Hikmah",
    sampleTagline: "Memakmurkan masjid, melayani umat",
    sampleCity: "Bogor",
    heroTitle: "Pusat Ibadah, Kajian, dan Pelayanan Umat di {kota}",
    heroSubtitle:
      "{nama} menghadirkan jadwal kajian, informasi kegiatan, layanan umat, dan laporan infaq pembangunan yang mudah diakses jamaah.",
    primaryCta: "Lihat Jadwal Kajian",
    secondaryCta: "Infaq Pembangunan",
    catalogTitle: "Kajian & Layanan Umat",
    about:
      "{nama} menjadi pusat kegiatan ibadah dan sosial warga {kota}. Pengurus DKM berkomitmen mengelola dana umat secara amanah dan terbuka.",
    stats: [
      ["1.500", "Kapasitas jamaah"],
      ["12", "Kajian per bulan"],
      ["74%", "Progres pembangunan"],
    ],
    items: [
      item("Kajian Tafsir Ba'da Maghrib", "Kajian Rutin", "Setiap Senin", "Terbuka Umum"),
      item("Tahsin Al-Qur'an Dewasa", "Pendidikan", "Sabtu Pagi", "Gratis"),
      item("Layanan Akad Nikah", "Layanan Umat", "Dengan Janji", "Konfirmasi DKM"),
      item("Infaq Perluasan Masjid", "Pembangunan", "Terkumpul 74%", "Target Rp1,2 M"),
    ],
    advantages: [
      ["Jadwal Selalu Terbaru", "Jadwal imam, khatib, dan kajian diperbarui setiap pekan."],
      ["Laporan Infaq Terbuka", "Penerimaan dan penggunaan dana diumumkan berkala."],
      ["Layanan Umat", "Akad nikah, konsultasi keluarga, dan santunan warga."],
    ],
    steps: [
      ["Lihat Jadwal", "Cek jadwal kajian dan kegiatan masjid."],
      ["Ikut Kegiatan", "Hadir langsung atau daftar kelas tahsin."],
      ["Dukung Masjid", "Salurkan infaq dan terima laporan penggunaannya."],
    ],
    gallery: ["Kajian rutin pekanan", "Kelas tahsin dewasa", "Progres pembangunan", "Santunan anak yatim"],
    tiers: [
      tier("Infaq Jumat", "Nominal Bebas", ["Operasional masjid", "Laporan pekanan", "Doa bersama"]),
      tier("Infaq Pembangunan", "Nominal Bebas", ["Perluasan masjid", "Progres foto berkala", "Laporan terbuka"], true),
      tier("Wakaf Al-Qur'an", "Rp150.000/mushaf", ["Distribusi ke TPA", "Nama wakif tercatat", "Laporan distribusi"]),
    ],
    testimonials: [
      ["Pak Haji Mukhlis", "Jamaah Tetap", "Jadwal kajian mudah dicek, laporan infaq juga terbuka."],
      ["Ibu Aisyah", "Peserta Tahsin", "Daftar kelas tahsin jadi mudah dan pengingatnya membantu."],
    ],
    faqs: [
      ["Bagaimana cara mengajukan akad nikah di masjid?", "Hubungi admin DKM {nama} untuk jadwal dan persyaratan dokumen."],
      ["Apakah kajian terbuka untuk umum?", "Ya, seluruh kajian rutin terbuka untuk jamaah umum tanpa biaya."],
      ["Di mana laporan infaq dapat dilihat?", "Laporan diumumkan setiap Jumat dan tersedia di halaman laporan website."],
    ],
    hours: "Buka setiap waktu shalat · Sekretariat 09.00 – 16.00 WIB",
    admins: ["Sekretariat DKM", "Bendahara Infaq", "Layanan Umat"],
    dashboard: {
      entity: "Infaq & Kegiatan",
      kpis: [
        ["Infaq Bulan Ini", "Rp96 Jt", "+11%"],
        ["Dana Pembangunan", "Rp888 Jt", "+4%"],
        ["Peserta Tahsin", "84", "+9"],
        ["Kajian Terjadwal", "12", "+2"],
      ],
    },
  },
  {
    id: "kursus",
    group: "pendidikan",
    label: "Lembaga Kursus, Bimbel & Pelatihan Kerja",
    short: "Kursus & Bimbel",
    icon: "kursus",
    keywords: "kursus bimbel les privat pelatihan kerja lpk bahasa komputer training",
    theme: "medical",
    archetype: "portal",
    sampleName: "Bimbel Prestasi Gemilang",
    sampleTagline: "Belajar terarah, nilai naik, masuk kampus impian",
    sampleCity: "Bekasi",
    heroTitle: "Belajar Terarah untuk Hasil Terbaik di {kota}",
    heroSubtitle:
      "{nama} menyediakan kelas bimbingan, persiapan ujian, dan pelatihan keterampilan dengan pengajar berpengalaman serta jadwal batch yang jelas.",
    primaryCta: "Daftar Kelas Sekarang",
    secondaryCta: "Lihat Program",
    catalogTitle: "Daftar Kelas",
    about:
      "{nama} membantu ribuan siswa dan pencari kerja di {kota} mencapai target belajar melalui kelas kecil, materi terstruktur, dan evaluasi rutin.",
    stats: [
      ["3.800+", "Alumni"],
      ["87%", "Lolos target kampus"],
      ["Maks. 12", "Siswa per kelas"],
    ],
    items: [
      item("Persiapan UTBK Intensif", "Persiapan Ujian", "Batch Februari", "Rp2,4 Jt"),
      item("Bimbel Reguler SMP", "Bimbel", "2x Sepekan", "Rp450.000/bln"),
      item("Kursus Excel untuk Kerja", "Pelatihan Kerja", "8 Pertemuan", "Rp750.000"),
      item("Bahasa Inggris Percakapan", "Bahasa", "Online & Offline", "Rp600.000/bln"),
    ],
    advantages: [
      ["Kelas Kecil", "Maksimal 12 siswa agar pendampingan lebih personal."],
      ["Tryout Berkala", "Evaluasi rutin untuk memantau perkembangan belajar."],
      ["Jadwal Fleksibel", "Pilihan kelas pagi, sore, dan online."],
    ],
    steps: [
      ["Pilih Kelas", "Tentukan program dan jadwal batch."],
      ["Daftar & Tes Awal", "Isi formulir dan ikuti tes penempatan."],
      ["Mulai Belajar", "Masuk kelas dan pantau progres lewat laporan."],
    ],
    gallery: ["Suasana kelas kecil", "Tryout UTBK", "Kelas pelatihan Excel", "Wisuda alumni"],
    tiers: [
      tier("Kelas Reguler", "Rp450.000/bln", ["2x pertemuan sepekan", "Modul belajar", "Laporan bulanan"]),
      tier("Kelas Intensif", "Rp2,4 Jt/batch", ["Tryout pekanan", "Konsultasi jurusan", "Garansi belajar ulang"], true),
      tier("Privat", "Rp150.000/sesi", ["Jadwal bebas", "Materi sesuai kebutuhan", "Online atau datang ke rumah"]),
    ],
    testimonials: [
      ["Nadia", "Alumni UTBK", "Tryout rutinnya membantu banget, akhirnya lolos kampus pilihan."],
      ["Ibu Rina", "Orang Tua Siswa", "Laporan perkembangan anak dikirim rutin, jadi mudah dipantau."],
    ],
    faqs: [
      ["Kapan batch berikutnya dimulai?", "Jadwal batch terbaru tersedia di halaman kelas dan diperbarui setiap bulan."],
      ["Apakah ada kelas online?", "Ya, sebagian besar program {nama} tersedia online dan offline."],
      ["Apakah bisa mencoba kelas dulu?", "Bisa, tersedia kelas percobaan gratis satu kali pertemuan."],
    ],
    hours: "Senin – Sabtu, 13.00 – 20.30 WIB",
    admins: ["Admin Pendaftaran", "Admin Jadwal Kelas", "Admin Pembayaran"],
    dashboard: {
      entity: "Pendaftaran Kelas",
      kpis: [
        ["Siswa Aktif", "468", "+38"],
        ["Pendaftar Batch Baru", "92", "+21%"],
        ["Kehadiran Rata-rata", "93%", "+2%"],
        ["Tagihan Belum Lunas", "17", "-4"],
      ],
    },
  },

  // ── Grup 3: Komunitas, Instansi & Personal ────────────────────────────────
  {
    id: "komunitas",
    group: "komunitas",
    label: "Komunitas, Asosiasi & Penyelenggara Acara (Event)",
    short: "Komunitas & Event",
    icon: "komunitas",
    keywords: "komunitas asosiasi event acara organizer eo festival klub perkumpulan",
    theme: "dark",
    archetype: "landing",
    sampleName: "Komunitas Kreator Bogor",
    sampleTagline: "Tempat kreator tumbuh bersama",
    sampleCity: "Bogor",
    heroTitle: "Tumbuh Bersama Ribuan Kreator di {kota}",
    heroSubtitle:
      "{nama} mempertemukan kreator, pelaku usaha, dan mentor melalui kelas, meetup, dan festival tahunan. Gabung gratis hari ini.",
    primaryCta: "Gabung Jadi Anggota",
    secondaryCta: "Lihat Agenda",
    catalogTitle: "Agenda Acara Mendatang",
    about:
      "{nama} adalah ruang belajar dan berjejaring bagi kreator di {kota}. Kami percaya kolaborasi membuat setiap anggota tumbuh lebih cepat.",
    stats: [
      ["2.300+", "Anggota"],
      ["48", "Acara per tahun"],
      ["35", "Mentor & mitra"],
    ],
    items: [
      item("Meetup Kreator Bulanan", "Meetup", "Sabtu, 15 Mar", "Gratis"),
      item("Kelas Fotografi Produk", "Kelas", "Kuota 30 Orang", "Rp75.000"),
      item("Festival Kreator Tahunan", "Festival", "Juli", "Mulai Rp50.000"),
      item("Program Mentoring 4 Pekan", "Mentoring", "Batch 2", "Rp250.000"),
    ],
    advantages: [
      ["Jejaring Luas", "Bertemu kreator, brand, dan mentor dalam satu komunitas."],
      ["Acara Rutin", "Meetup, kelas, dan festival terjadwal sepanjang tahun."],
      ["Gratis Bergabung", "Keanggotaan dasar tanpa biaya."],
    ],
    steps: [
      ["Isi Formulir", "Daftar sebagai anggota dengan data singkat."],
      ["Masuk Grup", "Dapatkan akses grup dan kalender acara."],
      ["Ikut Acara", "Daftar acara dan bertemu sesama anggota."],
    ],
    gallery: ["Meetup kreator", "Kelas fotografi", "Festival tahunan", "Sesi mentoring"],
    tiers: [
      tier("Anggota", "Gratis", ["Akses grup", "Info acara", "Meetup bulanan"]),
      tier("Anggota Pro", "Rp50.000/bln", ["Diskon kelas 50%", "Sesi mentoring", "Sertifikat"], true),
      tier("Sponsor Acara", "Proposal Kerja Sama", ["Booth festival", "Publikasi brand", "Laporan audiens"]),
    ],
    testimonials: [
      ["Fikri", "Kreator Konten", "Dari meetup pertama saya dapat kolaborasi dan klien baru."],
      ["Mbak Tari", "Pemilik Brand Lokal", "Festivalnya ramai dan pesertanya tepat sasaran."],
    ],
    faqs: [
      ["Siapa saja yang bisa bergabung?", "Siapa pun yang tertarik berkarya, dari pemula hingga profesional, bisa bergabung dengan {nama}."],
      ["Apakah acara diadakan di luar {kota}?", "Sebagian besar di {kota}, beberapa kelas juga tersedia online."],
      ["Bagaimana cara menjadi sponsor?", "Hubungi tim kemitraan melalui WhatsApp untuk proposal sponsor."],
    ],
    hours: "Sekretariat: Senin – Jumat, 10.00 – 18.00 WIB",
    admins: ["Admin Keanggotaan", "Admin Acara", "Admin Kemitraan"],
    dashboard: {
      entity: "Pendaftar Acara",
      kpis: [
        ["Anggota Baru", "126", "+18%"],
        ["Tiket Terjual", "342", "+27%"],
        ["Pendapatan Acara", "Rp24,6 Jt", "+15%"],
        ["Acara Bulan Ini", "5", "+1"],
      ],
    },
  },
  {
    id: "instansi",
    group: "komunitas",
    label: "Instansi Pemerintah / Desa / Koperasi",
    short: "Instansi, Desa & Koperasi",
    icon: "instansi",
    keywords: "desa kelurahan pemerintah dinas koperasi bumdes instansi kecamatan pelayanan publik",
    theme: "navy",
    archetype: "portal",
    sampleName: "Desa Sukamaju",
    sampleTagline: "Pelayanan publik terbuka, desa maju bersama",
    sampleCity: "Kabupaten Bogor",
    heroTitle: "Layanan Publik & Informasi Resmi {nama}",
    heroSubtitle:
      "Akses layanan administrasi, pengumuman resmi, data desa, dan laporan anggaran secara terbuka untuk seluruh warga {kota}.",
    primaryCta: "Ajukan Layanan Surat",
    secondaryCta: "Lihat Pengumuman",
    catalogTitle: "Layanan Publik",
    about:
      "Pemerintah {nama} berkomitmen menghadirkan pelayanan yang cepat, ramah, dan transparan bagi seluruh warga di wilayah {kota}.",
    stats: [
      ["8.420", "Jumlah penduduk"],
      ["1 hari", "Proses surat"],
      ["100%", "APBDes dipublikasikan"],
    ],
    items: [
      item("Surat Keterangan Domisili", "Administrasi", "Selesai 1 Hari", "Gratis"),
      item("Pengantar Pembuatan KTP & KK", "Kependudukan", "Online", "Gratis"),
      item("Simpan Pinjam Koperasi Desa", "Koperasi", "Anggota", "Jasa Ringan"),
      item("Produk Unggulan BUMDes", "Ekonomi Desa", "Kopi & Gula Aren", "Lihat Katalog"),
    ],
    advantages: [
      ["Layanan Online", "Ajukan surat dari rumah dan ambil saat sudah siap."],
      ["Anggaran Terbuka", "APBDes dan realisasinya dapat dilihat setiap warga."],
      ["Pengumuman Resmi", "Informasi program dan bantuan langsung dari sumber resmi."],
    ],
    steps: [
      ["Pilih Layanan", "Tentukan jenis surat atau layanan yang dibutuhkan."],
      ["Kirim Data", "Isi formulir dan unggah dokumen pendukung."],
      ["Ambil Dokumen", "Terima notifikasi dan ambil dokumen di kantor."],
    ],
    gallery: ["Kantor pelayanan", "Musyawarah desa", "Produk BUMDes", "Pembangunan jalan desa"],
    tiers: [
      tier("Layanan Administrasi", "Gratis", ["Surat keterangan", "Pengantar kependudukan", "Legalisir"]),
      tier("Koperasi Desa", "Simpanan Pokok Rp50.000", ["Simpan pinjam", "Bagi hasil tahunan", "Rapat anggota"], true),
      tier("Mitra BUMDes", "Kerja Sama Usaha", ["Pemasaran produk desa", "Kemitraan pasok", "Laporan usaha"]),
    ],
    testimonials: [
      ["Bapak Ujang", "Warga RW 03", "Urus surat domisili tidak perlu bolak-balik, cukup ajukan online."],
      ["Ibu Euis", "Anggota Koperasi", "Informasi simpan pinjam jelas dan laporan koperasi terbuka."],
    ],
    faqs: [
      ["Berapa lama proses surat keterangan?", "Umumnya selesai dalam 1 hari kerja setelah data lengkap diterima."],
      ["Apakah layanan surat dikenakan biaya?", "Seluruh layanan administrasi di {nama} tidak dipungut biaya."],
      ["Di mana warga bisa melihat APBDes?", "APBDes dan realisasinya tersedia di halaman transparansi website."],
    ],
    hours: "Senin – Jumat, 08.00 – 15.00 WIB",
    admins: ["Pelayanan Administrasi", "Pengaduan Warga", "Koperasi & BUMDes"],
    dashboard: {
      entity: "Permohonan Layanan",
      kpis: [
        ["Permohonan Bulan Ini", "214", "+16%"],
        ["Selesai Diproses", "198", "+14%"],
        ["Pengaduan Terbuka", "6", "-3"],
        ["Realisasi APBDes", "58%", "+9%"],
      ],
    },
  },
  {
    id: "personal",
    group: "komunitas",
    label: "Personal Brand, Portofolio & Tokoh Publik",
    short: "Personal Brand",
    icon: "personal",
    keywords: "personal brand portofolio tokoh publik pembicara penulis ustadz freelancer fotografer cv",
    theme: "dark",
    archetype: "landing",
    sampleName: "Ustadz Faris Ramadhan",
    sampleTagline: "Pembicara, penulis, dan pendidik",
    sampleCity: "Bogor",
    heroTitle: "Berbagi Ilmu dan Inspirasi dari {kota}",
    heroSubtitle:
      "{nama} aktif mengisi kajian, seminar, dan pelatihan, serta menulis buku tentang keluarga dan pengembangan diri.",
    primaryCta: "Undang untuk Acara",
    secondaryCta: "Lihat Karya",
    catalogTitle: "Karya & Layanan",
    about:
      "{nama} telah berbagi ilmu di lebih dari 300 forum di berbagai kota. Fokus utamanya pada pendidikan keluarga, kepemimpinan, dan dakwah yang menyejukkan.",
    stats: [
      ["300+", "Forum & seminar"],
      ["4", "Buku terbit"],
      ["120rb+", "Pengikut media sosial"],
    ],
    items: [
      item("Seminar Parenting Islami", "Seminar", "2–3 Jam", "Hubungi Admin"),
      item("Buku: Keluarga Penuh Berkah", "Buku", "Cetakan ke-3", "Rp89.000"),
      item("Pelatihan Kepemimpinan", "Pelatihan", "1 Hari", "Hubungi Admin"),
      item("Kajian Online Pekanan", "Kajian", "Setiap Kamis", "Gratis"),
    ],
    advantages: [
      ["Materi Relevan", "Disesuaikan dengan audiens dan tujuan acara."],
      ["Pengalaman Luas", "Mengisi forum kampus, instansi, dan perusahaan."],
      ["Jadwal Jelas", "Agenda dan ketersediaan tanggal dapat dicek langsung."],
    ],
    steps: [
      ["Kirim Undangan", "Sampaikan tema, tanggal, dan lokasi acara."],
      ["Konfirmasi Jadwal", "Admin mengonfirmasi ketersediaan dan kebutuhan acara."],
      ["Hari Acara", "Materi disampaikan sesuai tema yang disepakati."],
    ],
    gallery: ["Seminar di kampus", "Kajian akbar", "Peluncuran buku", "Pelatihan instansi"],
    tiers: [
      tier("Kajian & Seminar", "Hubungi Admin", ["Tema sesuai acara", "Durasi 2–3 jam", "Sesi tanya jawab"]),
      tier("Pelatihan Instansi", "Hubungi Admin", ["Modul pelatihan", "Durasi 1 hari", "Materi tindak lanjut"], true),
      tier("Kolaborasi Konten", "Diskusi Bersama", ["Podcast & video", "Tulisan tamu", "Kampanye sosial"]),
    ],
    testimonials: [
      ["Panitia Seminar Kampus", "Mitra Acara", "Materinya menyentuh dan audiens antusias sampai sesi tanya jawab."],
      ["HRD Perusahaan", "Mitra Pelatihan", "Pelatihan kepemimpinan sangat aplikatif untuk tim kami."],
    ],
    faqs: [
      ["Bagaimana cara mengundang untuk acara?", "Kirim detail acara melalui tombol undangan, admin {nama} akan menghubungi."],
      ["Apakah bersedia mengisi acara di luar {kota}?", "Bersedia, menyesuaikan jadwal dan akomodasi yang disepakati."],
      ["Di mana bisa membeli buku?", "Buku tersedia melalui admin WhatsApp dan toko buku daring."],
    ],
    hours: "Admin: Senin – Sabtu, 09.00 – 17.00 WIB",
    admins: ["Admin Undangan Acara", "Admin Buku & Produk", "Admin Kolaborasi Media"],
    dashboard: {
      entity: "Undangan Acara",
      kpis: [
        ["Undangan Masuk", "38", "+9"],
        ["Acara Terkonfirmasi", "14", "+3"],
        ["Penjualan Buku", "462", "+12%"],
        ["Jadwal Kosong Bulan Ini", "6 hari", "-2"],
      ],
    },
  },

  // ── Kustom bebas ─────────────────────────────────────────────────────────
  {
    id: CUSTOM_PRESET_ID,
    group: "komunitas",
    label: "Bidang Lainnya (Kustom Bebas)",
    short: "Bidang Lainnya",
    icon: "kustom",
    keywords: "lainnya kustom bebas usaha lain",
    theme: "emerald",
    archetype: "company",
    sampleName: "Nama Usaha Anda",
    sampleTagline: "Solusi terpercaya di bidangnya",
    sampleCity: "Bogor",
    heroTitle: "Layanan {bidang} Terpercaya di {kota}",
    heroSubtitle:
      "{nama} hadir untuk memenuhi kebutuhan {bidang} Anda dengan pelayanan ramah, proses jelas, dan respons cepat lewat WhatsApp.",
    primaryCta: "Hubungi via WhatsApp",
    secondaryCta: "Lihat Layanan",
    catalogTitle: "Produk & Layanan",
    about:
      "{nama} melayani pelanggan di {kota} dan sekitarnya di bidang {bidang}. Kami mengutamakan kualitas, kejujuran, dan kepuasan pelanggan.",
    stats: [
      ["500+", "Pelanggan puas"],
      ["5 tahun", "Pengalaman"],
      ["< 1 jam", "Respons WhatsApp"],
    ],
    items: [
      item("Layanan Utama {bidang}", "Layanan Utama", "Terlaris", "Mulai Rp150.000"),
      item("Paket Lengkap {bidang}", "Paket", "Hemat", "Mulai Rp450.000"),
      item("Konsultasi Kebutuhan", "Konsultasi", "Gratis", "Rp0"),
      item("Layanan Prioritas", "Layanan Utama", "Proses Cepat", "Mulai Rp300.000"),
    ],
    advantages: [
      ["Pelayanan Ramah", "Tim siap membantu dari konsultasi hingga selesai."],
      ["Harga Transparan", "Biaya disampaikan jelas sebelum pekerjaan dimulai."],
      ["Respons Cepat", "Pertanyaan dijawab cepat melalui WhatsApp."],
    ],
    steps: [
      ["Konsultasi", "Ceritakan kebutuhan Anda lewat WhatsApp."],
      ["Penawaran", "Terima rincian layanan dan biaya."],
      ["Selesai", "Layanan dikerjakan sesuai kesepakatan."],
    ],
    gallery: ["Aktivitas tim", "Hasil pekerjaan", "Pelanggan kami", "Tempat usaha"],
    tiers: [
      tier("Paket Dasar", "Mulai Rp150.000", ["Layanan utama", "Konsultasi gratis", "Garansi kepuasan"]),
      tier("Paket Lengkap", "Mulai Rp450.000", ["Semua layanan dasar", "Prioritas jadwal", "Pendampingan"], true),
      tier("Paket Bisnis", "Harga Khusus", ["Volume besar", "Kontrak berkala", "Laporan rutin"]),
    ],
    testimonials: [
      ["Pelanggan A", "Pelanggan Setia", "Pelayanannya cepat dan hasilnya sesuai harapan."],
      ["Pelanggan B", "Mitra Usaha", "Komunikasi mudah lewat WhatsApp dan harganya jelas."],
    ],
    faqs: [
      ["Bagaimana cara memesan layanan {nama}?", "Cukup hubungi kami lewat WhatsApp, tim akan membantu dari awal."],
      ["Apakah melayani wilayah di luar {kota}?", "Bisa, silakan konsultasikan lokasi Anda terlebih dahulu."],
      ["Apakah ada garansi layanan?", "Ya, kami memberikan garansi kepuasan sesuai ketentuan layanan."],
    ],
    hours: "Senin – Sabtu, 08.00 – 17.00 WIB",
    admins: ["Admin Pemesanan", "Admin Layanan Pelanggan", "Admin Keuangan"],
    dashboard: {
      entity: "Pesanan",
      kpis: [
        ["Pesanan Bulan Ini", "128", "+12%"],
        ["Pendapatan", "Rp58 Jt", "+9%"],
        ["Pelanggan Baru", "41", "+6"],
        ["Tindak Lanjut", "9", "-2"],
      ],
    },
  },
];

export function getPreset(id: string): ConceptPreset {
  return conceptPresets.find((p) => p.id === id) ?? conceptPresets[0];
}

// ── Pustaka 2: Tipe struktur website ─────────────────────────────────────────

export type ArchetypeId = "landing" | "company" | "portal" | "webapp" | "enterprise";

export interface Archetype {
  id: ArchetypeId;
  name: string;
  short: string;
  description: string;
  pages: string;
  refPrice: string;
  defaultSections: SectionId[];
}

export const archetypes: Archetype[] = [
  {
    id: "landing",
    name: "Landing Page Promosi",
    short: "Landing Page",
    description: "1 halaman fokus yang mengarahkan pengunjung langsung menghubungi WhatsApp.",
    pages: "1 halaman",
    refPrice: "Rp2.000.000",
    defaultSections: ["stats", "catalog", "advantages", "steps", "testimonials", "faq", "location"],
  },
  {
    id: "company",
    name: "Company Profile & Katalog",
    short: "Company Profile",
    description: "Profil lengkap, katalog produk/layanan, dan panel admin untuk ubah konten mandiri.",
    pages: "5–7 halaman + admin",
    refPrice: "Rp4.000.000",
    defaultSections: ["stats", "about", "catalog", "advantages", "gallery", "testimonials", "faq", "location"],
  },
  {
    id: "portal",
    name: "Portal Lembaga / Sekolah / Yayasan",
    short: "Portal Lembaga",
    description: "Berita & artikel, daftar program, formulir pendaftaran/donasi, dan panel admin.",
    pages: "Multi-halaman + admin",
    refPrice: "Rp4.000.000 – Rp6.000.000",
    defaultSections: ["stats", "about", "catalog", "steps", "gallery", "pricing", "faq", "location"],
  },
  {
    id: "webapp",
    name: "Web App & Sistem Dashboard Operasional",
    short: "Web App & Dashboard",
    description: "Website publik plus dashboard internal: KPI, grafik tren, tabel data, dan akun tim.",
    pages: "Website + dashboard",
    refPrice: "Mulai Rp6.000.000",
    defaultSections: ["stats", "catalog", "advantages", "steps", "pricing", "faq", "location"],
  },
  {
    id: "enterprise",
    name: "Katalog Besar & Solusi Korporasi",
    short: "Korporasi",
    description: "Katalog 50–500+ produk dengan pencarian & filter, multi-admin WA, artikel SEO, dan pelatihan tim.",
    pages: "Skala korporasi",
    refPrice: "Mulai Rp12.000.000 – Rp25.000.000+",
    defaultSections: [
      "stats",
      "about",
      "catalog",
      "advantages",
      "steps",
      "gallery",
      "pricing",
      "testimonials",
      "faq",
      "location",
    ],
  },
];

export function getArchetype(id: ArchetypeId): Archetype {
  return archetypes.find((a) => a.id === id) ?? archetypes[0];
}

// ── Pustaka 3: Tema visual & palet warna ─────────────────────────────────────

export type ThemeId =
  | "apple"
  | "emerald"
  | "navy"
  | "industrial"
  | "warm"
  | "royal"
  | "medical"
  | "dark";

export interface VisualTheme {
  id: ThemeId;
  name: string;
  hint: string;
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  dark: boolean;
  /** Gaya sudut tombol & kartu. */
  radius: "tegas" | "lembut" | "bulat";
  /** Gaya huruf judul. */
  font: "modern" | "netral" | "klasik";
}

export const visualThemes: VisualTheme[] = [
  {
    id: "apple",
    name: "Apple Minimalist Clean",
    hint: "Putih bersih, slate gelap, aksen biru",
    primary: "#0071E3",
    accent: "#1D1D1F",
    bg: "#FFFFFF",
    surface: "#F5F5F7",
    text: "#1D1D1F",
    muted: "#6E6E73",
    border: "rgba(0,0,0,0.08)",
    dark: false,
    radius: "bulat",
    font: "modern",
  },
  {
    id: "emerald",
    name: "Emerald Syariah Modern",
    hint: "Putih mint, deep emerald, warm amber",
    primary: "#0F4C3A",
    accent: "#B45309",
    bg: "#F8FAF9",
    surface: "#FFFFFF",
    text: "#10231C",
    muted: "#5F6662",
    border: "rgba(15,76,58,0.12)",
    dark: false,
    radius: "lembut",
    font: "modern",
  },
  {
    id: "navy",
    name: "Corporate Navy Executive",
    hint: "Navy & biru baja untuk PT, konsultan, instansi",
    primary: "#0F2942",
    accent: "#3B6EA5",
    bg: "#FFFFFF",
    surface: "#F3F6FA",
    text: "#0F172A",
    muted: "#5B6576",
    border: "rgba(15,41,66,0.12)",
    dark: false,
    radius: "tegas",
    font: "netral",
  },
  {
    id: "industrial",
    name: "Industrial Charcoal & Amber",
    hint: "Gelap tegas untuk alat teknik, baja, otomotif",
    primary: "#D97706",
    accent: "#F59E0B",
    bg: "#18181B",
    surface: "#232326",
    text: "#F4F4F5",
    muted: "#A1A1AA",
    border: "rgba(255,255,255,0.10)",
    dark: true,
    radius: "tegas",
    font: "netral",
  },
  {
    id: "warm",
    name: "Warm Earth & Culinary",
    hint: "Krem hangat & terracotta untuk F&B, properti, kriya",
    primary: "#9A3412",
    accent: "#A16207",
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    text: "#2B1D14",
    muted: "#7A6A5D",
    border: "rgba(154,52,18,0.14)",
    dark: false,
    radius: "lembut",
    font: "klasik",
  },
  {
    id: "royal",
    name: "Royal Ivory & Gold",
    hint: "Gading, zamrud tua & emas untuk umrah, pesantren, yayasan",
    primary: "#14532D",
    accent: "#B8913A",
    bg: "#FDFBF7",
    surface: "#FFFFFF",
    text: "#1F2A24",
    muted: "#6B6F68",
    border: "rgba(20,83,45,0.12)",
    dark: false,
    radius: "lembut",
    font: "klasik",
  },
  {
    id: "medical",
    name: "Fresh Medical & Teal",
    hint: "Putih bersih & teal untuk klinik, apotek, edukasi",
    primary: "#0D9488",
    accent: "#0284C7",
    bg: "#FFFFFF",
    surface: "#F0FDFA",
    text: "#0F2A2A",
    muted: "#5B6B6B",
    border: "rgba(13,148,136,0.14)",
    dark: false,
    radius: "bulat",
    font: "netral",
  },
  {
    id: "dark",
    name: "Modern Dark Luxury",
    hint: "Mode gelap premium untuk teknologi, portofolio, properti mewah",
    primary: "#E2B865",
    accent: "#60A5FA",
    bg: "#0B1120",
    surface: "#111A2E",
    text: "#E5E7EB",
    muted: "#94A3B8",
    border: "rgba(255,255,255,0.09)",
    dark: true,
    radius: "lembut",
    font: "modern",
  },
];

/** Gaya huruf judul prototype (bawaan mengikuti tema). */
export type HeadingFont = VisualTheme["font"];

export const headingFonts: { id: HeadingFont; label: string; hint: string }[] = [
  { id: "modern", label: "Modern", hint: "Tegas & kekinian" },
  { id: "netral", label: "Netral", hint: "Bersih & mudah dibaca" },
  { id: "klasik", label: "Klasik", hint: "Serif elegan & berwibawa" },
];

export function getTheme(id: ThemeId): VisualTheme {
  return visualThemes.find((t) => t.id === id) ?? visualThemes[1];
}

// ── Pustaka 4: Layout hero & modul seksi ─────────────────────────────────────

export type HeroLayout = "split" | "centered" | "bento";

export const heroLayouts: { id: HeroLayout; label: string; short: string }[] = [
  { id: "split", label: "Kiri-Kanan (Split)", short: "Kiri-Kanan" },
  { id: "centered", label: "Tengah Elegan (Centered)", short: "Tengah" },
  { id: "bento", label: "Bento Modern (Kartu Ringkas)", short: "Bento" },
];

export type SectionId =
  | "header"
  | "hero"
  | "stats"
  | "about"
  | "catalog"
  | "advantages"
  | "steps"
  | "gallery"
  | "pricing"
  | "testimonials"
  | "faq"
  | "location"
  | "form"
  | "floatwa";

export interface SectionModule {
  id: SectionId;
  label: string;
  /** Label menu di navigasi prototype. */
  navLabel?: string;
}

export const sectionModules: SectionModule[] = [
  { id: "header", label: "Header & Navigasi" },
  { id: "hero", label: "Hero Banner & Tombol Utama" },
  { id: "stats", label: "Angka Statistik / Pencapaian" },
  { id: "about", label: "Tentang Kami / Profil Singkat", navLabel: "Tentang" },
  { id: "catalog", label: "Katalog Produk / Daftar Layanan / Program", navLabel: "Katalog" },
  { id: "advantages", label: "Keunggulan Utama", navLabel: "Keunggulan" },
  { id: "steps", label: "Alur Pemesanan / Cara Daftar (3 Langkah)", navLabel: "Cara Pesan" },
  { id: "gallery", label: "Galeri Proyek / Dokumentasi", navLabel: "Galeri" },
  { id: "pricing", label: "Daftar Paket / Kisaran Harga", navLabel: "Paket" },
  { id: "testimonials", label: "Kata Pelanggan / Testimoni", navLabel: "Testimoni" },
  { id: "faq", label: "Pertanyaan Umum (FAQ)", navLabel: "FAQ" },
  { id: "location", label: "Lokasi, Jam Operasional & Multi-Admin WhatsApp", navLabel: "Kontak" },
  { id: "form", label: "Formulir Kontak / Pendaftaran Online" },
  { id: "floatwa", label: "Ajakan Penutup + Tombol WhatsApp Melayang" },
];

/** Urutan bawaan seluruh modul halaman. */
export const ALL_SECTION_IDS: SectionId[] = sectionModules.map((s) => s.id);

export function getSectionModule(id: SectionId): SectionModule {
  return sectionModules.find((s) => s.id === id)!;
}

// ── Pustaka 5: Fitur tambahan ────────────────────────────────────────────────

export type AddonId = "cms" | "multiwa" | "domain" | "login" | "pdf" | "logo";

export interface ConceptAddon {
  id: AddonId;
  label: string;
  hint: string;
  /** Paket resmi lain yang ikut dihitung dalam bundling. */
  bundlePackageId?: string;
}

export const conceptAddons: ConceptAddon[] = [
  {
    id: "cms",
    label: "Halaman Admin / Ubah Konten Sendiri (CMS)",
    hint: "Minimal paket Modern Corporate Website",
  },
  {
    id: "multiwa",
    label: "Integrasi Multi-Admin WhatsApp (2–3 CS)",
    hint: "Pesan otomatis diarahkan ke admin yang tepat",
  },
  {
    id: "domain",
    label: "Domain Resmi (.com / .id) & Email Bisnis",
    hint: "Gratis tahun pertama mulai paket Corporate Website",
  },
  {
    id: "login",
    label: "Sistem Login / Dashboard Data Internal",
    hint: "Minimal paket Custom Web App & Dashboard",
  },
  {
    id: "pdf",
    label: "Sekalian Dokumen Company Profile PDF",
    hint: "+Rp850rb · masuk hitungan bundling",
    bundlePackageId: "data-pitchdeck",
  },
  {
    id: "logo",
    label: "Sekalian Perapian Logo & Setup Sosmed",
    hint: "+Rp500rb · masuk hitungan bundling",
    bundlePackageId: "design-starter",
  },
];

// ── Utilitas teks ────────────────────────────────────────────────────────────

export interface ConceptTextContext {
  nama: string;
  kota: string;
  bidang: string;
}

/** Ganti {nama}, {kota}, {bidang} dengan input klien. */
export function fillText(text: string, ctx: ConceptTextContext): string {
  return text
    .replace(/\{nama\}/g, ctx.nama)
    .replace(/\{kota\}/g, ctx.kota)
    .replace(/\{bidang\}/g, ctx.bidang);
}

/** "Dapur Nusantara" → "dapurnusantara" untuk address bar pratinjau. */
export function toDomainSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 28);
  return slug || "namabisnisanda";
}
