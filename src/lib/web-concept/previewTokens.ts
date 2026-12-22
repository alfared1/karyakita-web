// Penggabung dua lapisan: token Bidang Usaha + Gaya Tampilan → variabel CSS --pv-*.
// Warna teks diturunkan dari token lalu dinaikkan sampai rasio kontras minimal 4,5:1 di semua latar,
// jadi setiap kombinasi bidang × gaya tetap terbaca.

import type { CSSProperties } from "react";
import { CUSTOM_PRESET_ID, getPreset, type HeadingFont } from "@/data/webConceptPresets";
import { getStyle, type PreviewFont, type StyleId, type StyleTokens } from "@/data/webConceptStyles";

type Rgb = [number, number, number];

const MIN_CONTRAST = 4.6;

function toRgb(hex: string): Rgb {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** Campur `amount` bagian warna a ke warna b. */
function mix(a: string, b: string, amount: number): string {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex([0, 1, 2].map((i) => x[i] * amount + y[i] * (1 - amount)) as Rgb);
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Geser warna ke arah `toward` sampai terbaca di semua latar. */
function readable(color: string, on: string[], toward: string): string {
  for (let step = 0; step <= 20; step++) {
    const candidate = mix(toward, color, step / 20);
    if (on.every((bg) => contrast(candidate, bg) >= MIN_CONTRAST)) return candidate;
  }
  return toward;
}

/**
 * Isian tombol & teksnya. Teks putih dipakai bila aksen sudah cukup gelap, atau hampir cukup
 * (isian digelapkan tipis); selain itu teks gelap.
 */
function solidFill(accent: string): { fill: string; text: string } {
  if (contrast(accent, "#FFFFFF") < 3.3) return { fill: accent, text: "#111111" };
  return { fill: readable(accent, ["#FFFFFF"], "#000000"), text: "#FFFFFF" };
}

const HEAD_OVERRIDE: Record<HeadingFont, { family: string; track: string }> = {
  modern: { family: "var(--font-display), sans-serif", track: "-0.025em" },
  netral: { family: "var(--font-sans), sans-serif", track: "-0.015em" },
  klasik: { family: "Georgia, 'Times New Roman', serif", track: "-0.01em" },
};

const SERIF: PreviewFont[] = ["Playfair Display", "Merriweather", "Cormorant Garamond"];

function fontStack(font: PreviewFont, role: "head" | "body"): string {
  if (font === "Inter") return "var(--font-sans), system-ui, sans-serif";
  const backup = SERIF.includes(font)
    ? "Georgia, serif"
    : font === "JetBrains Mono"
      ? "ui-monospace, Consolas, monospace"
      : role === "head"
        ? "var(--font-display), sans-serif"
        : "var(--font-sans), sans-serif";
  return `'${font}', ${backup}`;
}

/** Bagian state yang menentukan tampilan. */
export interface StyleSource {
  presetId: string;
  styleId: StyleId;
  customColor: string | null;
  headingFont: HeadingFont | null;
}

/** Token mentah hasil gabungan dua lapisan + warna kustom klien. */
export function activeTokens(source: StyleSource): StyleTokens {
  const sector = getPreset(source.presetId).tokens;
  const style = getStyle(source.styleId);
  const base = style.tokens ?? sector;
  const accents = style.extra?.sectorAccent ? { accent: sector.accent, accent2: sector.accent2 } : {};
  return { ...base, ...accents, ...(source.customColor ? { accent: source.customColor } : {}) };
}

/** Font yang perlu dimuat untuk tampilan saat ini. */
export function activeFonts(source: StyleSource): PreviewFont[] {
  const { fontHeading, fontBody } = activeTokens(source);
  return Array.from(new Set(source.headingFont ? [fontBody] : [fontHeading, fontBody]));
}

/** Nama gaya untuk ringkasan, PDF, dan pesan WhatsApp. */
export function styleLabel(source: Pick<StyleSource, "presetId" | "styleId">): string {
  const style = getStyle(source.styleId);
  return style.tokens ? style.name : `${style.name} (${getPreset(source.presetId).styleName})`;
}

export interface PreviewLook {
  /** Pasang di akar pratinjau: <div {...look.attrs} style={look.vars}>. */
  attrs: { "data-pv": string; "data-pv-skin": StyleId; "data-pv-print"?: "" };
  vars: CSSProperties;
  /** Warna dasar padat untuk latar tangkapan gambar. */
  bg: string;
}

/** `print`: versi untuk PDF; efek kaca diganti latar semi-padat. */
export function previewLook(source: StyleSource, { print = false }: { print?: boolean } = {}): PreviewLook {
  const tk = activeTokens(source);
  const style = getStyle(source.styleId);
  const extra = style.extra ?? {};
  const toward = tk.dark ? "#FFFFFF" : "#000000";

  const bases = extra.contrastOn ?? [tk.bg, tk.surface];
  // Latar turunan yang dipakai kelas .kw-soft, .kw-accent-soft, dan .kw-grad-soft.
  const all = bases.flatMap((b) => {
    const softs = [mix(tk.accent, b, 0.16), mix(tk.accent2, b, 0.14)];
    // Label .kw-accent-soft juga muncul di atas .kw-grad-soft.
    return [b, ...softs, ...softs.map((s) => mix(tk.accent2, s, 0.14))];
  });

  const { fill, text: fillText } = solidFill(tk.accent);
  const gradEnd = fillText === "#FFFFFF" ? mix(fill, "#000000", 0.76) : mix(fill, "#FFFFFF", 0.8);
  const head = source.headingFont
    ? HEAD_OVERRIDE[source.headingFont]
    : { family: fontStack(tk.fontHeading, "head"), track: tk.headTrack ?? "-0.02em" };

  const vars: Record<string, string> = {
    "--pv-bg": tk.bg,
    "--pv-surface": tk.surface,
    "--pv-text": tk.text,
    "--pv-muted": readable(mix(tk.text, tk.bg, 0.64), all, tk.text),
    "--pv-accent": tk.accent,
    "--pv-accent-2": tk.accent2,
    "--pv-accent-fill": fill,
    "--pv-accent-fg": fillText,
    "--pv-accent-ink": extra.ink ?? readable(tk.accent, all, toward),
    "--pv-accent-2-ink": extra.ink ?? readable(tk.accent2, all, toward),
    "--pv-border": tk.border,
    "--pv-border-width": tk.borderWidth ?? "1px",
    "--pv-border-style": tk.borderStyle ?? "solid",
    "--pv-radius": `${tk.radius}px`,
    "--pv-radius-btn": tk.radiusBtn ?? `${Math.min(tk.radius, 12)}px`,
    "--pv-shadow": tk.shadow ?? "none",
    "--pv-font-heading": head.family,
    "--pv-font-body": fontStack(tk.fontBody, "body"),
    "--pv-head-track": head.track,
    "--pv-canvas": extra.canvas ?? tk.bg,
    "--pv-bg-fill": (print && style.print?.bgFill) || extra.bgFill || tk.bg,
    "--pv-surface-fill": (print && style.print?.surfaceFill) || extra.surfaceFill || tk.surface,
    "--pv-solid": extra.solid ?? tk.surface,
    "--pv-feature": extra.feature ?? `linear-gradient(135deg, ${mix(fill, "#000000", fillText === "#FFFFFF" ? 0.94 : 1)}, ${gradEnd})`,
    "--pv-feature-fg": extra.featureText ?? fillText,
    "--pv-chip": extra.chip ?? "color-mix(in srgb, var(--pv-accent-2) 14%, transparent)",
    // Foto memakai lapisan gelap sendiri agar teks di atasnya terbaca pada gaya apa pun.
    "--pv-on-photo": "#FFFFFF",
    "--pv-scrim": "rgba(9,11,15,0.66)",
  };

  return {
    attrs: {
      "data-pv": source.presetId === CUSTOM_PRESET_ID ? "kustom" : source.presetId,
      "data-pv-skin": source.styleId,
      ...(print ? { "data-pv-print": "" as const } : {}),
    },
    vars: { ...vars, colorScheme: tk.dark ? "dark" : "light" } as CSSProperties,
    bg: tk.bg,
  };
}
