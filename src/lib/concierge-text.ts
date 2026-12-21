/**
 * Perapian teks jawaban AI Concierge yang mungkin terputus di tengah markup Markdown.
 * Dipakai server (mendeteksi jawaban terputus) dan klien (merapikan sebelum disimpan).
 * Sengaja tanpa dependensi agar aman di kedua sisi.
 */

/** Jumlah penanda tebal "**" ganjil berarti ada teks tebal yang belum ditutup. */
function hasOpenBold(text: string): boolean {
  return (text.match(/\*\*/g)?.length ?? 0) % 2 === 1;
}

/** Apakah teks terlihat terputus di tengah tautan atau teks tebal? */
export function looksIncompleteAssistantText(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  if (/\[[^\]\n]*$/u.test(t)) return true; // "[Label" tanpa "]"
  if (/\[[^\]\n]+\]\([^)\s]*$/u.test(t)) return true; // "[Label](/pa" tanpa ")"
  if (/\[[^\]\n]+\]$/u.test(t)) return true; // "[Label]" tanpa tujuan tautan
  if (hasOpenBold(t)) return true;
  return false;
}

/**
 * Rapikan markup yang menggantung di ujung jawaban tanpa membuang isi:
 * "[Harga](/har" → "Harga", "[Harga" → "Harga", "**Penting" → "Penting".
 */
export function finalizeConciergeAssistantText(text: string): string {
  let t = text.trim();
  if (!t) return t;
  t = t.replace(/\[([^\]\n]+)\]\([^)\s]*$/u, "$1");
  t = t.replace(/\[([^\]\n]*)\]?$/u, "$1");
  if (hasOpenBold(t)) {
    const i = t.lastIndexOf("**");
    t = t.slice(0, i) + t.slice(i + 2);
  }
  return t.trim();
}

/**
 * Potong teks ke akhir kalimat / baris utuh terakhir. Dipakai saat stream putus di tengah jalan:
 * model berikutnya melanjutkan dari titik bersih sehingga tidak ada kata terpotong atau terulang.
 * Pemisah setelah titik/baris ikut disimpan. Mengembalikan "" bila belum ada kalimat utuh.
 */
export function trimToCleanBoundary(text: string): string {
  let cut = -1;
  const re = /\n|[.!?:](?=\s)/g;
  // Sertakan pemisah aslinya (spasi / baris baru) agar lanjutan tersambung rapi.
  for (let m = re.exec(text); m; m = re.exec(text)) cut = m[0] === "\n" ? m.index + 1 : m.index + 2;
  return cut > 0 ? text.slice(0, cut) : "";
}
