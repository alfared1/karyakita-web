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

// ─────────────────────────────────────────────────────────────────────────────
// Ringkasan analisis (mode Analisis Mendalam)
//   ::analisis:: <poin 1> | <poin 2> | <poin 3>
// Ditulis di awal jawaban; klien menampilkannya sebagai panel lipat "Lihat ringkasan analisis".
// ─────────────────────────────────────────────────────────────────────────────

const ANALYSIS_LINE = /^[ \t]*::\s*analisis\s*::[ \t]*(.*)$/imu;
const MAX_ANALYSIS_POINTS = 5;

function splitAnalysisPoints(raw: string): string[] {
  return raw
    .split("|")
    .map((p) => cleanFollowUpText(p.trim().replace(/^[-•]\s*/u, ""), 140))
    .filter(Boolean)
    .slice(0, MAX_ANALYSIS_POINTS);
}

/** Pisahkan baris ringkasan analisis dari isi jawaban. */
export function splitConciergeAnalysis(text: string): { body: string; analysis: string[] } {
  const match = ANALYSIS_LINE.exec(text);
  if (!match) return { body: text, analysis: [] };
  let raw = match[1];
  let rest = text.slice(0, match.index) + text.slice(match.index + match[0].length);
  // Varian: penanda di barisnya sendiri, poin di baris-baris berikutnya ("- poin").
  if (!raw.trim()) {
    const after = text.slice(match.index + match[0].length).replace(/^\n/, "");
    const bullets: string[] = [];
    const lines = after.split("\n");
    let used = 0;
    for (const line of lines) {
      if (/^\s*[-•]\s+\S/u.test(line)) {
        bullets.push(line);
        used += line.length + 1;
      } else break;
    }
    raw = bullets.join(" | ");
    rest = text.slice(0, match.index) + after.slice(used);
  }
  return { body: rest.replace(/^\s*\n/, "").trim(), analysis: splitAnalysisPoints(raw) };
}

/**
 * Teks yang ditampilkan selama streaming: ringkasan analisis yang sudah lengkap dipisahkan,
 * sedangkan penanda yang sedang ditulis (analisis/tanya/opsi) disembunyikan.
 */
export function parseStreamingAssistant(text: string): { body: string; analysis: string[] } {
  let t = text;
  let analysis: string[] = [];
  const lead = /^\s*::\s*analisis\s*::/iu.test(t);
  if (lead) {
    const nl = t.indexOf("\n", t.search(/::\s*analisis/iu));
    if (nl === -1) return { body: "", analysis: [] }; // baris analisis belum selesai ditulis
    const split = splitConciergeAnalysis(t);
    analysis = split.analysis;
    t = split.body;
  } else if (ANALYSIS_LINE.test(t)) {
    const split = splitConciergeAnalysis(t);
    analysis = split.analysis;
    t = split.body;
  }
  return { body: stripStreamingFollowUp(t), analysis };
}

/** Teks yang ditampilkan selama streaming: sembunyikan blok penanda yang sedang ditulis. */
export function stripStreamingFollowUp(text: string): string {
  const marker = /(^|\n)[ \t]*::/u.exec(text);
  const t = marker ? text.slice(0, marker.index) : text;
  // Satu titik dua di awal baris terakhir = penanda yang baru mulai ditulis.
  return t.replace(/(^|\n)[ \t]*:$/u, "$1").trimEnd();
}

/** Bentuk riwayat untuk API: penanda disusun ulang agar model konsisten memakai format yang sama. */
export function composeConciergeHistoryContent(
  body: string,
  followUp?: ConciergeFollowUp | null,
  analysis?: string[] | null
): string {
  const lines: string[] = [];
  if (analysis?.length) lines.push(`::analisis:: ${analysis.join(" | ")}`, "");
  lines.push(body);
  if (followUp?.question) {
    lines.push("", `::tanya:: ${followUp.question}`);
    if (followUp.options.length) lines.push(`::opsi:: ${followUp.options.join(" | ")}`);
  }
  return lines.join("\n").trim();
}
