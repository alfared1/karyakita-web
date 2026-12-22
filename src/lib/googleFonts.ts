// Pemuat Google Fonts sesuai kebutuhan: <link> disuntik sekali per keluarga huruf, lalu di-cache.
// Tidak ada font tambahan yang ikut dimuat saat halaman pertama dibuka.

import type { PreviewFont } from "@/data/webConceptStyles";

const WEIGHTS: Partial<Record<PreviewFont, string>> = {
  "Plus Jakarta Sans": "400;500;600;700",
  "IBM Plex Sans": "500;600;700",
  Outfit: "500;600;700",
  "DM Sans": "400;500;600;700",
  "Playfair Display": "600;700",
  Merriweather: "700",
  "Space Grotesk": "500;600;700",
  Syne: "600;700",
  Fredoka: "500;600;700",
  "Cormorant Garamond": "600;700",
  "JetBrains Mono": "600;700",
};

const cache = new Map<PreviewFont, Promise<void>>();

function preconnect() {
  if (document.querySelector("link[data-kk-font-preconnect]")) return;
  for (const href of ["https://fonts.googleapis.com", "https://fonts.gstatic.com"]) {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "anonymous";
    link.dataset.kkFontPreconnect = "";
    document.head.appendChild(link);
  }
}

/**
 * Muat satu keluarga huruf. Aman dipanggil berulang (hasil di-cache) dan tidak pernah gagal keras:
 * bila Google Fonts tidak terjangkau, pratinjau memakai font cadangan.
 */
export function loadGoogleFont(family: PreviewFont): Promise<void> {
  const weights = WEIGHTS[family];
  // Inter sudah dimuat situs lewat next/font.
  if (!weights || typeof document === "undefined") return Promise.resolve();
  const cached = cache.get(family);
  if (cached) return cached;

  preconnect();
  const job = new Promise<void>((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.crossOrigin = "anonymous";
    link.href = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weights}&display=swap`;
    link.dataset.kkFont = family;
    link.onload = () => {
      Promise.all(weights.split(";").map((w) => document.fonts.load(`${w} 16px "${family}"`)))
        .catch(() => undefined)
        .then(() => resolve());
    };
    link.onerror = () => {
      // Izinkan percobaan ulang pada pemilihan berikutnya.
      cache.delete(family);
      link.remove();
      resolve();
    };
    document.head.appendChild(link);
  });
  cache.set(family, job);
  return job;
}
