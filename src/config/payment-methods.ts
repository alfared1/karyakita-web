import { DEFAULT_BANK_SYARIAH } from "@/types/payment-gate";

export type PaymentCategoryId = "bsi_direct" | "qris" | "ewallet" | "va_bank";

export type PaymentMethodCode =
  | "BSI_DIRECT"
  | "QRIS"
  | "GOPAY"
  | "DANA"
  | "OVO"
  | "SHOPEEPAY"
  | "LINKAJA"
  | "VA_BRI"
  | "VA_MANDIRI"
  | "VA_BNI"
  | "VA_BTN"
  | "VA_BCA"
  | "VA_BSI"
  | "VA_PERMATA";

export type GatewayProviderCode = "midtrans" | "xendit" | "doku" | "faspay";

export interface GatewayProviderProfile {
  id: GatewayProviderCode;
  name: string;
  ecosystem: string;
  strength: string;
  mdrRates: {
    qris: string;
    ewallet: string;
    virtualAccount: string;
  };
  settlementSla: string;
  kybEstimate: string;
  supportsCustomApi: boolean;
  supportsPaymentLink: boolean;
}

export interface PaymentMethodDefinition {
  code: PaymentMethodCode;
  name: string;
  shortName: string;
  category: PaymentCategoryId;
  providerBadge: string;
  feeType: "ZERO" | "PERCENT" | "FLAT";
  feePercent?: number;
  feeFlatIdr?: number;
  feeLabel: string;
  bankCodeBifast?: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  stepsDirectFallback: string[];
  stepsGatewayAuto: string[];
}

export const PAYMENT_PROVIDERS: GatewayProviderProfile[] = [
  {
    id: "midtrans",
    name: "Midtrans",
    ecosystem: "Bagian dari ekosistem GoTo Financial",
    strength:
      "Dokumentasi API/Snap sangat rapi, dukungan QRIS, GoPay, ShopeePay, dan Virtual Account bank besar Indonesia paling stabil.",
    mdrRates: {
      qris: "0,7%",
      ewallet: "1,5% – 2%",
      virtualAccount: "Rp4.000 / transaksi",
    },
    settlementSla: "H+1 sampai H+2 hari kerja ke BSI 7350300672",
    kybEstimate: "3 – 7 hari kerja (KTP & NPWP UMKM / NIB PT-CV)",
    supportsCustomApi: true,
    supportsPaymentLink: true,
  },
  {
    id: "xendit",
    name: "Xendit",
    ecosystem: "Infrastruktur API & Disbursement Asia Tenggara",
    strength:
      "Unggul untuk integrasi REST API fleksibel, Payment Link otomatis, QRIS, DANA, OVO, LinkAja, hingga transfer massal (disbursement) bagi hasil Syirkah.",
    mdrRates: {
      qris: "0,7%",
      ewallet: "1,5% – 2%",
      virtualAccount: "Rp4.000 – Rp4.500 / transaksi",
    },
    settlementSla: "H+1 sampai H+3 hari kerja ke BSI 7350300672",
    kybEstimate: "3 – 5 hari kerja (KYB Online & Verifikasi Legal)",
    supportsCustomApi: true,
    supportsPaymentLink: true,
  },
  {
    id: "doku",
    name: "DOKU",
    ecosystem: "Pelopor Payment Gateway Lokal Indonesia",
    strength:
      "Penyedia mapan berlisensi Bank Indonesia dengan dukungan bank swasta, Himbara, hingga gerai ritel untuk bisnis skala menengah-besar.",
    mdrRates: {
      qris: "0,7%",
      ewallet: "1,5% – 2%",
      virtualAccount: "Rp4.000 – Rp4.500 / transaksi",
    },
    settlementSla: "H+1 sampai H+3 hari kerja ke BSI 7350300672",
    kybEstimate: "5 – 7 hari kerja",
    supportsCustomApi: true,
    supportsPaymentLink: true,
  },
  {
    id: "faspay",
    name: "Faspay",
    ecosystem: "Gerbang Pembayaran Korporat & Enterprise",
    strength:
      "Keandalan tinggi untuk transaksi Virtual Account perbankan negara & swasta bernilai kontrak besar (B2B).",
    mdrRates: {
      qris: "0,7%",
      ewallet: "1,5% – 2%",
      virtualAccount: "Rp4.000 – Rp4.500 / transaksi",
    },
    settlementSla: "H+2 sampai H+3 hari kerja ke BSI 7350300672",
    kybEstimate: "5 – 7 hari kerja",
    supportsCustomApi: true,
    supportsPaymentLink: true,
  },
];

