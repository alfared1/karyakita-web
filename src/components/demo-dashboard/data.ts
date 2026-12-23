/**
 * Data contoh & utilitas murni untuk halaman /demo-dashboard.
 * Seluruh angka di sini fiktif dan dibangkitkan di browser — tidak ada backend.
 */

export type Ctx = "lembaga" | "usaha";
export type Role = "pimpinan" | "kepala" | "staf";
export type Period = "hari" | "minggu" | "bulan";
export type ModuleId = "ringkasan" | "keuangan" | "program" | "unit" | "laporan";
export type TxnType = "masuk" | "keluar";
export type ProgramStatus = "menunggu" | "berjalan" | "selesai";
export type Tone = "emerald" | "amber" | "neutral";

export interface Txn {
  id: string;
  at: number;
  desc: string;
  category: string;
  /** Unit / divisi pemilik transaksi. */
  unit: string;
  type: TxnType;
  amount: number;
}

export interface Program {
  id: string;
  code: string;
  name: string;
  owner: string;
  amount: number;
  due: number;
  status: ProgramStatus;
  category: string;
  division: string;
  /** Target progres pekerjaan 0–100. */
  progress: number;
}

export interface UnitItem {
  id: string;
  name: string;
  sub: string;
  division: string;
  /** Lembaga: jumlah personel. Usaha: tidak dipakai. */
  staff: number;
  /** Lembaga: persentase kehadiran. Usaha: jumlah stok. */
  value: number;
  /** Lembaga: ambang kehadiran (90). Usaha: batas minimum stok. */
  min: number;
  /** Lembaga: laporan harian sudah terkirim. */
  reported: boolean;
  updatedAt: number;
}

export interface Activity {
  id: string;
  at: number;
  text: string;
  tone: Tone;
  division?: string;
  category?: string;
}

/** Usaha: kehadiran tim per divisi (Lembaga memakai data kehadiran unit). */
export interface TeamGroup {
  id: string;
  name: string;
  division: string;
  staff: number;
  present: number;
}

/** Absensi persona staf yang disimulasikan pada peran Staf / Operasional. */
export interface CheckInState {
  inAt: number | null;
  outAt: number | null;
  reports: number;
}

export interface Dataset {
  txns: Txn[];
  programs: Program[];
  units: UnitItem[];
  activities: Activity[];
  teams: TeamGroup[];
  checkIn: CheckInState;
}

/* ------------------------------------------------------------------ */
/* Waktu & format (semua dihitung dalam WIB)                            */
/* ------------------------------------------------------------------ */

export const MINUTE = 60_000;
export const HOUR = 3_600_000;
export const DAY = 86_400_000;
const WIB_OFFSET = 7 * HOUR;
const TZ = "Asia/Jakarta";

export function dayStart(ms: number): number {
  return Math.floor((ms + WIB_OFFSET) / DAY) * DAY - WIB_OFFSET;
}

export function hourOf(ms: number): number {
  return new Date(ms + WIB_OFFSET).getUTCHours();
}

const numberFmt = new Intl.NumberFormat("id-ID");
const oneDecimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const pctFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const timeFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const clockFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit" });
const shortDateFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short" });
const longDateFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });
const weekdayFmt = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "short" });
export const isoDateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
export const isoTimeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export const formatNumber = (n: number) => numberFmt.format(Math.round(n));

export function rupiah(n: number): string {
  const sign = n < 0 ? "−" : "";
  return `${sign}Rp${numberFmt.format(Math.abs(Math.round(n)))}`;
}

/** Angka ringkas: "12,5 jt", "850 rb". */
export function compact(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (a >= 1e9) return `${sign}${oneDecimal.format(a / 1e9)} M`;
  if (a >= 1e6) return `${sign}${oneDecimal.format(a / 1e6)} jt`;
  if (a >= 1e3) return `${sign}${Math.round(a / 1e3)} rb`;
  return `${sign}${Math.round(a)}`;
}

export const rupiahCompact = (n: number) => (n < 0 ? `−Rp${compact(-n)}` : `Rp${compact(n)}`);
export const percent = (ratio: number) => `${pctFmt.format(ratio * 100)}%`;
export const formatTime = (ms: number) => timeFmt.format(ms);
export const formatClock = (ms: number) => clockFmt.format(ms);
export const formatShortDate = (ms: number) => shortDateFmt.format(ms);
export const formatLongDate = (ms: number) => longDateFmt.format(ms);

/* ------------------------------------------------------------------ */
/* Konfigurasi per konteks                                             */
/* ------------------------------------------------------------------ */

interface CategoryDef {
  name: string;
  min: number;
  max: number;
  step: number;
  weight: number;
  descs: string[];
  divisions: string[];
  /** Usaha: penjualan barang yang mengurangi stok. */
  sale?: boolean;
}

