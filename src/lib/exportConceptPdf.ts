// Blueprint Konsep Website (PDF) — dibuat 100% di peramban klien.
// jsPDF dimuat lewat dynamic import() dari tombol unduh, jadi modul ini tidak menambah bundle awal.

import type { jsPDF as JsPDF } from "jspdf";
import { OFFICIAL_WA } from "@/config/contacts";
import { OFFICIAL_BANK } from "@/config/official-payment";
import { conceptAddons, getArchetype, getPreset, headingFonts, toDomainSlug } from "@/data/webConceptPresets";
import { activeDualBlueprint, dualBlueprintFlow } from "@/data/webConceptDualPortal";
import {
  conceptFieldLabel,
  conceptModuleList,
  filledReferences,
  type ConceptReference,
  type WebConceptState,
  type WebRecommendation,
} from "@/lib/web-concept/recommendation";
import { activeTokens, previewLook, styleLabel } from "@/lib/web-concept/previewTokens";
import { formatRupiah } from "@/data/pricing";

export interface PreviewImage {
  dataUrl: string;
  width: number;
  height: number;
}

export interface ConceptPdfData {
  businessName: string;
  fieldLabel: string;
  city: string;
  tagline: string;
  archetypeName: string;
  /** Dual-Portal: blueprint alur kerja aktif + rincian modul Web Publik & Hub Internal. */
  dual: { blueprint: string; flow: string; publicModules: string[]; hubModules: string[] } | null;
  /** Lapisan 2: nama gaya, warna dasar, dan font yang dipakai prototype. */
  styleName: string;
  swatches: [string, string][];
  fontNames: string;
  /** Warna latar prototype, untuk mengisi tepi gambar pratinjau. */
  previewBg: string;
  packageName: string;
  priceLabel: string;
  priceNote: string | null;
  bundledAddons: string[];
  sla: string;
  warranty: string;
  moduleHeading: string;
  modules: string[];
  addons: string[];
  references: ConceptReference[];
  notes: string;
  domain: string;
  slug: string;
  createdAt: Date;
  refCode: string;
  preview: PreviewImage | null;
}

const C = {
  emerald: "#0F4C3A",
  amber: "#B45309",
  mint: "#F8FAF9",
  line: "#D5E2DC",
  frame: "#F1F5F3",
  ink: "#1D1D1F",
  muted: "#52645E",
  dot: "#C3D2CB",
  white: "#FFFFFF",
};

const PAGE_W = 210;
const M = 18; // margin kiri/kanan
const CW = PAGE_W - M * 2; // lebar konten
const BOTTOM = 276; // batas bawah konten (di atas footer)
const SITE_URL = "https://karyakita-ai.vercel.app/konsep-web";

/** Kode referensi KK-WEB-YYYYMMDD-XXXX. */
export function makeConceptRefCode(date = new Date()): string {
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  return `KK-WEB-${ymd}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export function conceptPdfFileName(slug: string): string {
  return `Blueprint-Konsep-Web-${slug}-KaryaKita.pdf`;
}

/** Kumpulkan seluruh isi PDF dari state studio. */
export function buildConceptPdfData(
  state: WebConceptState,
  rec: WebRecommendation,
  preview: PreviewImage | null,
  createdAt = new Date()
): ConceptPdfData {
  const preset = getPreset(state.presetId);
  const tokens = activeTokens(state);
  const headingOverride = headingFonts.find((f) => f.id === state.headingFont);
  const headName = headingOverride ? `Judul ${headingOverride.label}` : tokens.fontHeading;
  const businessName = state.businessName.trim() || preset.sampleName;
  const slug = toDomainSlug(businessName);
  const quote = rec.quote;
  return {
    businessName,
    fieldLabel: conceptFieldLabel(state),
    city: state.city.trim(),
    tagline: state.tagline.trim(),
    archetypeName: getArchetype(state.archetypeId).pdfName ?? getArchetype(state.archetypeId).name,
    dual:
      state.archetypeId === "dualportal"
        ? (() => {
            const bp = activeDualBlueprint(state);
            return { blueprint: bp.name, flow: dualBlueprintFlow(bp), publicModules: bp.publicModules, hubModules: bp.hubModules };
          })()
        : null,
    styleName: styleLabel(state),
    swatches: [
      ["Latar", tokens.bg.toUpperCase()],
      ["Teks", tokens.text.toUpperCase()],
      ["Aksen", tokens.accent.toUpperCase()],
    ],
    fontNames: headName === tokens.fontBody ? headName : `${headName} + ${tokens.fontBody}`,
    previewBg: previewLook(state, { print: true }).bg,
    packageName: rec.packageName,
    priceLabel: rec.priceLabel,
    priceNote:
      quote && quote.discountRate > 0
        ? `Normal ${formatRupiah(quote.normalIdr)} · hemat ${formatRupiah(quote.savingsIdr)}`
        : null,
    bundledAddons: rec.bundledAddonNames,
    sla: rec.sla,
    warranty: rec.warranty,
    moduleHeading: state.archetypeId === "webapp" ? "Modul Dashboard Aktif" : "Modul Halaman Aktif",
    modules: conceptModuleList(state),
    addons: conceptAddons.filter((a) => state.addons.includes(a.id)).map((a) => a.label),
    references: filledReferences(state),
    notes: state.conceptNotes.trim(),
    domain: `https://${slug}.id`,
    slug,
    createdAt,
    refCode: makeConceptRefCode(createdAt),
    preview,
  };
}

