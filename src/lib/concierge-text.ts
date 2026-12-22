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

// ─────────────────────────────────────────────────────────────────────────────
// Pertanyaan lanjutan + opsi jawaban
// Model menutup jawaban dengan dua baris penanda:
//   ::tanya:: <pertanyaan lanjutan>
//   ::opsi:: <opsi 1> | <opsi 2> | <opsi 3>
// Penanda tidak pernah ditampilkan; klien merendernya sebagai pertanyaan + tombol opsi.
// ─────────────────────────────────────────────────────────────────────────────

export interface ConciergeFollowUp {
  question: string;
  options: string[];
}

const FOLLOW_UP_LINE = /^[ \t]*::\s*(tanya|opsi)\s*::[ \t]*(.*)$/gimu;
const MAX_FOLLOW_UP_OPTIONS = 4;

function cleanFollowUpText(text: string, max: number): string {
  const t = text
    .replace(/\[([^\]\n]+)\]\([^)\s]*\)/gu, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Pisahkan isi jawaban dari blok pertanyaan lanjutan. Tanpa penanda → followUp null. */
export function splitConciergeFollowUp(text: string): { body: string; followUp: ConciergeFollowUp | null } {
  let question = "";
  let rawOptions = "";
  const body = text
    .replace(FOLLOW_UP_LINE, (_m, kind: string, value: string) => {
      if (kind.toLowerCase() === "tanya") question ||= value;
      else rawOptions ||= value;
      return "";
    })
    // Sisa penanda yang tidak lengkap di akhir (mis. stream putus di tengah "::op").
    .replace(/\n[ \t]*::[^\n]*$/u, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const q = cleanFollowUpText(question, 160);
  if (!q) return { body, followUp: null };

  const seen = new Set<string>();
  const options = rawOptions
    .split("|")
    .map((o) => cleanFollowUpText(o, 48))
    .filter((o) => {
      const key = o.toLowerCase();
      if (!o || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_FOLLOW_UP_OPTIONS);

  return { body, followUp: { question: q, options: options.length >= 2 ? options : [] } };
}

/** Teks yang ditampilkan selama streaming: sembunyikan blok penanda yang sedang ditulis. */
export function stripStreamingFollowUp(text: string): string {
  const marker = /(^|\n)[ \t]*::/u.exec(text);
  const t = marker ? text.slice(0, marker.index) : text;
  // Satu titik dua di awal baris terakhir = penanda yang baru mulai ditulis.
  return t.replace(/(^|\n)[ \t]*:$/u, "$1").trimEnd();
}

/** Bentuk riwayat untuk API: penanda disusun ulang agar model konsisten memakai format yang sama. */
export function composeConciergeHistoryContent(body: string, followUp?: ConciergeFollowUp | null): string {
  if (!followUp?.question) return body;
  const lines = [body, "", `::tanya:: ${followUp.question}`];
  if (followUp.options.length) lines.push(`::opsi:: ${followUp.options.join(" | ")}`);
  return lines.join("\n").trim();
}