export interface CtxConfig {
  switchLabel: string;
  orgName: string;
  modules: Record<ModuleId, { label: string; title: string; desc: string }>;
  masuk: CategoryDef[];
  keluar: CategoryDef[];
  divisions: string[];
  divisionLabel: string;
  perDay: { masuk: [number, number]; keluar: [number, number] };
  kpi: { masuk: string; keluar: string; net: string; count: string; countSuffix: string };
  measureLabel: Record<TxnType, string>;
  chartTitle: Record<TxnType, string>;
  donutTitle: Record<TxnType, string>;
  program: { noun: string; ownerLabel: string };
  unit: { metricLabel: string; okHint: string; target: number };
  /** Unit yang dipimpin Kepala Unit sekaligus unit kerja persona staf (Row-Level Security). */
  rlsUnit: string;
  staff: { name: string; title: string; groupId: string };
  attendanceLabel: string;
}

export const CONFIG: Record<Ctx, CtxConfig> = {
  lembaga: {
    switchLabel: "Lembaga / Yayasan",
    orgName: "Yayasan Cahaya Ilmu (Contoh)",
    modules: {
      ringkasan: {
        label: "Ringkasan Eksekutif",
        title: "Ringkasan Eksekutif",
        desc: "Gambaran utuh kondisi keuangan, program, dan unit yayasan dalam satu layar.",
      },
      keuangan: {
        label: "Keuangan & Arus Kas",
        title: "Keuangan & Arus Kas",
        desc: "Seluruh pemasukan dan pengeluaran yayasan tercatat rapi dan dapat ditelusuri.",
      },
      program: {
        label: "Program & Persetujuan",
        title: "Program & Persetujuan",
        desc: "Pantau pengajuan anggaran program dan setujui langsung dari dashboard.",
      },
      unit: { label: "Unit, SDM & Absensi", title: "Unit, SDM & Absensi", desc: "Rekap absensi harian, kehadiran personel, dan status laporan setiap unit." },
      laporan: {
        label: "Pusat Laporan & Ekspor",
        title: "Pusat Laporan & Ekspor",
        desc: "Laporan siap cetak dan siap diunduh untuk rapat pengurus, mengikuti filter aktif.",
      },
    },
    masuk: [
      {
        name: "SPP & Biaya Pendidikan",
        min: 350_000,
        max: 1_250_000,
        step: 25_000,
        weight: 5,
        divisions: ["Unit Pendidikan"],
        descs: [
          "Pembayaran SPP siswa kelas 4A",
          "Pembayaran SPP santri putri",
          "Biaya kegiatan siswa kelas 9",
          "Pembayaran SPP siswa kelas 2B",
          "Uang pangkal siswa baru",
        ],
      },
      {
        name: "Donasi & Infak",
        min: 50_000,
        max: 2_500_000,
        step: 5_000,
        weight: 4,
        divisions: ["Zakat & Sosial", "Unit Pendidikan", "Sarana & Fasilitas"],
        descs: ["Infak Jumat jamaah", "Donasi program beasiswa", "Infak kotak amal masjid", "Donasi renovasi kelas", "Donasi transfer Hamba Allah"],
      },
      {
        name: "Zakat",
        min: 250_000,
        max: 3_000_000,
        step: 50_000,
        weight: 2,
        divisions: ["Zakat & Sosial"],
        descs: ["Zakat maal donatur", "Zakat profesi guru & karyawan", "Zakat penghasilan donatur tetap"],
      },
      {
        name: "Wakaf",
        min: 500_000,
        max: 5_000_000,
        step: 100_000,
        weight: 0.6,
        divisions: ["Sarana & Fasilitas"],
        descs: ["Wakaf pembangunan masjid", "Wakaf Al-Qur'an santri"],
      },
      {
        name: "Hibah Program",
        min: 3_000_000,
        max: 12_000_000,
        step: 500_000,
        weight: 0.25,
        divisions: ["Unit Pendidikan", "Zakat & Sosial"],
        descs: ["Hibah program literasi", "Hibah CSR sarana belajar"],
      },
    ],
    keluar: [
      {
        name: "Gaji & Honor",
        min: 2_000_000,
        max: 6_000_000,
        step: 250_000,
        weight: 1.2,
        divisions: ["Unit Pendidikan", "Sekretariat & Umum"],
        descs: ["Honor guru tahfidz", "Gaji staf administrasi", "Honor pengajar ekstrakurikuler"],
      },
      {
        name: "Operasional",
        min: 150_000,
        max: 1_500_000,
        step: 25_000,
        weight: 3,
        divisions: ["Sekretariat & Umum"],
        descs: ["Tagihan listrik & air", "Internet & langganan aplikasi", "Bahan bakar kendaraan operasional"],
      },
      {
        name: "Program Sosial",
        min: 500_000,
        max: 3_500_000,
        step: 100_000,
        weight: 1.5,
        divisions: ["Zakat & Sosial"],
        descs: ["Santunan anak yatim", "Paket sembako dhuafa", "Beasiswa santri berprestasi"],
      },
      {
        name: "Pemeliharaan Gedung",
        min: 300_000,
        max: 2_500_000,
        step: 50_000,
        weight: 1,
        divisions: ["Sarana & Fasilitas"],
        descs: ["Perbaikan atap kelas", "Servis AC ruang guru", "Pengecatan pagar sekolah"],
      },
      {
        name: "ATK & Konsumsi",
        min: 75_000,
        max: 600_000,
        step: 5_000,
        weight: 2,
        divisions: ["Sekretariat & Umum", "Unit Pendidikan"],
        descs: ["ATK kantor", "Konsumsi rapat pengurus", "Fotokopi soal ujian"],
      },
    ],
    divisions: ["Unit Pendidikan", "Zakat & Sosial", "Sarana & Fasilitas", "Sekretariat & Umum"],
    divisionLabel: "Unit / Divisi",
    perDay: { masuk: [3, 6], keluar: [1, 3] },
    kpi: { masuk: "Total Pemasukan", keluar: "Total Pengeluaran", net: "Saldo Bersih", count: "Transaksi Masuk", countSuffix: "transaksi" },
    measureLabel: { masuk: "Pemasukan", keluar: "Pengeluaran" },
    chartTitle: { masuk: "Pemasukan vs Target", keluar: "Pengeluaran vs Anggaran" },
    donutTitle: { masuk: "Komposisi Pemasukan", keluar: "Komposisi Pengeluaran" },
    program: { noun: "Program", ownerLabel: "Penanggung Jawab" },
    unit: { metricLabel: "Kehadiran", okHint: "Kehadiran ≥ 90% & laporan terkirim", target: 95 },
    rlsUnit: "Unit Pendidikan",
    staff: { name: "Rahmat Hidayat", title: "Staf Tata Usaha Unit SD", groupId: "lembaga-u1" },
    attendanceLabel: "Tingkat Kehadiran",
  },
  usaha: {
    switchLabel: "Usaha / Bisnis",
    orgName: "CV Berkah Niaga (Contoh)",
    modules: {
      ringkasan: {
        label: "Ringkasan Eksekutif",
        title: "Ringkasan Eksekutif",
        desc: "Omzet, biaya, pesanan, dan stok usaha Anda dalam satu layar.",
      },
      keuangan: {
        label: "Omzet & Arus Kas",
        title: "Omzet & Arus Kas",
        desc: "Seluruh penjualan dan biaya usaha tercatat rapi dan dapat ditelusuri.",
      },
      program: {
        label: "Pesanan & Persetujuan",
        title: "Pesanan & Persetujuan",
        desc: "Pantau pesanan mitra dan setujui diskon atau tempo pembayaran dalam 1 klik.",
      },
      unit: { label: "Stok Gudang & Tim", title: "Stok Gudang & Tim", desc: "Stok setiap barang terhadap batas minimum, serta kehadiran tim harian." },
      laporan: {
        label: "Pusat Laporan & Ekspor",
        title: "Pusat Laporan & Ekspor",
        desc: "Laporan siap cetak dan siap diunduh untuk evaluasi usaha, mengikuti filter aktif.",
      },
    },
    masuk: [
      {
        name: "Penjualan Toko",
        min: 35_000,
        max: 850_000,
        step: 5_000,
        weight: 5,
        sale: true,
        divisions: ["Outlet Utama"],
        descs: ["Penjualan kasir toko", "Penjualan harian etalase", "Transaksi QRIS pelanggan"],
      },
      {
        name: "Pesanan Online",
        min: 60_000,
        max: 1_200_000,
        step: 5_000,
        weight: 3.5,
        sale: true,
        divisions: ["Penjualan Online"],
        descs: ["Pesanan marketplace", "Pesanan via WhatsApp", "Pesanan website toko"],
      },
      {
        name: "Grosir / B2B",
        min: 1_000_000,
        max: 6_000_000,
        step: 100_000,
        weight: 0.8,
        divisions: ["B2B & Grosir"],
        descs: ["Pesanan grosir mitra warung", "Pembayaran invoice reseller", "Order rutin kantin mitra"],
      },
      {
        name: "Jasa & Layanan",
        min: 100_000,
        max: 750_000,
        step: 25_000,
        weight: 1,
        divisions: ["Outlet Utama", "Penjualan Online"],
        descs: ["Jasa pengantaran", "Paket hampers custom", "Biaya layanan katering"],
      },
    ],
    keluar: [
      {
        name: "Bahan Baku",
        min: 500_000,
        max: 3_500_000,
        step: 50_000,
        weight: 2,
        divisions: ["Gudang & Logistik"],
        descs: ["Belanja bahan baku pemasok", "Restok kemasan", "Pembelian stok gudang"],
      },
      {
        name: "Gaji Karyawan",
        min: 1_500_000,
        max: 4_000_000,
        step: 250_000,
        weight: 0.6,
        divisions: ["Outlet Utama", "Gudang & Logistik"],
        descs: ["Gaji kasir & pramuniaga", "Upah harian gudang", "Bonus target tim penjualan"],
      },
      {
        name: "Operasional",
        min: 100_000,
        max: 1_200_000,
        step: 25_000,
        weight: 2,
        divisions: ["Outlet Utama"],
        descs: ["Listrik & air toko", "Sewa mesin kasir", "Internet toko"],
      },
      {
        name: "Pemasaran",
        min: 150_000,
        max: 1_500_000,
        step: 50_000,
        weight: 1,
        divisions: ["Penjualan Online"],
        descs: ["Iklan media sosial", "Cetak brosur promo", "Kerja sama kreator lokal"],
      },
      {
        name: "Logistik",
        min: 50_000,
        max: 600_000,
        step: 5_000,
        weight: 1.2,
        divisions: ["Gudang & Logistik", "B2B & Grosir"],
        descs: ["Ongkos kirim kurir", "Bensin armada antar", "Kardus & bubble wrap"],
      },
    ],
    divisions: ["B2B & Grosir", "Penjualan Online", "Outlet Utama", "Gudang & Logistik"],
    divisionLabel: "Unit / Divisi",
    perDay: { masuk: [6, 10], keluar: [2, 3] },
    kpi: { masuk: "Omzet", keluar: "Biaya Operasional", net: "Laba Operasional", count: "Pesanan Masuk", countSuffix: "pesanan" },
    measureLabel: { masuk: "Omzet", keluar: "Biaya" },
    chartTitle: { masuk: "Omzet vs Target", keluar: "Biaya vs Anggaran" },
    donutTitle: { masuk: "Komposisi Omzet", keluar: "Komposisi Biaya" },
    program: { noun: "Pesanan", ownerLabel: "Sales" },
    unit: { metricLabel: "Stok", okHint: "Stok di atas 120% batas minimum", target: 0 },
    rlsUnit: "B2B & Grosir",
    staff: { name: "Dimas Saputra", title: "Staf Admin B2B & Grosir", groupId: "usaha-t0" },
    attendanceLabel: "Kehadiran Tim",
  },
};