export const PAYMENT_METHODS: PaymentMethodDefinition[] = [
  {
    code: "BSI_DIRECT",
    name: "Transfer Langsung Bank Syariah Indonesia (BSI)",
    shortName: "BSI Direct (0% Admin)",
    category: "bsi_direct",
    providerBadge: "Langsung · Bebas Biaya Gateway",
    feeType: "ZERO",
    feeLabel: "Gratis (0% MDR)",
    bankCodeBifast: "451",
    accentBg: "bg-[#EEF5F2]",
    accentText: "text-[#0F4C3A]",
    accentBorder: "border-[#0F4C3A]",
    stepsDirectFallback: [
      `Buka aplikasi BYOND by BSI / BSI Mobile atau Mobile Banking bank Anda.`,
      `Pilih Transfer ke Bank Syariah Indonesia (BSI · Kode Bank 451) No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Masukkan nominal tepat sesuai tagihan & cantumkan Kode Order pada berita transfer.`,
      `Unggah bukti transfer di bawah untuk diverifikasi tim keuangan KaryaKita Hub.`,
    ],
    stepsGatewayAuto: [
      `Transfer langsung ke rekening utama ${DEFAULT_BANK_SYARIAH.bankName} ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
    ],
  },
  {
    code: "QRIS",
    name: "QRIS Nasional (Scan Semua E-Wallet & Mobile Banking)",
    shortName: "QRIS",
    category: "qris",
    providerBadge: "MDR ~0,7% · GoPay, DANA, OVO, ShopeePay, m-Banking",
    feeType: "PERCENT",
    feePercent: 0.7,
    feeLabel: "MDR ~0,7%",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-800",
    accentBorder: "border-indigo-300",
    stepsDirectFallback: [
      `Pilih menu Transfer ke Bank dari aplikasi E-Wallet/m-Banking Anda (GoPay, DANA, OVO, ShopeePay, LinkAja, atau Bank).`,
      `Tujuan: Bank Syariah Indonesia (BSI · Kode 451) No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Setelah transfer berhasil, unggah tangkapan layar bukti transaksi untuk konfirmasi otomatis/CFO.`,
    ],
    stepsGatewayAuto: [
      `Klik tombol Buat Kode QRIS / Bayar Sekarang untuk memunculkan kode QRIS dinamis resmi.`,
      `Buka aplikasi GoPay, DANA, OVO, ShopeePay, LinkAja, atau Mobile Banking berlogo QRIS dan pindai QR.`,
      `Status pembayaran akan terverifikasi otomatis oleh webhook tanpa perlu unggah bukti manual.`,
    ],
  },
  {
    code: "GOPAY",
    name: "GoPay",
    shortName: "GoPay",
    category: "ewallet",
    providerBadge: "E-Wallet · Ekosistem GoTo (MDR ~1,5%–2%)",
    feeType: "PERCENT",
    feePercent: 2.0,
    feeLabel: "MDR ~1,5% – 2%",
    accentBg: "bg-sky-50",
    accentText: "text-sky-800",
    accentBorder: "border-sky-300",
    stepsDirectFallback: [
      `Buka aplikasi GoPay / Gojek → pilih menu Transfer → Transfer ke Bank.`,
      `Pilih Bank Syariah Indonesia (BSI) → masukkan No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Transfer nominal tepat lalu unggah bukti transaksi di form unggah di bawah.`,
    ],
    stepsGatewayAuto: [
      `Klik Bayar dengan GoPay untuk diarahkan otomatis ke aplikasi Gojek / GoPay atau scan QR GoPay.`,
      `Konfirmasi PIN GoPay Anda; status pesanan otomatis berubah terverifikasi saat settlement.`,
    ],
  },
  {
    code: "DANA",
    name: "DANA",
    shortName: "DANA",
    category: "ewallet",
    providerBadge: "E-Wallet · Bebas Biaya Transfer Bank (MDR ~1,5%–2%)",
    feeType: "PERCENT",
    feePercent: 1.5,
    feeLabel: "MDR ~1,5% – 2%",
    accentBg: "bg-blue-50",
    accentText: "text-blue-800",
    accentBorder: "border-blue-300",
    stepsDirectFallback: [
      `Buka aplikasi DANA → pilih Kirim → Kirim ke Bank.`,
      `Pilih Bank Syariah Indonesia (BSI) → masukkan No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Simpan resi berhasil dan unggah melalui form bukti pembayaran.`,
    ],
    stepsGatewayAuto: [
      `Klik Bayar dengan DANA untuk membuka halaman konfirmasi resmi DANA Checkout.`,
      `Otorisasi pembayaran dengan PIN DANA Anda.`,
    ],
  },
  {
    code: "OVO",
    name: "OVO",
    shortName: "OVO",
    category: "ewallet",
    providerBadge: "E-Wallet · Push Notification / Transfer (MDR ~1,5%–2%)",
    feeType: "PERCENT",
    feePercent: 2.0,
    feeLabel: "MDR ~1,5% – 2%",
    accentBg: "bg-purple-50",
    accentText: "text-purple-800",
    accentBorder: "border-purple-300",
    stepsDirectFallback: [
      `Buka aplikasi OVO → pilih Transfer → Ke Rekening Bank.`,
      `Pilih Bank Syariah Indonesia (BSI · Kode 451) No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah bukti berhasil pada form verifikasi di bawah.`,
    ],
    stepsGatewayAuto: [
      `Pembayaran otomatis mengirimkan push notification ke aplikasi OVO pada nomor WhatsApp Anda.`,
      `Buka notifikasi OVO dalam 55 detik untuk menyelesaikan pembayaran.`,
    ],
  },
  {
    code: "SHOPEEPAY",
    name: "ShopeePay",
    shortName: "ShopeePay",
    category: "ewallet",
    providerBadge: "E-Wallet · QRIS & Deeplink (MDR ~1,5%–2%)",
    feeType: "PERCENT",
    feePercent: 2.0,
    feeLabel: "MDR ~1,5% – 2%",
    accentBg: "bg-orange-50",
    accentText: "text-orange-800",
    accentBorder: "border-orange-300",
    stepsDirectFallback: [
      `Buka Shopee / ShopeePay → pilih Transfer ke Bank → Tambah Rekening Bank Baru.`,
      `Pilih Bank Syariah Indonesia (BSI) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Selesaikan transfer dan unggah screenshot bukti di bawah.`,
    ],
    stepsGatewayAuto: [
      `Klik Lanjutkan ke ShopeePay untuk membayar otomatis via aplikasi Shopee.`,
    ],
  },
  {
    code: "LINKAJA",
    name: "LinkAja",
    shortName: "LinkAja",
    category: "ewallet",
    providerBadge: "E-Wallet Syariah & BUMN (MDR ~1,5%–2%)",
    feeType: "PERCENT",
    feePercent: 1.5,
    feeLabel: "MDR ~1,5% – 2%",
    accentBg: "bg-red-50",
    accentText: "text-red-800",
    accentBorder: "border-red-300",
    stepsDirectFallback: [
      `Buka aplikasi LinkAja (Syariah/Reguler) → pilih Kirim Uang → Rekening Bank.`,
      `Pilih Bank Syariah Indonesia (BSI · Kode 451) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah bukti transfer LinkAja pada kolom unggah di bawah.`,
    ],
    stepsGatewayAuto: [
      `Klik Bayar via LinkAja dan selesaikan otorisasi PIN di halaman Web Checkout LinkAja.`,
    ],
  },
  {
    code: "VA_BRI",
    name: "Bank BRI (BRIVA / BI-FAST)",
    shortName: "BRI / BRIVA",
    category: "va_bank",
    providerBadge: "Bank Negara (Himbara) · Biaya VA Rp4.000",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000 (BI-FAST Rp2.500)",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-blue-50",
    accentText: "text-blue-900",
    accentBorder: "border-blue-300",
    stepsDirectFallback: [
      `Buka BRImo / ATM BRI → Transfer Antar Bank (gunakan metode BI-FAST agar lebih hemat Rp2.500).`,
      `Pilih Bank Tujuan: Bank Syariah Indonesia (BSI · 451) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah resi BRImo / struk ATM pada formulir di bawah.`,
    ],
    stepsGatewayAuto: [
      `Buka BRImo → Pembayaran → BRIVA, masukkan Nomor Virtual Account yang terbit di bawah.`,
      `Periksa detail tagihan KaryaKita lalu konfirmasi dengan PIN BRImo Anda.`,
    ],
  },
  {
    code: "VA_MANDIRI",
    name: "Bank Mandiri (Livin' / Virtual Account)",
    shortName: "Mandiri",
    category: "va_bank",
    providerBadge: "Bank Negara (Himbara) · Biaya VA Rp4.000",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-amber-50",
    accentText: "text-amber-900",
    accentBorder: "border-amber-300",
    stepsDirectFallback: [
      `Buka Livin' by Mandiri → Transfer Rupiah → Transfer ke Penerima Baru (Metode BI-FAST).`,
      `Pilih Bank Syariah Indonesia (BSI) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Simpan bukti transfer dan unggah pada formulir verifikasi.`,
    ],
    stepsGatewayAuto: [
      `Buka Livin' by Mandiri → Bayar → Multipayment → masukkan Biller & Kode Virtual Account resmi.`,
    ],
  },
  {
    code: "VA_BNI",
    name: "Bank BNI (wondr / BNI Virtual Account)",
    shortName: "BNI",
    category: "va_bank",
    providerBadge: "Bank Negara (Himbara) · Biaya VA Rp4.000",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-teal-50",
    accentText: "text-teal-900",
    accentBorder: "border-teal-300",
    stepsDirectFallback: [
      `Buka wondr by BNI / BNI Mobile → Transfer → Antar Bank (BI-FAST).`,
      `Pilih Bank Syariah Indonesia (BSI · 451) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah bukti transaksi berhasil pada form di bawah.`,
    ],
    stepsGatewayAuto: [
      `Buka wondr by BNI / BNI Mobile → Transfer → Virtual Account Billing lalu masukkan nomor VA.`,
    ],
  },
  {
    code: "VA_BTN",
    name: "Bank BTN (BTN Mobile / Virtual Account)",
    shortName: "BTN",
    category: "va_bank",
    providerBadge: "Bank Negara (Himbara) · Biaya VA Rp4.000",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-cyan-50",
    accentText: "text-cyan-900",
    accentBorder: "border-cyan-300",
    stepsDirectFallback: [
      `Buka BTN Mobile / Bale by BTN → Transfer Antar Bank (BI-FAST).`,
      `Tujuan: Bank Syariah Indonesia (BSI · 451) No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah bukti transfer di kolom upload di bawah.`,
    ],
    stepsGatewayAuto: [
      `Pilih menu Virtual Account pada BTN Mobile dan masukkan nomor VA yang muncul.`,
    ],
  },
  {
    code: "VA_BCA",
    name: "Bank BCA (myBCA / BCA Mobile / VA)",
    shortName: "BCA",
    category: "va_bank",
    providerBadge: "Bank Swasta · Biaya VA Rp4.000 – Rp4.500",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000 – Rp4.500",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-900",
    accentBorder: "border-indigo-300",
    stepsDirectFallback: [
      `Buka myBCA / BCA Mobile → m-Transfer → Transfer Antar Bank (pilih layanan BI-FAST).`,
      `Pilih Bank Syariah Indonesia (BSI) → No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Simpan bukti transfer m-Banking lalu unggah di form bawah.`,
    ],
    stepsGatewayAuto: [
      `Buka BCA Mobile / myBCA → m-Transfer → BCA Virtual Account → masukkan nomor BCA VA yang terbit.`,
    ],
  },
  {
    code: "VA_BSI",
    name: "BSI Virtual Account (Otomatis)",
    shortName: "BSI VA",
    category: "va_bank",
    providerBadge: "Bank Syariah · Virtual Account Otomatis",
    feeType: "FLAT",
    feeFlatIdr: 4000,
    feeLabel: "VA ~Rp4.000",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-900",
    accentBorder: "border-emerald-300",
    stepsDirectFallback: [
      `Transfer langsung antar sesama BSI tanpa biaya admin ke No. Rekening ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
    ],
    stepsGatewayAuto: [
      `Buka BYOND by BSI / BSI Mobile → Bayar → Virtual Account lalu masukkan nomor BSI VA otomatis.`,
    ],
  },
  {
    code: "VA_PERMATA",
    name: "Bank Swasta Lainnya (Permata, CIMB Niaga, Danamon, SeaBank, Jago)",
    shortName: "Bank Swasta Lainnya",
    category: "va_bank",
    providerBadge: "Jaringan Prima / Alto / BI-FAST · Semua Bank Swasta",
    feeType: "FLAT",
    feeFlatIdr: 4500,
    feeLabel: "VA ~Rp4.500 / BI-FAST",
    bankCodeBifast: "451 (BSI)",
    accentBg: "bg-slate-50",
    accentText: "text-slate-800",
    accentBorder: "border-slate-300",
    stepsDirectFallback: [
      `Dari aplikasi CIMB OCTO, PermataMobile X, D-Bank, SeaBank, Bank Jago, atau Bank Swasta/Daerah manapun:`,
      `Pilih Transfer Antar Bank (BI-FAST / Online) ke Bank Syariah Indonesia (BSI · Kode Bank 451).`,
      `Nomor Rekening: ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
      `Unggah bukti transfer di bawah untuk proses verifikasi cepat.`,
    ],
    stepsGatewayAuto: [
      `Gunakan nomor Permata Virtual Account / jaringan ATM Bersama yang terbit untuk pembayaran terverifikasi otomatis.`,
    ],
  },
];