// Font standar PDF (Helvetica) memakai WinAnsi: karakter di luar itu (emoji, aksara lain) diganti aman.
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
const REPLACEMENTS: Record<string, string> = {
  "→": "->",
  "←": "<-",
  "✓": "v",
  "✔": "v",
  "×": "x",
  "≥": ">=",
  "≤": "<=",
  "\u00A0": " ",
};
export function pdfSafe(text: string): string {
  return Array.from(text.normalize("NFC"))
    .map((ch) => {
      if (REPLACEMENTS[ch] !== undefined) return REPLACEMENTS[ch];
      const code = ch.codePointAt(0)!;
      if (ch === "\n" || (code >= 0x20 && code <= 0x7e) || (code >= 0xa1 && code <= 0xff) || WIN_ANSI_EXTRA.has(ch)) return ch;
      if (ch === "\t") return "  ";
      // Huruf beraksen di luar Latin-1 → huruf dasarnya.
      const base = ch.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
      return /^[\x20-\x7e]+$/.test(base) ? base : "\u0000";
    })
    .join("")
    // Karakter yang dibuang (mis. emoji) tidak meninggalkan spasi ganda.
    .replace(/ ?\u0000+ ?/g, (m) => (m.startsWith(" ") && m.endsWith(" ") ? " " : m.replace(/\u0000/g, "")));
}

function formatDateId(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

/** Radius bingkai pratinjau (mm). */
const FRAME_RADIUS = 3;

/** Potong bagian atas gambar setinggi `maxRatio` × lebar (piksel asli), tanpa mengubah rasio aspek; sudut bawah dibulatkan. */
async function cropTop(img: PreviewImage, maxRatio: number, fill: string): Promise<PreviewImage> {
  const maxH = Math.min(img.height, Math.floor(img.width * maxRatio));
  const el = new Image();
  el.src = img.dataUrl;
  await el.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = maxH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return img;
  // Sudut bawah dibulatkan mengikuti bingkai agar latar gelap tidak menyembul.
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const r = (img.width * FRAME_RADIUS) / CW;
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, [0, 0, r, r]);
  ctx.clip();
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(el, 0, 0, img.width, maxH, 0, 0, img.width, maxH);
  return { dataUrl: canvas.toDataURL("image/jpeg", 0.92), width: img.width, height: maxH };
}

type PdfCtor = new (options: { orientation: "portrait"; unit: "mm"; format: "a4"; compress?: boolean }) => JsPDF;