export const ROLE_ORDER: Role[] = ["pimpinan", "kepala", "staf"];
export const ROLE_LABEL: Record<Role, string> = { pimpinan: "Pimpinan / Owner", kepala: "Kepala Unit (RLS)", staf: "Staf / Operasional" };
export const ROLE_SHORT: Record<Role, string> = { pimpinan: "Pimpinan", kepala: "Kepala Unit", staf: "Staf" };

/** Peran selain Pimpinan dikunci ke satu unit (Row-Level Security). */
export function rlsUnitOf(ctx: Ctx, role: Role): string | null {
  return role === "pimpinan" ? null : CONFIG[ctx].rlsUnit;
}

export const MODULE_ORDER: ModuleId[] = ["ringkasan", "keuangan", "program", "unit", "laporan"];
export const PROGRAM_STATUS_LABEL: Record<ProgramStatus, string> = {
  menunggu: "Menunggu Persetujuan",
  berjalan: "Berjalan",
  selesai: "Selesai",
};

/** Warna segmen: emerald bertingkat + amber, cukup kontras satu sama lain. */
export const SEGMENT_COLORS = ["#0F4C3A", "#3F8A6E", "#8DBBA6", "#B45309", "#E0A867"];

export function categoriesOf(ctx: Ctx, type: TxnType): string[] {
  return CONFIG[ctx][type].map((c) => c.name);
}

