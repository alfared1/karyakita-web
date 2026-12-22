/** Kelas bersama khusus Beranda, agar ritme spasi & tombol konsisten di 7 bagian. */
export const HOME_CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
export const HOME_SECTION_Y = "py-20 md:py-28";

export const HOME_HEADING =
  "font-display text-[30px] font-bold leading-[1.14] text-[#1D1D1F] text-balance md:text-[44px] md:leading-[1.1]";

const BUTTON =
  "inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

export const HOME_BUTTON_PRIMARY = `${BUTTON} bg-[#0F4C3A] text-white hover:bg-[#0C3F30] focus-visible:ring-[#0F4C3A]/50`;
export const HOME_BUTTON_OUTLINE = `${BUTTON} border border-[#0F4C3A]/25 bg-white text-[#0F4C3A] hover:border-[#0F4C3A]/45 focus-visible:ring-[#0F4C3A]/50`;
export const HOME_BUTTON_ON_DARK = `${BUTTON} bg-white text-[#0F4C3A] hover:bg-[#EEF5F2] focus-visible:ring-white focus-visible:ring-offset-[#0F4C3A]`;

export const HOME_TEXT_LINK =
  "group/link inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-[15px] font-semibold text-[#0F4C3A] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/40";
export const HOME_LINK_ARROW =
  "h-4 w-4 shrink-0 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none";

export interface HomeSwatch {
  id: string;
  name: string;
  main: string;
  soft: string;
}

/** Pilihan warna contoh untuk pratinjau mini; semuanya kontras dengan teks putih. */
export const HOME_SWATCHES: HomeSwatch[] = [
  { id: "emerald", name: "Emerald", main: "#0F4C3A", soft: "#E4EFEA" },
  { id: "amber", name: "Amber", main: "#B45309", soft: "#FAEEDF" },
  { id: "slate", name: "Slate", main: "#334155", soft: "#E8ECF1" },
];
