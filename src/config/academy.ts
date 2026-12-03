/**
 * Konfigurasi Default Tautan Kelas & Grup AI Academy KaryaKita
 * Dapat dioverride lewat Environment Variables atau diubah real-time lewat Dashboard KaryaKita Hub (Keuangan -> Meja CFO)
 */

export interface AcademySettings {
  waGroupLink: string;
  zoomLink: string;
  promptPackUrl: string;
  scheduleLabel: string;
}

export const DEFAULT_ACADEMY_SETTINGS: AcademySettings = {
  waGroupLink:
    process.env.NEXT_PUBLIC_ACADEMY_WA_GROUP_URL?.trim() ||
    "https://chat.whatsapp.com/BY0bTaIxQE22VwmM9jxgoQ?s=cl&p=a&iam=2",
  zoomLink:
    process.env.NEXT_PUBLIC_ACADEMY_ZOOM_URL?.trim() ||
    "https://meet.google.com/karyakita-ai-academy-batch1",
  promptPackUrl:
    process.env.NEXT_PUBLIC_ACADEMY_PROMPT_PACK_URL?.trim() ||
    "https://karyakita-ai.vercel.app/resources/karyakita-prompt-pack-v1.pdf",
  scheduleLabel: "Sabtu, 6 Desember 2026 · 09.30 – 12.00 WIB",
};