export function categoryType(ctx: Ctx, category: string): TxnType | null {
  if (CONFIG[ctx].masuk.some((c) => c.name === category)) return "masuk";
  if (CONFIG[ctx].keluar.some((c) => c.name === category)) return "keluar";
  return null;
}

export function isSaleCategory(ctx: Ctx, category: string): boolean {
  return CONFIG[ctx].masuk.some((c) => c.name === category && c.sale);
}

export function divisionsForCategory(ctx: Ctx, category: string): string[] {
  const def = [...CONFIG[ctx].masuk, ...CONFIG[ctx].keluar].find((c) => c.name === category);
  return def ? def.divisions : CONFIG[ctx].divisions;
}

/* ------------------------------------------------------------------ */
/* Pembangkit data                                                     */
/* ------------------------------------------------------------------ */

export type Rand = () => number;

/** PRNG deterministik agar data awal selalu sama setiap Reset. */
function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rnd: Rand, list: T[]): T => list[Math.floor(rnd() * list.length)];
const randInt = (rnd: Rand, min: number, max: number) => min + Math.floor(rnd() * (max - min + 1));

function pickWeighted(rnd: Rand, list: CategoryDef[]): CategoryDef {
  const total = list.reduce((s, c) => s + c.weight, 0);
  let r = rnd() * total;
  for (const c of list) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return list[list.length - 1];
}

