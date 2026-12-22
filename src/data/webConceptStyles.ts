// Studio Konsep Web — Lapisan 2: Gaya Tampilan.
// Gaya hanya mengubah token (warna, font, sudut, garis, bayangan). Struktur seksi dan teks
// tetap milik Bidang Usaha (webConceptSectors.ts) dan ketikan klien.

/** Font Google yang dipakai pratinjau. Inter & Plus Jakarta Sans (judul) sudah dimuat situs. */
export type PreviewFont =
  | "Inter"
  | "Plus Jakarta Sans"
  | "IBM Plex Sans"
  | "Outfit"
  | "DM Sans"
  | "Playfair Display"
  | "Merriweather"
  | "Space Grotesk"
  | "Syne"
  | "Fredoka"
  | "Cormorant Garamond"
  | "JetBrains Mono";

/** Nilai mentah satu tampilan; turunannya (kontras, tint) dihitung di previewTokens.ts. */
export interface StyleTokens {
  bg: string;
  surface: string;
  text: string;
  accent: string;
  accent2: string;
  border: string;
  borderWidth?: string;
  borderStyle?: "solid" | "dashed";
  /** Sudut kartu (px). */
  radius: number;
  /** Sudut tombol; bawaan mengikuti sudut kartu (maks. 12px). */
  radiusBtn?: string;
  shadow?: string;
  fontHeading: PreviewFont;
  fontBody: PreviewFont;
  headTrack?: string;
  dark?: boolean;
}

export type StyleId = "bawaan" | "swiss" | "neubrutal" | "glass" | "clay" | "noir" | "terminal";

export interface PreviewStyle {
  id: StyleId;
  name: string;
  short: string;
  hint: string;
  /** null = memakai token bidang usaha terpilih. */
  tokens: StyleTokens | null;
  /** Pengganti khusus gaya (nilai CSS). */
  extra?: {
    /** Latar halaman (mis. gradasi aurora). */
    canvas?: string;
    /** Isian latar & kartu bila berbeda dari warna padat (mis. kaca). */
    bgFill?: string;
    surfaceFill?: string;
    /** Isian padat untuk panel yang menumpuk di atas konten. */
    solid?: string;
    /** Warna acuan hitungan kontras bila latarnya tidak tunggal. */
    contrastOn?: string[];
    /** Warna aksen untuk teks bila tidak dihitung otomatis. */
    ink?: string;
    /** Bidang tegas (hero, ajakan penutup) dan teksnya. */
    feature?: string;
    featureText?: string;
    /** Latar label kecil. */
    chip?: string;
    /** Pakai warna aksen milik bidang usaha. */
    sectorAccent?: boolean;
  };
  /** Pengganti saat dicetak ke PDF (backdrop-filter tidak ikut tercetak). */
  print?: { bgFill: string; surfaceFill: string };
}

export const DEFAULT_STYLE_ID: StyleId = "bawaan";