export const INTEGRATION_CHANNELS = [
  {
    id: "payment_link",
    platform: "Tanpa Website / Jualan via WhatsApp & IG",
    method: "Payment Link Otomatis",
    complexity: "Sangat Mudah (Tanpa Coding)",
    description:
      "Asisten AI & Admin dapat mengirimkan tautan portal pembayaran unik (/pay/[token]) atau Payment Link Midtrans/Xendit langsung ke WhatsApp klien.",
  },
  {
    id: "plugin_cms",
    platform: "Website Toko Online (WooCommerce, Shopify, Magento)",
    method: "Instal Plugin Resmi + API Key",
    complexity: "Mudah (Hitungan Jam)",
    description:
      "Siap jika klien KaryaKita WebTech meminta integrasi toko online berbasis CMS dengan pengaturan Client Key & Server Key.",
  },
  {
    id: "custom_api_sdk",
    platform: "Web Custom Next.js / Aplikasi Mobile (Sistem KaryaKita Saat Ini)",
    method: "API & Webhook Integration + Snap/Invoice SDK",
    complexity: "Menengah – Tinggi (Sudah Dibangun Terintegrasi)",
    description:
      "KaryaKita menggunakan integrasi API & Webhook resmi langsung ke database PostgreSQL Neon dan KaryaKita Hub OS untuk verifikasi real-time.",
  },
];