function amountFor(rnd: Rand, c: CategoryDef): number {
  const raw = c.min + rnd() * (c.max - c.min);
  return Math.max(c.step, Math.round(raw / c.step) * c.step);
}

/** Transaksi acak untuk simulasi Auto-Live (75% pemasukan). */
export function randomTxn(ctx: Ctx, at: number, id: string, rnd: Rand = Math.random): Txn {
  const cfg = CONFIG[ctx];
  const type: TxnType = rnd() < 0.75 ? "masuk" : "keluar";
  const pool = type === "keluar" ? cfg.keluar.filter((c) => c.max <= 2_500_000) : cfg.masuk;
  const cat = pickWeighted(rnd, pool);
  return { id, at, type, category: cat.name, desc: pick(rnd, cat.descs), unit: pick(rnd, cat.divisions), amount: amountFor(rnd, cat) };
}

function seedTxns(ctx: Ctx, now: number, rnd: Rand): Txn[] {
  const cfg = CONFIG[ctx];
  const today = dayStart(now);
  const nowHour = (now - today) / HOUR;
  const txns: Txn[] = [];
  let n = 0;

  for (let d = 61; d >= 0; d--) {
    const start = today - d * DAY;
    // Hari ini: transaksi hanya sampai jam sekarang, jumlahnya sebanding jam yang sudah lewat.
    const lowHour = d === 0 ? Math.min(7, Math.max(0, nowHour - 1)) : 7;
    const highHour = d === 0 ? Math.max(lowHour + 0.1, Math.min(nowHour, 20.5)) : 20.5;
    const share = d === 0 ? Math.min(1, Math.max(0.4, (nowHour - 7) / 13.5)) : 1;

    for (const type of ["masuk", "keluar"] as TxnType[]) {
      const [lo, hi] = cfg.perDay[type];
      const base = randInt(rnd, lo, hi);
      // Hari ini selalu tampil sehat di jam berapa pun: beberapa pemasukan, pengeluaran kecil.
      const count = d === 0 ? (type === "masuk" ? Math.max(4, Math.round(base * share)) : Math.max(1, Math.round(base * share * 0.5))) : base;
      const pool = d === 0 && type === "keluar" ? cfg.keluar.filter((c) => c.max <= 2_500_000) : cfg[type];
      for (let i = 0; i < count; i++) {
        const cat = pickWeighted(rnd, pool);
        const hour = lowHour + rnd() * (highHour - lowHour);
        txns.push({
          id: `${ctx}-s${n++}`,
          at: Math.min(now - MINUTE, Math.round(start + hour * HOUR)),
          type,
          category: cat.name,
          desc: pick(rnd, cat.descs),
          unit: pick(rnd, cat.divisions),
          amount: amountFor(rnd, cat),
        });
      }
    }
  }
  return txns.sort((a, b) => b.at - a.at);
}

