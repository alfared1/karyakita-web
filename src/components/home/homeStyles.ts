/** Kelas bersama khusus Beranda, agar ritme spasi & tombol konsisten di 7 bagian. */
export const HOME_CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
export const HOME_SECTION_Y = "py-20 md:py-28";

export const HOME_HEADING =
  "font-display text-[30px] font-bold leading-[1.14] tracking-tight text-[#0F172A] text-balance md:text-[44px] md:leading-[1.1]";

const BUTTON =
  "inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

export const HOME_BUTTON_PRIMARY = `${BUTTON} kk-cta-primary bg-[#0F4C3A] text-white shadow-sm hover:shadow-md focus-visible:ring-[#0F4C3A]/50`;
export const HOME_BUTTON_OUTLINE = `${BUTTON} border border-slate-200 bg-white text-[#0F172A] hover:border-[#0F4C3A]/25 hover:bg-[#F8FAF9] focus-visible:ring-[#0F4C3A]/50`;
/** Tombol sekunder di atas banner zamrud gelap. */
export const HOME_BUTTON_GHOST_ON_DARK = `${BUTTON} border border-white/30 bg-transparent text-white hover:border-white/60 hover:bg-white/[0.06] focus-visible:ring-white focus-visible:ring-offset-[#0F4C3A]`;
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
