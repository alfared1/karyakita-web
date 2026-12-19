export interface WorkflowStep {
  stepNumber: string;
  shortTitle: string;
  title: string;
  durationBadge: string;
  summary: string;
  deliverables: string[];
  guaranteeNote: string;
}

export const workflowSteps: WorkflowStep[] = [
  {
    stepNumber: "01",
    shortTitle: "Diskusi & Pemetaan",
    title: "01 · Diskusi & Pemetaan Kebutuhan",
    durationBadge: "Gratis · 15–30 Menit",
    summary:
      "Ceritakan kebutuhan bisnis, kendala operasional, atau target peluncuran Anda secara santai via WhatsApp maupun Google Meet. Kami membantu merumuskan solusi yang paling efisien tanpa biaya konsultasi awal.",
    deliverables: [
      "Analisis singkat kebutuhan bisnis dan target pengguna",
      "Rekomendasi unit layanan & estimasi anggaran transparan",
      "Konsultasi langsung dengan tim inti KaryaKita",
    ],
    guaranteeNote: "100% konsultasi awal gratis tanpa ikatan apa pun.",
  },
  {
    stepNumber: "02",
    shortTitle: "Proposal & Akad",
    title: "02 · Proposal, Demo Awal & Akad Transparan",
    durationBadge: "1–2 Hari Kerja · DP 50%",
    summary:
      "Kami menyusun rincian ruang lingkup kerja (Scope of Work), target waktu selesai, jumlah revisi, serta demo konsep awal secara tertulis. Pengerjaan dimulai setelah kedua pihak sepakat dan DP 50% terverifikasi.",
    deliverables: [
      "Dokumen Scope of Work, SLA, & daftar deliverable jelas",
      "Akad Ijarah syariah bebas denda bunga (Zero Gharar)",
      "Pembayaran aman ke rekening BSI resmi atau panduan admin WA",
    ],
    guaranteeNote: "Semua biaya disepakati di awal tanpa biaya tersembunyi.",
  },
  {
    stepNumber: "03",
    shortTitle: "Desain & Cek Berkala",
    title: "03 · Desain, Pengembangan & Cek Berkala",
    durationBadge: "5 Hari – 3 Minggu · Staging Preview",
    summary:
      "Tim KaryaKita memproduksi desain, menulis kode sistem, atau mengolah data menggunakan 100% perangkat lunak resmi dan berlisensi. Anda dapat memantau kemajuan proyek melalui tautan preview berkala.",
    deliverables: [
      "Pembaruan progres terstruktur sesuai milestone mingguan",
      "Staging preview langsung untuk uji tampilan di ponsel & desktop",
      "Revisi terarah sesuai kesepakatan paket",
    ],
    guaranteeNote: "Seluruh aset dibangun dengan perangkat lunak berlisensi legal.",
  },
  {
    stepNumber: "04",
    shortTitle: "Serah Terima & Dukungan",
    title: "04 · Uji Coba, Serah Terima & Dukungan",
    durationBadge: "Pelunasan 50% · 100% Kepemilikan Klien",
    summary:
      "Setelah uji coba akhir berjalan baik dan Anda puas dengan hasilnya, pelunasan 50% diselesaikan dan seluruh file master, akses hosting, serta source code kami serahkan penuh atas nama bisnis Anda.",
    deliverables: [
      "100% kepemilikan aset desain, domain, & source code milik klien",
      "Panduan penggunaan singkat / sesi handover CMS",
      "Garansi perbaikan bug teknis pasca-rilis selama 14–30 hari",
    ],
    guaranteeNote: "Garansi pasca-rilis 14–30 hari + dukungan tim via WhatsApp.",
  },
];