function seedPrograms(ctx: Ctx, now: number): Program[] {
  const day = (n: number) => dayStart(now) + n * DAY + 17 * HOUR;
  type Row = Omit<Program, "id">;
  const rows: Row[] =
    ctx === "lembaga"
      ? [
          { code: "PRG-031", name: "Renovasi Ruang Kelas SD", owner: "Ibu Siti Rahmawati", amount: 18_500_000, due: day(9), status: "menunggu", category: "Pemeliharaan Gedung", division: "Sarana & Fasilitas", progress: 0 },
          { code: "PRG-032", name: "Beasiswa Santri Yatim Semester Genap", owner: "Ust. Ahmad Fauzi", amount: 12_000_000, due: day(14), status: "menunggu", category: "Program Sosial", division: "Zakat & Sosial", progress: 0 },
          { code: "PRG-033", name: "Pengadaan Laptop Lab Komputer", owner: "Bpk. Hendra Wijaya", amount: 24_750_000, due: day(21), status: "menunggu", category: "Operasional", division: "Unit Pendidikan", progress: 0 },
          { code: "PRG-028", name: "Santunan Akhir Tahun 300 Paket", owner: "Ibu Nur Aini", amount: 9_000_000, due: day(4), status: "berjalan", category: "Program Sosial", division: "Zakat & Sosial", progress: 80 },
          { code: "PRG-029", name: "Pelatihan Guru Kurikulum Merdeka", owner: "Bpk. Rudi Hartono", amount: 6_500_000, due: day(6), status: "berjalan", category: "Operasional", division: "Unit Pendidikan", progress: 55 },
          { code: "PRG-030", name: "Penyaluran Zakat Maal Triwulan IV", owner: "Ust. Yusuf Hidayat", amount: 15_200_000, due: day(3), status: "berjalan", category: "Program Sosial", division: "Zakat & Sosial", progress: 35 },
          { code: "PRG-026", name: "Pengecatan Gedung Asrama", owner: "Bpk. Agus Priyanto", amount: 7_800_000, due: day(-5), status: "selesai", category: "Pemeliharaan Gedung", division: "Sarana & Fasilitas", progress: 100 },
          { code: "PRG-027", name: "Wisuda Tahfidz Angkatan 5", owner: "Ibu Dewi Lestari", amount: 5_250_000, due: day(-2), status: "selesai", category: "Operasional", division: "Unit Pendidikan", progress: 100 },
        ]
      : [
          { code: "PO-2412-041", name: "Grosir 40 dus · Toko Makmur Jaya", owner: "Rina Marlina", amount: 8_750_000, due: day(2), status: "menunggu", category: "Grosir / B2B", division: "B2B & Grosir", progress: 0 },
          { code: "PO-2412-042", name: "Tempo 14 hari · Koperasi Karyawan Sejahtera", owner: "Fajar Nugroho", amount: 12_400_000, due: day(5), status: "menunggu", category: "Grosir / B2B", division: "B2B & Grosir", progress: 0 },
          { code: "PO-2412-043", name: "Diskon 7% · Katering Berkah Rasa", owner: "Sinta Ayu", amount: 4_150_000, due: day(1), status: "menunggu", category: "Jasa & Layanan", division: "Outlet Utama", progress: 0 },
          { code: "PO-2412-037", name: "Restok bulanan · Minimarket Harapan", owner: "Bayu Pratama", amount: 6_300_000, due: day(1), status: "berjalan", category: "Grosir / B2B", division: "B2B & Grosir", progress: 70 },
          { code: "PO-2412-038", name: "Hampers akhir tahun · Kantor Mitra Sentosa", owner: "Rina Marlina", amount: 5_600_000, due: day(3), status: "berjalan", category: "Jasa & Layanan", division: "Penjualan Online", progress: 45 },
          { code: "PO-2412-039", name: "Order rutin · Kantin Sehat Mitra", owner: "Fajar Nugroho", amount: 2_850_000, due: day(2), status: "berjalan", category: "Grosir / B2B", division: "B2B & Grosir", progress: 60 },
          { code: "PO-2412-035", name: "Grosir 25 dus · Warung Sumber Rezeki", owner: "Sinta Ayu", amount: 5_200_000, due: day(-3), status: "selesai", category: "Grosir / B2B", division: "B2B & Grosir", progress: 100 },
          { code: "PO-2412-036", name: "Pesanan kopi · Kafe Senja", owner: "Bayu Pratama", amount: 3_450_000, due: day(-1), status: "selesai", category: "Grosir / B2B", division: "B2B & Grosir", progress: 100 },
        ];
  return rows.map((r, i) => ({ ...r, id: `${ctx}-p${i}` }));
}

function seedUnits(ctx: Ctx, now: number): UnitItem[] {
  const ago = (m: number) => now - m * MINUTE;
  type Row = Omit<UnitItem, "id" | "sub"> & { sub?: string };
  const rows: Row[] =
    ctx === "lembaga"
      ? [
          { name: "Unit TK", division: "Unit Pendidikan", staff: 14, value: 96, min: 90, reported: true, updatedAt: ago(38) },
          { name: "Unit SD", division: "Unit Pendidikan", staff: 32, value: 93, min: 90, reported: true, updatedAt: ago(6) },
          { name: "Unit SMP", division: "Unit Pendidikan", staff: 27, value: 88, min: 90, reported: true, updatedAt: ago(52) },
          { name: "Unit SMA", division: "Unit Pendidikan", staff: 24, value: 94, min: 90, reported: false, updatedAt: ago(26 * 60) },
          { name: "Pesantren Tahfidz", division: "Unit Pendidikan", staff: 18, value: 97, min: 90, reported: true, updatedAt: ago(75) },
          { name: "Lembaga Amil Zakat", division: "Zakat & Sosial", staff: 9, value: 91, min: 90, reported: false, updatedAt: ago(28 * 60) },
          { name: "Bagian Keuangan", division: "Sekretariat & Umum", staff: 6, value: 100, min: 90, reported: true, updatedAt: ago(19) },
          { name: "Bagian Umum & Sarpras", division: "Sarana & Fasilitas", staff: 12, value: 92, min: 90, reported: true, updatedAt: ago(64) },
        ]
      : [
          { name: "Beras Premium 5 kg", sub: "SKU BRS-05 · karung", division: "Gudang & Logistik", staff: 0, value: 42, min: 20, reported: true, updatedAt: ago(48) },
          { name: "Minyak Goreng 2 L", sub: "SKU MYK-02 · pouch", division: "Outlet Utama", staff: 0, value: 18, min: 16, reported: true, updatedAt: ago(95) },
          { name: "Gula Pasir 1 kg", sub: "SKU GLA-01 · pak", division: "Gudang & Logistik", staff: 0, value: 64, min: 25, reported: true, updatedAt: ago(130) },
          { name: "Kopi Bubuk 250 g", sub: "SKU KPI-25 · pak", division: "Penjualan Online", staff: 0, value: 11, min: 12, reported: true, updatedAt: ago(22) },
          { name: "Teh Celup 25 s", sub: "SKU TEH-25 · kotak", division: "Outlet Utama", staff: 0, value: 38, min: 15, reported: true, updatedAt: ago(210) },
          { name: "Tepung Terigu 1 kg", sub: "SKU TPG-01 · pak", division: "B2B & Grosir", staff: 0, value: 19, min: 18, reported: true, updatedAt: ago(70) },
          { name: "Susu UHT 1 L", sub: "SKU SSU-01 · kotak", division: "Outlet Utama", staff: 0, value: 23, min: 20, reported: true, updatedAt: ago(41) },
          { name: "Mi Instan (dus)", sub: "SKU MIE-40 · dus", division: "B2B & Grosir", staff: 0, value: 55, min: 15, reported: true, updatedAt: ago(160) },
        ];
  return rows.map((r, i) => ({ ...r, sub: r.sub ?? `${r.staff} personel`, id: `${ctx}-u${i}` }));
}

