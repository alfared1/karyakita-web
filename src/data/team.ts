export interface TeamFounder {
  id: string;
  name: string;
  nickname: string;
  role: string;
  focusArea: string;
  avatarPath: string;
  shortBio: string;
  skills: string[];
}

export const teamFounders: TeamFounder[] = [
  {
    id: "alfatih",
    name: "Syauqi Muhammad Al Fatih",
    nickname: "Alfatih",
    role: "Founder, CEO & CTO · Kepala AI Academy",
    focusArea: "WebTech Engineering & R&D AI",
    avatarPath: "/images/team/alfatih.webp",
    shortBio:
      "Arsitek teknologi dan pemimpin visi KaryaKita yang memadukan pengembangan web, UI/UX, dan prompt engineering AI.",
    skills: ["Next.js & AI", "UI/UX Architecture", "Tech Leadership"],
  },
  {
    id: "hilwa",
    name: "Hilwa Mufida",
    nickname: "Hilwa",
    role: "COO & Head of Project Management",
    focusArea: "Operasional Studio & SLA Proyek",
    avatarPath: "/images/team/hilwa.webp",
    shortBio:
      "Mengawal ritme operasional dan manajemen proyek agar setiap layanan selesai tepat waktu dengan standar Itqan.",
    skills: ["Project Management", "Operations", "Event Control"],
  },
  {
    id: "ilham",
    name: "Ilham Akbar",
    nickname: "Ilham",
    role: "CBDO & Chief Data Officer",
    focusArea: "Assist & Data · Kemitraan B2B",
    avatarPath: "/images/team/ilham.webp",
    shortBio:
      "Memimpin penjajakan kemitraan B2B, digitalisasi alur bisnis UMKM, analisis data statistik, dan penyusunan SOP.",
    skills: ["Business Dev", "Data Analytics", "UMKM Digital"],
  },
  {
    id: "novita",
    name: "Novita Rani",
    nickname: "Novita",
    role: "Chief Financial Officer (CFO)",
    focusArea: "Keuangan Syariah & Verifikasi Akad",
    avatarPath: "/images/team/novita.webp",
    shortBio:
      "Menjaga akuntabilitas arus kas studio, transparansi faktur, verifikasi DP 50%, serta distribusi Zakat Usaha 2,5%.",
    skills: ["Syariah Finance", "Audit & Invoice", "Data Ops"],
  },
  {
    id: "aywa",
    name: "Nazwa Azahra",
    nickname: "Aywa",
    role: "Chief Revenue Officer (CRO)",
    focusArea: "AI Academy · Afiliasi & Pertumbuhan",
    avatarPath: "/images/team/aywa.webp",
    shortBio:
      "Mengembangkan jaringan afiliasi co-selling, eksekusi kelas AI Academy, serta pertumbuhan pendapatan komersial.",
    skills: ["Revenue Growth", "Affiliate Network", "Community Ops"],
  },
  {
    id: "syarah",
    name: "Syarah Fauziah",
    nickname: "Syarah",
    role: "Chief Marketing Officer (CMO)",
    focusArea: "Media, Branding & Konten",
    avatarPath: "/images/team/syarah.webp",
    shortBio:
      "Merancang strategi komunikasi merek, kampanye konten digital, serta pengembangan produk bisnis mitra.",
    skills: ["Digital Marketing", "Brand Strategy", "Content Creation"],
  },
  {
    id: "ahmad",
    name: "Ahmad Maulana",
    nickname: "Joe",
    role: "Creative Director & Multimedia Producer",
    focusArea: "Design Studio & Video Komersial",
    avatarPath: "/images/team/ahmad.webp",
    shortBio:
      "Mengawal estetika identitas grafis, panduan merek, serta penyuntingan video pendek berkonversi tinggi.",
    skills: ["Visual Design", "Video Editing", "Creative Direction"],
  },
];
