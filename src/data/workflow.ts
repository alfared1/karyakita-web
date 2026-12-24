import { OFFICIAL_WA } from "../config/contacts";

// Alur pemesanan & pengerjaan end-to-end untuk /cara-kerja.

export interface WorkflowAction {
  label: string;
  href: string;
}

export interface WorkflowStep {
  stepNumber: string;
  shortTitle: string;
  title: string;
  badge: string;
  summary: string;
  points: string[];
  actions?: WorkflowAction[];
}

export const workflowSteps: WorkflowStep[] = [
  {
    stepNumber: "01",
    shortTitle: "Pilih Layanan",
    title: "Pilih Layanan atau Simulasikan Konsep",
    badge: "Bundling hemat 10%–25%",
    summary:
      "Pilih paket satuan atau rakit bundling hemat 10%–25% di halaman Harga. Belum yakin? Simulasikan dulu gambaran website Anda di Studio Konsep Web.",
    points: ["17 paket satuan dengan harga terbuka", "Estimasi paket otomatis dari prototipe Anda"],
    actions: [
      { label: "Lihat Harga", href: "/harga" },
      { label: "Rancang Web", href: "/konsep-web" },
    ],
  },
  {
    stepNumber: "02",
    shortTitle: "Diskusi & Kesepakatan",
    title: "Diskusi Singkat & Kesepakatan Tertulis",
    badge: "Konsultasi awal gratis",
    summary:
      "Kirim kebutuhan Anda lewat halaman Kontak atau WhatsApp " + OFFICIAL_WA.display + ". Tim kami menyusun rincian hasil kerja, jadwal selesai, dan total biaya secara tertulis sebelum proyek dimulai.",
    points: ["Rincian hasil kerja & kuota revisi", "Jadwal selesai & total biaya tertulis"],
    actions: [{ label: "Hubungi Kami", href: "/kontak" }],
  },
  {
    stepNumber: "03",
    shortTitle: "DP 50%",
    title: "Pembayaran Uang Muka (DP 50%) & Konfirmasi",
    badge: "Transfer ke BSI resmi",
    summary:
      "Proyek jasa dimulai setelah uang muka 50% dibayar lewat transfer BSI resmi atau QRIS KaryaKita (0% biaya admin) dan bukti transfer dikonfirmasi via WhatsApp. Khusus Kelas Publik AI Academy dibayar penuh di muka lewat kanal yang sama.",
    points: ["Akad Ijarah tanpa bunga atau denda", "Bukti transfer dicek oleh tim keuangan"],
  },
  {
    stepNumber: "04",
    shortTitle: "Pengerjaan",
    title: "Pengerjaan & Pratinjau Progres Berkala",
    badge: "Pratinjau berkala",
    summary:
      "Anda dapat memantau tampilan sementara secara langsung dan mengajukan revisi sesuai kuota paket, agar hasil akhir benar-benar sesuai harapan.",
    points: ["Tautan pratinjau di ponsel & desktop", "Revisi terarah sesuai kuota paket"],
  },
  {
    stepNumber: "05",
    shortTitle: "Pelunasan & Serah Terima",
    title: "Pengecekan Akhir, Pelunasan 50% & Serah Terima",
    badge: "100% milik Anda",
    summary:
      "Setelah seluruh hasil kerja dicek bersama dan disetujui, pelunasan 50% dilakukan, lalu seluruh file asli, akses admin, dan kode program diserahkan penuh kepada Anda.",
    points: ["File asli, akses admin & kode program", "Panduan penggunaan singkat"],
  },
  {
    stepNumber: "06",
    shortTitle: "Garansi 1 Tahun",
    title: "Garansi Teknis 1 Tahun & Komitmen Zakat 2,5%",
    badge: "12 bulan · respons maks. 1×24 jam kerja",
    summary:
      "Website, sistem aplikasi, dan olahan data Anda kami kawal perbaikan kendala teknisnya selama 12 bulan penuh, dan setiap transaksi menyertakan alokasi Zakat Usaha 2,5%.",
    points: ["Berlaku untuk WebTech serta Assist & Data", "Desain dan Konten Video memakai kuota revisi"],
  },
];