function seedActivities(ctx: Ctx, now: number): Activity[] {
  const ago = (m: number) => now - m * MINUTE;
  const rows: Omit<Activity, "id">[] =
    ctx === "lembaga"
      ? [
          { at: ago(6), text: "Unit SD mengirim laporan harian", tone: "emerald", division: "Unit Pendidikan" },
          { at: ago(14), text: "Donasi program beasiswa Rp1.500.000 diterima", tone: "emerald", division: "Unit Pendidikan", category: "Donasi & Infak" },
          { at: ago(32), text: "Program Renovasi Ruang Kelas SD diajukan ke Pimpinan", tone: "amber", division: "Sarana & Fasilitas", category: "Pemeliharaan Gedung" },
          { at: ago(51), text: "Tagihan listrik & air Rp845.000 dicatat", tone: "neutral", division: "Sekretariat & Umum", category: "Operasional" },
          { at: ago(75), text: "Pesantren Tahfidz memperbarui data kehadiran", tone: "neutral", division: "Unit Pendidikan" },
          { at: ago(96), text: "Zakat maal donatur Rp2.250.000 diterima", tone: "emerald", division: "Zakat & Sosial", category: "Zakat" },
        ]
      : [
          { at: ago(4), text: "Pesanan marketplace Rp285.000 masuk", tone: "emerald", division: "Penjualan Online", category: "Pesanan Online" },
          { at: ago(22), text: "Stok Kopi Bubuk 250 g di bawah batas minimum", tone: "amber", division: "Penjualan Online" },
          { at: ago(37), text: "PO Koperasi Karyawan Sejahtera menunggu persetujuan tempo", tone: "amber", division: "B2B & Grosir", category: "Grosir / B2B" },
          { at: ago(58), text: "Restok Gula Pasir 1 kg diterima gudang", tone: "neutral", division: "Gudang & Logistik", category: "Bahan Baku" },
          { at: ago(84), text: "Pelunasan pesanan Kafe Senja Rp3.450.000", tone: "emerald", division: "B2B & Grosir", category: "Grosir / B2B" },
          { at: ago(102), text: "Penjualan kasir toko Rp640.000 masuk", tone: "emerald", division: "Outlet Utama", category: "Penjualan Toko" },
          { at: ago(15), text: "Tim B2B & Grosir menyelesaikan packing 18 dus pesanan mitra", tone: "neutral", division: "B2B & Grosir" },
          { at: ago(48), text: "Tim Gudang & Logistik memperbarui laporan stok harian", tone: "neutral", division: "Gudang & Logistik" },
          { at: ago(118), text: "Laporan harian Tim B2B & Grosir terkirim", tone: "emerald", division: "B2B & Grosir" },
        ];
  return rows.map((r, i) => ({ ...r, id: `${ctx}-a${i}` })).sort((a, b) => b.at - a.at);
}

function seedTeams(ctx: Ctx): TeamGroup[] {
  if (ctx === "lembaga") return [];
  const rows: Omit<TeamGroup, "id">[] = [
    { name: "Tim B2B & Grosir", division: "B2B & Grosir", staff: 8, present: 7 },
    { name: "Tim Penjualan Online", division: "Penjualan Online", staff: 6, present: 6 },
    { name: "Tim Outlet Utama", division: "Outlet Utama", staff: 10, present: 9 },
    { name: "Tim Gudang & Logistik", division: "Gudang & Logistik", staff: 7, present: 6 },
  ];
  return rows.map((r, i) => ({ ...r, id: `${ctx}-t${i}` }));
}

export function seedDataset(ctx: Ctx, now: number): Dataset {
  const rnd = mulberry32(ctx === "lembaga" ? 20261 : 20262);
  return {
    txns: seedTxns(ctx, now, rnd),
    programs: seedPrograms(ctx, now),
    units: seedUnits(ctx, now),
    activities: seedActivities(ctx, now),
    teams: seedTeams(ctx),
    checkIn: { inAt: null, outAt: null, reports: 0 },
  };
}

