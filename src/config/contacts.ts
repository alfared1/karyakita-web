/**
 * Nomor WhatsApp Bisnis resmi KaryaKita — satu-satunya sumber nomor di seluruh situs.
 * Ganti di sini saja bila nomor berubah.
 */
export const OFFICIAL_WA = {
  /** Untuk tautan wa.me / api.whatsapp.com. */
  number: "6285659506628",
  /** Untuk tel:, metadata, & JSON-LD. */
  e164: "+6285659506628",
  /** Format tampilan UI. */
  display: "+62 856-5950-6628",
  /** Format lokal berawalan 08. */
  local: "0856-5950-6628",
} as const;

export interface TeamRepresentative {
  id: string;
  name: string;
  role: string;
  unit: string;
  phone: string;
  expertise: string;
}

export interface ContactConfig {
  whatsappB2BNumber: string;
  academyRegistrationUrl: string;
  officialEmail: string;
  socials: {
    instagram: string;
    tiktok: string;
    linkedin: string;
  };
  representatives: TeamRepresentative[];
}

// Konfigurasi terpusat jalur kontak & pendaftaran KaryaKita
export const contacts: ContactConfig = {
  whatsappB2BNumber: OFFICIAL_WA.number, // WhatsApp Bisnis Resmi KaryaKita
  academyRegistrationUrl: "https://karyakita-ai.vercel.app/daftar/ai-academy",
  officialEmail: "", // Dikosongkan sesuai instruksi
  socials: {
    instagram: "https://instagram.com/karyakita.id",
    tiktok: "https://tiktok.com/@karyakita.id",
    linkedin: "https://linkedin.com/company/karyakita",
  },
  representatives: [
    {
      id: "alfatih",
      name: "Syauqi Muhammad Al Fatih",
      role: "Founder, CEO / CTO & Kepala AI R&D",
      unit: "KaryaKita WebTech & AI Academy",
      phone: OFFICIAL_WA.number,
      expertise: "Konsultasi Web Next.js, Custom Web App, & Workshop AI",
    },
    {
      id: "hilwa",
      name: "Hilwa Mufida",
      role: "COO & Head of Project Management",
      unit: "Operasional Studio & SLA Pengerjaan",
      phone: OFFICIAL_WA.number,
      expertise: "Timeline Proyek, Manajemen Tugas, & Standar Kualitas (Itqan)",
    },
    {
      id: "ilham",
      name: "Ilham Akbar",
      role: "CBDO & Chief Data Officer",
      unit: "KaryaKita Assist & Data",
      phone: OFFICIAL_WA.number,
      expertise: "Kemitraan B2B, Olah Data Statistik SPSS, SOP & Pitch Deck",
    },
    {
      id: "ahmad",
      name: "Ahmad Maulana (Joe)",
      role: "Creative Director",
      unit: "KaryaKita Design",
      phone: OFFICIAL_WA.number,
      expertise: "Brand Identity, Desain Logo, Guideline & Prototype UI/UX",
    },
    {
      id: "syarah",
      name: "Syarah Fauziah",
      role: "Chief Marketing Officer (CMO)",
      unit: "KaryaKita Media & Affiliate",
      phone: OFFICIAL_WA.number,
      expertise: "Strategi Konten Video TikTok/Reels & Affiliate Co-Selling",
    },
    {
      id: "novita",
      name: "Novita Rani",
      role: "Chief Financial Officer (CFO)",
      unit: "Keuangan Syariah & Payment Gate",
      phone: OFFICIAL_WA.number,
      expertise: "Verifikasi Mutasi BSI, Akad Syariah DP 50%, & Faktur Resmi",
    },
  ],
};

export function buildWhatsAppUrl(unitName?: string, customGreeting?: string): string {
  const cleanNumber = (contacts.whatsappB2BNumber || OFFICIAL_WA.number).replace(/\D/g, "");
  if (customGreeting) {
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(customGreeting)}`;
  }
  const greeting = unitName
    ? `Halo tim KaryaKita, saya tertarik konsultasi layanan ${unitName}. Bisakah kita jadwalkan sesi diskusi?`
    : `Halo tim KaryaKita, saya ingin berkonsultasi mengenai kebutuhan digital dan pemesanan proyek bersama KaryaKita.`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(greeting)}`;
}

export function buildRepWhatsAppUrl(rep: TeamRepresentative): string {
  const cleanNumber = (rep.phone || contacts.whatsappB2BNumber || OFFICIAL_WA.number).replace(/\D/g, "");
  const greeting = `Halo Kak ${rep.name} (${rep.role} KaryaKita), saya ingin berkonsultasi mengenai ${rep.unit}.`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(greeting)}`;
}

export function getAcademyRegistrationUrl(): string {
  return contacts.academyRegistrationUrl || "https://karyakita-ai.vercel.app/daftar/ai-academy";
}