export const GATEWAY_ACTIVATION_STAGES = [
  {
    step: 1,
    title: "Pendaftaran & Verifikasi Dokumen (KYB/KYC)",
    duration: "Estimasi 3 – 7 Hari Kerja",
    description:
      "Unggah KTP & NPWP Pribadi (UMKM) atau Akta Pendirian, NIB & NPWP Badan (PT/CV) di dashboard Midtrans/Xendit/DOKU/Faspay.",
  },
  {
    step: 2,
    title: "Pengujian di Mode Sandbox (Simulasi)",
    duration: "Aktif Sekarang (Siap Diuji)",
    description:
      "Simulasi transaksi QRIS, GoPay, DANA, OVO, ShopeePay, LinkAja, dan Virtual Account beserta callback webhook ke KaryaKita Hub sebelum Go-Live.",
  },
  {
    step: 3,
    title: "Go-Live (Mode Produksi)",
    duration: "Ganti API Key ke Production",
    description:
      "Setelah KYB disetujui, pasang MIDTRANS_SERVER_KEY / XENDIT_SECRET_KEY mode Production pada Environment Variables Vercel.",
  },
  {
    step: 4,
    title: "Penarikan Dana (Settlement)",
    duration: "H+1 sampai H+3 Hari Kerja",
    description:
      `Dana pembayaran klien masuk saldo dashboard gateway lalu dicairkan otomatis/manual ke rekening resmi BSI ${DEFAULT_BANK_SYARIAH.accountNo} a.n. ${DEFAULT_BANK_SYARIAH.accountHolder}.`,
  },
];

export function estimateGatewayFee(
  amountIdr: number,
  methodCode: PaymentMethodCode
): { feeIdr: number; totalPayIdr: number; label: string } {
  const def = PAYMENT_METHODS.find((m) => m.code === methodCode);
  if (!def || def.feeType === "ZERO") {
    return { feeIdr: 0, totalPayIdr: amountIdr, label: "Gratis (0% MDR)" };
  }
  if (def.feeType === "PERCENT" && def.feePercent) {
    const feeIdr = Math.round((amountIdr * def.feePercent) / 100);
    return {
      feeIdr,
      totalPayIdr: amountIdr + feeIdr,
      label: `${def.feePercent}% (${def.feeLabel})`,
    };
  }
  const flat = def.feeFlatIdr || 4000;
  return {
    feeIdr: flat,
    totalPayIdr: amountIdr + flat,
    label: `Biaya VA Rp${flat.toLocaleString("id-ID")}`,
  };
}

export function getPaymentMethodByCode(
  code?: string | null
): PaymentMethodDefinition {
  return (
    PAYMENT_METHODS.find((m) => m.code === code) ||
    PAYMENT_METHODS[0]
  );
}