/** Susun dokumen PDF lengkap (2–3 halaman A4 + halaman lanjutan bila catatan panjang). */
export async function buildConceptPdf(JsPdfCtor: PdfCtor, data: ConceptPdfData): Promise<JsPDF> {
  const doc = new JsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  doc.setProperties({
    title: pdfSafe(`Blueprint Konsep Website — ${data.businessName}`),
    subject: "Blueprint Konsep Website — Studio Konsep Web KaryaKita",
    author: "KaryaKita AI & Venture Studio",
    creator: SITE_URL,
  });

  let y = 0;
  const font = (size: number, style: "normal" | "bold" | "italic" = "normal", color = C.ink) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(color);
  };
  const lineH = (size: number, factor = 1.4) => (size * 0.3528 * factor);
  const wrap = (text: string, width: number): string[] => doc.splitTextToSize(pdfSafe(text), width) as string[];
  const newPage = () => {
    doc.addPage();
    doc.setFillColor(C.emerald);
    doc.rect(0, 0, PAGE_W, 2, "F");
    y = 16;
  };
  const ensure = (h: number) => {
    if (y + h > BOTTOM) newPage();
  };
  const eyebrow = (text: string) => {
    font(8, "bold", C.amber);
    doc.setCharSpace(0.4);
    doc.text(pdfSafe(text.toUpperCase()), M, y);
    doc.setCharSpace(0);
    y += 5.5;
  };
  const heading = (text: string, size = 15) => {
    font(size, "bold", C.emerald);
    const lines = wrap(text, CW);
    // Teks jsPDF digambar dari garis dasar: geser turun setinggi huruf kapital dulu.
    y += lineH(size, 0.78);
    doc.text(lines, M, y, { lineHeightFactor: 1.2 });
    y += (lines.length - 1) * lineH(size, 1.2) + lineH(size, 0.55) + 2;
  };
  const paragraph = (text: string, size = 9.5, color = C.muted, width = CW, x = M) => {
    font(size, "normal", color);
    const lh = lineH(size);
    for (const line of wrap(text, width)) {
      ensure(lh);
      doc.text(line, x, y);
      y += lh;
    }
  };

  /* ─────────────── Halaman 1 — Ringkasan ─────────────── */
  doc.setFillColor(C.emerald);
  doc.rect(0, 0, PAGE_W, 2, "F");

  // Logo K + nama studio
  doc.setFillColor(C.emerald);
  doc.roundedRect(M, 11, 11, 11, 2.6, 2.6, "F");
  font(15, "bold", C.white);
  doc.text("K", M + 5.5, 18.9, { align: "center" });
  font(11, "bold", C.ink);
  doc.text("KaryaKita AI & Venture Studio", M + 14.5, 15.6);
  font(8.5, "normal", C.muted);
  doc.text("Blueprint Konsep Website", M + 14.5, 20.4);

  font(9, "bold", C.ink);
  doc.text(formatDateId(data.createdAt), PAGE_W - M, 15.6, { align: "right" });
  font(8.5, "normal", C.muted);
  doc.text(`Kode Referensi: ${data.refCode}`, PAGE_W - M, 20.4, { align: "right" });

  doc.setDrawColor(C.line);
  doc.setLineWidth(0.3);
  doc.line(M, 27, PAGE_W - M, 27);

  y = 37;
  eyebrow("Ringkasan Simulasi Studio Konsep Web");
  heading(`Konsep Website — ${data.businessName}`, 21);
  const subtitle = [data.fieldLabel, data.city].filter(Boolean).join(" · ");
  if (subtitle || data.tagline) {
    paragraph([subtitle, data.tagline ? `"${data.tagline}"` : ""].filter(Boolean).join("  —  "), 10);
  }
  y += 4;

  // Grid spesifikasi 2×2
  const gap = 5;
  const cardW = (CW - gap) / 2;
  const cardH = 33;
  const card = (col: number, row: number, label: string, draw: (x: number, top: number) => void) => {
    const x = M + col * (cardW + gap);
    const top = y + row * (cardH + gap);
    doc.setFillColor(C.mint);
    doc.setDrawColor(C.line);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, top, cardW, cardH, 3, 3, "FD");
    font(7.5, "bold", C.muted);
    doc.setCharSpace(0.3);
    doc.text(pdfSafe(label.toUpperCase()), x + 5, top + 7);
    doc.setCharSpace(0);
    draw(x + 5, top + 13.5);
  };
  const cardValue = (x: number, top: number, value: string, sub?: string, subColor = C.muted) => {
    font(11.5, "bold", C.ink);
    const lines = wrap(value, cardW - 10).slice(0, 2);
    doc.text(lines, x, top);
    if (sub) {
      font(8.5, "normal", subColor);
      doc.text(wrap(sub, cardW - 10).slice(0, 2), x, top + lines.length * lineH(11.5, 1.2) + 1.2);
    }
  };

  card(0, 0, "Bidang Usaha", (x, top) => cardValue(x, top, data.fieldLabel, data.city ? `Wilayah: ${data.city}` : undefined));
  card(1, 0, "Tipe Arsitektur Website", (x, top) => cardValue(x, top, data.archetypeName));
  card(0, 1, "Gaya Tampilan", (x, top) => {
    font(10.5, "bold", C.ink);
    const lines = wrap(data.styleName, cardW - 10).slice(0, 2);
    doc.text(lines, x, top);
    const sy = top + (lines.length - 1) * lineH(10.5, 1.15) + 2.6;
    data.swatches.forEach(([label, hex], i) => {
      const sx = x + i * 25;
      doc.setFillColor(hex);
      doc.setDrawColor(C.line);
      doc.roundedRect(sx, sy, 6, 6, 1.2, 1.2, "FD");
      font(6.5, "normal", C.muted);
      doc.text(label, sx + 7.4, sy + 2.3);
      font(7, "bold", C.ink);
      doc.text(hex, sx + 7.4, sy + 5.3);
    });
    font(7.5, "normal", C.muted);
    doc.text(pdfSafe(`Font: ${data.fontNames}`), x, sy + 9.6);
  });
  card(1, 1, "Estimasi Paket WebTech Cocok", (x, top) => {
    font(10.5, "bold", C.ink);
    const name = data.bundledAddons.length ? `${data.packageName} + ${data.bundledAddons.join(" + ")}` : data.packageName;
    const lines = wrap(name, cardW - 10).slice(0, 2);
    doc.text(lines, x, top);
    const py = top + lines.length * lineH(10.5, 1.2) + 1.8;
    font(12, "bold", C.emerald);
    doc.text(pdfSafe(data.priceLabel), x, py);
    if (data.priceNote) {
      font(7.5, "normal", C.muted);
      doc.text(pdfSafe(data.priceNote), x, py + 4.2);
    }
  });
  y += cardH * 2 + gap + 6;

  // Estimasi waktu & garansi
  font(9, "normal", C.muted);
  doc.text(pdfSafe(`Estimasi waktu pengerjaan: ${data.sla}  ·  ${data.warranty} (respons 1x24 Jam Kerja)`), M, y);
  y += 9;

  // Daftar modul 2 kolom
  const twoColumnList = (title: string, items: string[], empty: string) => {
    ensure(14);
    eyebrow(`${title} (${items.length})`);
    if (!items.length) {
      paragraph(empty, 9.5);
      y += 3;
      return;
    }
    const colW = (CW - 8) / 2;
    const rowH = 6.4;
    const half = Math.ceil(items.length / 2);
    for (let i = 0; i < half; i++) {
      ensure(rowH);
      [items[i], items[i + half]].forEach((item, col) => {
        if (!item) return;
        const x = M + col * (colW + 8);
        doc.setFillColor(C.emerald);
        doc.circle(x + 1.2, y - 1.15, 1, "F");
        font(9.5, "normal", C.ink);
        doc.text(wrap(`${col === 0 ? i + 1 : i + half + 1}. ${item}`, colW - 5)[0], x + 4.2, y);
      });
      y += rowH;
    }
    y += 3;
  };
  if (data.dual) {
    const dual = data.dual;
    ensure(22);
    eyebrow("Blueprint Alur Kerja Terpilih");
    font(11, "bold", C.ink);
    const bpLines = wrap(`${dual.blueprint} — ${dual.flow}`, CW);
    ensure(bpLines.length * lineH(11, 1.25) + 2);
    doc.text(bpLines, M, y + 1, { lineHeightFactor: 1.25 });
    y += bpLines.length * lineH(11, 1.25) + 4;
    const moduleList = (title: string, items: string[]) => {
      ensure(14);
      eyebrow(`${title} (${items.length})`);
      items.forEach((item, i) => {
        font(9.5, "normal", C.ink);
        const lines = wrap(`${i + 1}. ${item}`, CW - 5);
        ensure(lines.length * lineH(9.5) + 1.5);
        doc.setFillColor(C.emerald);
        doc.circle(M + 1.2, y - 1.15, 1, "F");
        doc.text(lines, M + 4.2, y);
        y += lines.length * lineH(9.5) + 1.5;
      });
      y += 3;
    };
    moduleList("Rincian Modul Web Publik", dual.publicModules);
    moduleList("Rincian Modul Hub Internal", dual.hubModules);
  }
  twoColumnList(data.moduleHeading, data.modules, "Belum ada modul yang diaktifkan di studio.");
  if (data.addons.length) twoColumnList("Fitur Tambahan Pilihan", data.addons, "");

  /* ─────────────── Halaman 2 — Gambaran visual ─────────────── */
  newPage();
  y = 20;
  eyebrow("Gambaran Visual Desain (Simulasi Awal)");
  heading("Prototype hasil rakitan Anda", 16);
  paragraph(
    `Bidang Usaha: ${data.fieldLabel}. Gaya Tampilan: ${data.styleName}. Struktur halaman dan modul mengikuti pilihan Anda di Studio Konsep Web KaryaKita.`,
    9.5
  );
  y += 4;

  const frameTop = y;
  const barH = 7;
  const noteSpace = 22;
  const maxImgH = BOTTOM - noteSpace - frameTop - barH;

  // Bilah browser bergaya macOS minimalis
  doc.setFillColor(C.frame);
  doc.roundedRect(M, frameTop, CW, barH + 3, 3, 3, "F");
  doc.rect(M, frameTop + barH - 1, CW, 4, "F");
  [0, 1, 2].forEach((i) => {
    doc.setFillColor(C.dot);
    doc.circle(M + 5 + i * 4, frameTop + barH / 2, 1.1, "F");
  });
  doc.setFillColor(C.white);
  doc.setDrawColor(C.line);
  doc.roundedRect(PAGE_W / 2 - 42, frameTop + 1.4, 84, barH - 2.8, 1.6, 1.6, "FD");
  font(7.5, "normal", C.muted);
  doc.text(pdfSafe(data.domain), PAGE_W / 2, frameTop + barH / 2 + 1.1, { align: "center" });

  let frameBottom: number;
  const imgTop = frameTop + barH;
  if (data.preview) {
    const img = await cropTop(data.preview, maxImgH / CW, data.previewBg);
    const imgH = (CW * img.height) / img.width;
    const format = img.dataUrl.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
    doc.addImage(img.dataUrl, format, M, imgTop, CW, imgH, undefined, "FAST");
    frameBottom = imgTop + imgH;
  } else {
    const h = 80;
    doc.setFillColor(C.mint);
    doc.rect(M, imgTop, CW, h, "F");
    font(10.5, "bold", C.emerald);
    doc.text("Gambar pratinjau belum dapat dibuat di perangkat ini", PAGE_W / 2, imgTop + h / 2 - 4, { align: "center" });
    font(8.5, "normal", C.muted);
    doc.text(
      wrap("Buka kembali prototype Anda di karyakita-ai.vercel.app/konsep-web atau lampirkan tangkapan layar saat chat WhatsApp kami.", CW - 40),
      PAGE_W / 2,
      imgTop + h / 2 + 2,
      { align: "center" }
    );
    frameBottom = imgTop + h;
  }
  doc.setDrawColor(C.line);
  doc.setLineWidth(0.35);
  doc.roundedRect(M, frameTop, CW, frameBottom - frameTop, FRAME_RADIUS, FRAME_RADIUS, "S");
  doc.line(M, imgTop, M + CW, imgTop);

  y = frameBottom + 7;
  font(8.5, "italic", C.muted);
  doc.text(
    wrap(
      "Pratinjau di atas adalah simulasi konsep awal hasil rakitan Anda di Studio Konsep Web KaryaKita. Tampilan final akan dirancang khusus secara presisi oleh tim desainer dan engineer kami menyesuaikan identitas merek Anda.",
      CW
    ),
    M,
    y
  );

  /* ─────────────── Halaman 3 — Referensi, catatan, langkah lanjut ─────────────── */
  newPage();
  y = 20;
  eyebrow("Referensi & Catatan Klien");
  heading("Website Referensi Pilihan", 14);
  if (data.references.length) {
    data.references.forEach((ref, i) => {
      ensure(12);
      font(9.5, "bold", C.ink);
      doc.text(`${i + 1}.`, M, y);
      font(9.5, "normal", C.emerald);
      const urlLines = wrap(ref.url, CW - 7);
      doc.textWithLink(urlLines[0], M + 6, y, { url: ref.url });
      if (urlLines.length > 1) {
        y += lineH(9.5);
        doc.text(urlLines.slice(1).join(""), M + 6, y);
      }
      y += lineH(9.5);
      if (ref.note) paragraph(`Yang disukai: ${ref.note}`, 8.5, C.muted, CW - 6, M + 6);
      y += 2.5;
    });
  } else {
    paragraph("Belum ada URL referensi yang ditambahkan.", 9.5);
  }

  y += 5;
  ensure(16);
  heading("Deskripsi & Catatan Kebutuhan", 14);
  paragraph(data.notes || "Belum ada deskripsi tambahan dari klien.", 9.5, data.notes ? C.ink : C.muted);

  // Kotak Langkah Selanjutnya
  y += 7;
  const steps = [
    `Kirim file PDF ini ke WhatsApp Bisnis resmi KaryaKita ${OFFICIAL_WA.display} (wa.me/${OFFICIAL_WA.number}) untuk konsultasi & penawaran final gratis.`,
    `Pengerjaan transparan berbasis akad syariah: DP 50% via BSI ${OFFICIAL_BANK.accountNo} a.n. ${OFFICIAL_BANK.accountHolder}, pelunasan setelah pratinjau selesai.`,
    "Seluruh paket Website & Sistem KaryaKita WebTech dilengkapi Garansi Teknis 1 Tahun (respons 1x24 Jam Kerja).",
  ];
  font(9.5, "normal", C.ink);
  const stepLines = steps.map((s) => wrap(s, CW - 22));
  const boxH = 16 + stepLines.reduce((s, l) => s + l.length * lineH(9.5) + 2.2, 0) + 9;
  ensure(boxH);
  const boxTop = y;
  doc.setFillColor(C.mint);
  doc.roundedRect(M, boxTop, CW, boxH, 2.5, 2.5, "F");
  doc.setFillColor(C.emerald);
  doc.rect(M, boxTop, 1.4, boxH, "F");
  font(12, "bold", C.emerald);
  doc.text("Langkah Selanjutnya — Wujudkan Konsep Ini", M + 8, boxTop + 9);
  let sy = boxTop + 16;
  stepLines.forEach((lines, i) => {
    doc.setFillColor(C.emerald);
    doc.circle(M + 10, sy - 1.2, 2.3, "F");
    font(8, "bold", C.white);
    doc.text(String(i + 1), M + 10, sy - 0.1, { align: "center" });
    font(9.5, "normal", C.ink);
    doc.text(lines, M + 15, sy);
    sy += lines.length * lineH(9.5) + 2.2;
  });
  font(9, "bold", C.emerald);
  doc.textWithLink(`Chat sekarang: wa.me/${OFFICIAL_WA.number}`, M + 15, sy + 2.2, { url: `https://wa.me/${OFFICIAL_WA.number}` });
  y = boxTop + boxH;

  /* ─────────────── Footer setiap halaman ─────────────── */
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setDrawColor(C.line);
    doc.setLineWidth(0.3);
    doc.line(M, 284, PAGE_W - M, 284);
    font(8.5, "normal", C.muted);
    doc.text(`KaryaKita AI & Venture Studio · ${SITE_URL}`, M, 289.5);
    doc.text(`Halaman ${p} dari ${total}`, PAGE_W - M, 289.5, { align: "right" });
  }
  return doc;
}