export const previewStyles: PreviewStyle[] = [
  {
    id: "bawaan",
    name: "Bawaan Bidang Usaha",
    short: "Bawaan",
    hint: "Warna, font, dan sudut mengikuti bidang terpilih",
    tokens: null,
  },
  {
    id: "swiss",
    name: "Editorial Minimalist (Swiss Grid)",
    short: "Editorial Minimalist",
    hint: "Hitam putih, garis tipis, tanpa bayangan",
    tokens: {
      bg: "#FFFFFF",
      surface: "#FFFFFF",
      text: "#000000",
      accent: "#000000",
      accent2: "#000000",
      border: "#E5E5E5",
      radius: 0,
      fontHeading: "Syne",
      fontBody: "Inter",
      headTrack: "-0.03em",
    },
  },
  {
    id: "neubrutal",
    name: "Neubrutalism (Bold & Playful)",
    short: "Neubrutalism",
    hint: "Garis hitam tebal, bayangan keras, warna ceria",
    tokens: {
      bg: "#FFFBEB",
      surface: "#FFFFFF",
      text: "#111111",
      accent: "#FF6B6B",
      accent2: "#4ECDC4",
      border: "#000000",
      borderWidth: "2px",
      radius: 8,
      shadow: "4px 4px 0 #000000",
      fontHeading: "Space Grotesk",
      fontBody: "Inter",
      headTrack: "-0.03em",
    },
    extra: { ink: "#111111", feature: "#4ECDC4", featureText: "#111111", chip: "#FFE66D" },
  },
  {
    id: "glass",
    name: "Glassmorphism (Frosted Aurora)",
    short: "Glassmorphism",
    hint: "Kartu kaca buram di atas gradasi aurora lembut",
    tokens: {
      bg: "#E8EDFB",
      surface: "#F3F5FD",
      text: "#1B1B3A",
      accent: "#4F46E5",
      accent2: "#0F766E",
      border: "rgba(255,255,255,0.3)",
      radius: 22,
      radiusBtn: "14px",
      shadow: "0 12px 32px rgba(40,44,90,0.10)",
      fontHeading: "Plus Jakarta Sans",
      fontBody: "Inter",
      headTrack: "-0.03em",
    },
    extra: {
      canvas:
        "radial-gradient(620px 460px at 12% 260px, #C9D8FF, transparent 72%), radial-gradient(560px 460px at 92% 420px, #D9CCFA, transparent 72%), radial-gradient(640px 480px at 24% 980px, #C4ECE4, transparent 72%), radial-gradient(560px 440px at 86% 1160px, #FAD6E4, transparent 72%), #E8EDFB",
      bgFill: "rgba(255,255,255,0.28)",
      surfaceFill: "rgba(255,255,255,0.16)",
      solid: "#F7F8FE",
      contrastOn: ["#C9D8FF", "#D9CCFA", "#C4ECE4", "#FAD6E4", "#F7F8FE"],
      sectorAccent: true,
    },
    print: { bgFill: "#F6F8FE", surfaceFill: "rgba(255,255,255,0.72)" },
  },
  {
    id: "clay",
    name: "Soft Clay & Pastel (Friendly 3D)",
    short: "Soft Clay",
    hint: "Pastel lembut dengan kartu membulat dan timbul",
    tokens: {
      bg: "#FDF2F8",
      surface: "#FFFFFF",
      text: "#3B1D34",
      accent: "#EC4899",
      accent2: "#8B5CF6",
      border: "rgba(139,92,246,0.10)",
      radius: 28,
      radiusBtn: "18px",
      shadow:
        "0 16px 32px -14px rgba(190,60,130,0.26), inset 0 -6px 12px rgba(139,92,246,0.08), inset 0 4px 8px rgba(255,255,255,0.9)",
      fontHeading: "Fredoka",
      fontBody: "DM Sans",
      headTrack: "-0.01em",
    },
  },
  {
    id: "noir",
    name: "High-Contrast Monochrome (Noir Luxury)",
    short: "Noir Luxury",
    hint: "Hitam pekat, serif anggun, aksen emas",
    tokens: {
      bg: "#000000",
      surface: "#121212",
      text: "#FFFFFF",
      accent: "#D4AF37",
      accent2: "#D4AF37",
      border: "#27272A",
      borderWidth: "0.5px",
      radius: 0,
      fontHeading: "Cormorant Garamond",
      fontBody: "Inter",
      headTrack: "0em",
      dark: true,
    },
    extra: { feature: "#121212", featureText: "#FFFFFF" },
  },
  {
    id: "terminal",
    name: "Retro Terminal & Developer (Cyber Grid)",
    short: "Retro Terminal",
    hint: "Gelap ala terminal, huruf mono, garis putus-putus",
    tokens: {
      bg: "#0D1117",
      surface: "#161B22",
      text: "#C9D1D9",
      accent: "#2EA043",
      accent2: "#58A6FF",
      border: "#30363D",
      borderStyle: "dashed",
      radius: 6,
      fontHeading: "JetBrains Mono",
      fontBody: "Inter",
      headTrack: "-0.04em",
      dark: true,
    },
    extra: {
      canvas:
        "linear-gradient(rgba(48,54,61,0.38) 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, rgba(48,54,61,0.38) 1px, transparent 1px) 0 0 / 32px 32px, #0D1117",
      feature: "#161B22",
      featureText: "#C9D1D9",
    },
  },
];

export function getStyle(id: StyleId): PreviewStyle {
  return previewStyles.find((s) => s.id === id) ?? previewStyles[0];
}
