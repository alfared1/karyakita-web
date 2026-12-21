"use client";

import type React from "react";
import {
  BookOpen,
  Briefcase,
  Building,
  Car,
  Factory,
  GraduationCap,
  HandHeart,
  HardHat,
  House,
  Landmark,
  Moon,
  Plane,
  School,
  Shapes,
  Shirt,
  Stethoscope,
  UserRound,
  Users,
  UtensilsCrossed,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { HeadingFont, PresetIconKey, VisualTheme } from "@/data/webConceptPresets";

export const PRESET_ICONS: Record<PresetIconKey, LucideIcon> = {
  teknik: HardHat,
  kuliner: UtensilsCrossed,
  fashion: Shirt,
  properti: House,
  otomotif: Car,
  klinik: Stethoscope,
  profesional: Briefcase,
  pabrik: Factory,
  travel: Plane,
  agro: Wheat,
  sekolah: School,
  kampus: GraduationCap,
  yayasan: HandHeart,
  masjid: Moon,
  kursus: BookOpen,
  komunitas: Users,
  instansi: Landmark,
  personal: UserRound,
  kustom: Shapes,
};

export const FALLBACK_ICON: LucideIcon = Building;

/** Pilih kelas sesuai mode pratinjau desktop / mobile. */
export function dm(desktop: boolean, desktopClass: string, mobileClass: string): string {
  return desktop ? desktopClass : mobileClass;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Warna teks yang terbaca di atas warna utama. */
export function readableOn(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#FFFFFF";
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45 ? "#111111" : "#FFFFFF";
}

const RADIUS = {
  tegas: { btn: "6px", card: "10px" },
  lembut: { btn: "12px", card: "18px" },
  bulat: { btn: "999px", card: "22px" },
} as const;

const HEAD_FONT = {
  modern: { family: "var(--font-display)", track: "-0.025em" },
  netral: { family: "var(--font-sans)", track: "-0.015em" },
  klasik: { family: "Georgia, 'Times New Roman', serif", track: "-0.01em" },
} as const;

/** Variabel CSS tema untuk akar prototype (dibaca kelas .kw-* di globals.css). */
export function themeStyle(
  theme: VisualTheme,
  customColor: string | null,
  headingFont: HeadingFont | null = null
): React.CSSProperties {
  const primary = customColor ?? theme.primary;
  const font = HEAD_FONT[headingFont ?? theme.font];
  return {
    "--kw-p": primary,
    "--kw-p-fg": readableOn(primary),
    "--kw-a": theme.accent,
    "--kw-bg": theme.bg,
    "--kw-surface": theme.surface,
    "--kw-text": theme.text,
    "--kw-muted": theme.muted,
    "--kw-border": theme.border,
    "--kw-r-btn": RADIUS[theme.radius].btn,
    "--kw-r-card": RADIUS[theme.radius].card,
    "--kw-font-head": font.family,
    "--kw-head-track": font.track,
    colorScheme: theme.dark ? "dark" : "light",
  } as React.CSSProperties;
}