export function seedAll(now: number): Record<Ctx, Dataset> {
  return { lembaga: seedDataset("lembaga", now), usaha: seedDataset("usaha", now) };
}

/* ------------------------------------------------------------------ */
/* Status unit / stok                                                  */
/* ------------------------------------------------------------------ */

export function unitNeedsAttention(ctx: Ctx, u: UnitItem): boolean {
  return ctx === "lembaga" ? !u.reported || u.value < u.min : u.value <= Math.ceil(u.min * 1.2);
}

/** Rasio progress bar 0–1. */
export function unitProgress(ctx: Ctx, u: UnitItem): number {
  return ctx === "lembaga" ? u.value / 100 : Math.min(1, u.value / (u.min * 4));
}

/* ------------------------------------------------------------------ */
/* Jendela periode                                                      */
/* ------------------------------------------------------------------ */

export interface PeriodWindow {
  period: Period;
  start: number;
  end: number;
  prevStart: number;
  prevEnd: number;
  labels: string[];
  fullLabels: string[];
  bucketOf: (at: number) => number;
  bucketRange: (i: number) => [number, number];
  /** Indeks bucket terakhir yang sudah terjadi (sisanya masa depan). */
  lastIdx: number;
  /** Jumlah hari yang diwakili jendela (Hari Ini = 1). */
  days: number;
  hourly: boolean;
  caption: string;
  rangeLabel: string;
  compareCaption: string;
}

export const PERIOD_LABEL: Record<Period, string> = { hari: "Hari Ini", minggu: "Minggu Ini", bulan: "Bulan Ini" };

export const HOUR_FROM = 6;
export const HOUR_BUCKETS = 16; // 06.00–21.00

export function periodWindow(period: Period, now: number): PeriodWindow {
  const today = dayStart(now);
  if (period === "hari") {
    const pad = (h: number) => String(h).padStart(2, "0");
    const labels = Array.from({ length: HOUR_BUCKETS }, (_, i) => `${pad(i + HOUR_FROM)}.00`);
    return {
      period,
      start: today,
      end: today + DAY,
      prevStart: today - DAY,
      prevEnd: now - DAY,
      labels,
      fullLabels: labels.map((l, i) => `Hari ini, ${l}–${pad(i + HOUR_FROM + 1)}.00`),
      bucketOf: (at) => Math.min(HOUR_BUCKETS - 1, Math.max(0, hourOf(at) - HOUR_FROM)),
      bucketRange: (i) => [
        i === 0 ? today : today + (i + HOUR_FROM) * HOUR,
        i === HOUR_BUCKETS - 1 ? today + DAY : today + (i + HOUR_FROM + 1) * HOUR,
      ],
      lastIdx: Math.min(HOUR_BUCKETS - 1, Math.max(0, hourOf(now) - HOUR_FROM)),
      days: 1,
      hourly: true,
      caption: "Per jam, hari ini",
      rangeLabel: "Hari ini",
      compareCaption: "vs kemarin di jam yang sama",
    };
  }
  const days = period === "minggu" ? 7 : 30;
  const start = today - (days - 1) * DAY;
  const noon = (i: number) => start + i * DAY + 12 * HOUR;
  return {
    period,
    start,
    end: today + DAY,
    prevStart: start - days * DAY,
    prevEnd: start,
    labels: Array.from({ length: days }, (_, i) =>
      period === "minggu" ? `${weekdayFmt.format(noon(i))} ${new Date(noon(i) + WIB_OFFSET).getUTCDate()}` : formatShortDate(noon(i)),
    ),
    fullLabels: Array.from({ length: days }, (_, i) => `${weekdayFmt.format(noon(i))}, ${formatLongDate(noon(i))}`),
    bucketOf: (at) => Math.min(days - 1, Math.max(0, Math.floor((dayStart(at) - start) / DAY))),
    bucketRange: (i) => [start + i * DAY, start + (i + 1) * DAY],
    lastIdx: days - 1,
    days,
    hourly: false,
    caption: period === "minggu" ? "Per hari, 7 hari terakhir" : "Per hari, 30 hari terakhir",
    rangeLabel: period === "minggu" ? "7 hari terakhir" : "30 hari terakhir",
    compareCaption: period === "minggu" ? "vs 7 hari sebelumnya" : "vs 30 hari sebelumnya",
  };
}

/**
 * Perubahan relatif; null bila periode pembanding kosong atau terlalu kecil
 * (di bawah 10% nilai sekarang) sehingga persentasenya tidak bermakna.
 */
export function change(current: number, previous: number): number | null {
  if (!previous || Math.abs(previous) < Math.abs(current) * 0.1) return null;
  return (current - previous) / Math.abs(previous);
}
