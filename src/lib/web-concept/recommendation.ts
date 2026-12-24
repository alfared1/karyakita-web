// Mesin rekomendasi paket untuk Studio Konsep Web (/konsep-web).
// Fungsi murni: harga selalu diambil dari src/data/pricing.ts.

import {
  computeBundleQuote,
  ENTERPRISE_PRICE_RANGE,
  ENTERPRISE_PRICE_SHORT,
  formatRupiah,
  getPackage,
  type BundleQuote,
  type BundleSelection,
} from "@/data/pricing";
import {
  CUSTOM_PRESET_ID,
  conceptAddons,
  getArchetype,
  getPreset,
  headingFonts,
  heroLayouts,
  type AddonId,
  type ArchetypeId,
  type HeadingFont,
  type HeroLayout,
  type SectionId,
} from "@/data/webConceptPresets";
import { activeDualBlueprint, dualBlueprintFlow, type DualBlueprintId } from "@/data/webConceptDualPortal";
import {
  activeAppModules,
  archetypeUsesHero,
  availableSectionIds,
  getAppModule,
  moduleLabel,
  type AppModuleState,
} from "@/data/webConceptShells";
import type { StyleId } from "@/data/webConceptStyles";
import { styleLabel } from "./previewTokens";

export interface WebConceptState {
  /** Lapisan 1: Bidang Usaha. */
  presetId: string;
  /** Nama bidang yang diketik klien untuk preset kustom. */
  customField: string;
  businessName: string;
  tagline: string;
  city: string;
  waNumber: string;
  archetypeId: ArchetypeId;
  /** Lapisan 2: Gaya Tampilan. */
  styleId: StyleId;
  customColor: string | null;
  heroLayout: HeroLayout;
  /** Gaya huruf judul pilihan klien; null = ikuti gaya tampilan. */
  headingFont: HeadingFont | null;
  /** Teks hero kustom; kosong = teks contoh sesuai bidang. */
  heroTitle: string;
  heroSubtitle: string;
  /** Label tombol utama hero; kosong = label bawaan. */
  ctaLabel: string;
  /** Urutan & status seluruh modul halaman (semua bebas diatur). */
  sections: { id: SectionId; enabled: boolean }[];
  addons: AddonId[];
  /** Urutan & status modul aplikasi (khusus tipe Web App & Dashboard). */
  appModules: AppModuleState;
  /** 1–3 website referensi pilihan klien. */
  references: ConceptReference[];
  /** Deskripsi konsep detail dari klien. */
  conceptNotes: string;
  /** Blueprint alur kerja Dual-Portal pilihan manual; null = otomatis dari bidang usaha. */
  dualBlueprint: DualBlueprintId | null;
}

export interface ConceptReference {
  url: string;
  note: string;
}

export const MAX_REFERENCES = 3;
export const REFERENCE_URL_MAX = 200;
export const REFERENCE_NOTE_MAX = 120;
export const CONCEPT_NOTES_MAX = 1500;

/** Lengkapi alamat tanpa skema, mis. "contoh.com" → "https://contoh.com". */
export function normalizeReferenceUrl(raw: string): string {
  const value = raw.trim().replace(/\s+/g, "");
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  return `https://${value.replace(/^[a-z]+:\/*/i, "")}`;
}

/** URL aman untuk dijadikan tautan (hanya http/https). */
export function safeReferenceHref(raw: string): string | null {
  const normalized = normalizeReferenceUrl(raw);
  if (!normalized) return null;
  try {
    const url = new URL(normalized);
    if ((url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".")) return url.href;
  } catch {
    return null;
  }
  return null;
}

/** Referensi yang terisi (alamatnya tidak kosong). */
export function filledReferences(state: WebConceptState): ConceptReference[] {
  return state.references
    .map((r) => ({ url: normalizeReferenceUrl(r.url), note: r.note.trim() }))
    .filter((r) => r.url);
}

/** Modul yang aktif untuk tipe website saat ini (sesuai urutan). */
export function activeSectionIds(state: WebConceptState): SectionId[] {
  const available = availableSectionIds(state);
  return state.sections.filter((s) => s.enabled && available.includes(s.id)).map((s) => s.id);
}

/** Jumlah modul aktif sesuai tipe (modul dashboard untuk Web App). */
export function activeModuleCount(state: WebConceptState): number {
  return state.archetypeId === "webapp" ? activeAppModules(state.appModules).length : activeSectionIds(state).length;
}

export const ENTERPRISE_PACKAGE_LABEL = `Enterprise Custom Proposal (Mulai ${ENTERPRISE_PRICE_SHORT}+)`;
const ENTERPRISE_PRICE_LABEL = `Mulai ${ENTERPRISE_PRICE_RANGE}`;

export interface WebRecommendation {
  /** id paket di pricing.ts, atau "enterprise". */
  packageId: string;
  packageName: string;
  priceLabel: string;
  isEnterprise: boolean;
  /** Alasan bila paket naik dari tipe website yang dipilih. */
  upgradeReason?: string;
  /** Rincian bundling (null untuk Enterprise). */
  quote: BundleQuote | null;
  /** Add-on lintas layanan yang ikut dihitung. */
  bundledAddonNames: string[];
  sla: string;
  warranty: string;
  notes: string[];
}

const TIER_RANK: Record<string, number> = {
  "web-landing": 0,
  "web-company": 1,
  "web-app": 2,
  enterprise: 3,
};

const ARCHETYPE_BASE: Record<ArchetypeId, string> = {
  landing: "web-landing",
  company: "web-company",
  portal: "web-company",
  webapp: "web-app",
  enterprise: "enterprise",
  dualportal: "web-app",
};

export function calculateWebRecommendation(state: WebConceptState): WebRecommendation {
  const has = (id: AddonId) => state.addons.includes(id);

  let packageId = ARCHETYPE_BASE[state.archetypeId];
  let upgradeReason: string | undefined;

  if (has("login") && TIER_RANK[packageId] < TIER_RANK["web-app"]) {
    packageId = "web-app";
    upgradeReason =
      "Fitur login & dashboard data internal membutuhkan paket Custom Web App & Dashboard.";
  } else if (has("cms") && TIER_RANK[packageId] < TIER_RANK["web-company"]) {
    packageId = "web-company";
    upgradeReason =
      "Halaman admin untuk ubah konten sendiri (CMS) tersedia mulai paket Modern Corporate Website.";
  }

  const bundled = conceptAddons.filter((a) => a.bundlePackageId && has(a.id));
  const bundledAddonNames = bundled.map((a) => getPackage(a.bundlePackageId!)?.name ?? a.label);
  const notes: string[] = [];

  if (packageId === "enterprise") {
    if (bundledAddonNames.length) {
      notes.push(`${bundledAddonNames.join(" & ")} dirangkum dalam proposal Enterprise.`);
    }
    notes.push(
      "Termasuk katalog besar dengan pencarian & filter, routing multi-admin WhatsApp, artikel SEO, dan pelatihan tim."
    );
    return {
      packageId,
      packageName: "Enterprise & Custom Corporate Proposal",
      priceLabel: ENTERPRISE_PRICE_LABEL,
      isEnterprise: true,
      upgradeReason,
      quote: null,
      bundledAddonNames,
      sla: "Jadwal disusun sesuai ruang lingkup proposal",
      warranty: "Garansi Teknis 1 Tahun",
      notes,
    };
  }

  const pkg = getPackage(packageId)!;
  const selection: BundleSelection = { webtech: [packageId] };
  for (const addon of bundled) {
    const extra = getPackage(addon.bundlePackageId!);
    if (!extra) continue;
    selection[extra.unitId] = [...(selection[extra.unitId] ?? []), extra.id];
  }
  const quote = computeBundleQuote(selection);

  if (state.archetypeId === "portal") {
    notes.push(
      "Acuan portal lembaga Rp5.100.000 – Rp7.900.000: dimulai dari Corporate Website, naik ke Web App bila butuh login atau dashboard."
    );
  }
  if (state.archetypeId === "dualportal") {
    notes.push(
      `Dual-Portal Blueprint ${activeDualBlueprint(state).name}: website publik + Hub internal (alur ${dualBlueprintFlow(activeDualBlueprint(state))}, QRIS dinamis ber-RBAC & audit log) dalam paket Custom Web App & Dashboard, termasuk domain Hostinger tahun pertama. Skala multi-cabang dapat naik ke Enterprise Custom.`
    );
  }
  if (packageId === "web-app") {
    notes.push(
      "Butuh cepat? Opsi Fast-Track Rp9.200.000 (14–16 hari kerja) atau Rp11.800.000 (17–20 hari kerja)."
    );
  }
  if (has("domain")) {
    notes.push(
      packageId === "web-landing"
        ? "Paket Landing Page belum termasuk domain; registrasi domain & email bisnis mengikuti tarif registrar."
        : "Domain resmi tahun pertama & email bisnis sudah termasuk dalam paket."
    );
  }
  if (has("multiwa")) {
    notes.push("Routing 2–3 admin WhatsApp dikonfigurasi pada tombol kontak website.");
  }
  if (quote.discountRate > 0) {
    notes.push(
      `Diskon bundling ${Math.round(quote.discountRate * 100)}% berlaku karena konsep mencakup ${quote.count} layanan KaryaKita.`
    );
  }

  return {
    packageId,
    packageName: pkg.name,
    priceLabel: `${pkg.startingFrom ? "Mulai " : ""}${formatRupiah(quote.finalIdr)}`,
    isEnterprise: false,
    upgradeReason,
    quote,
    bundledAddonNames,
    sla: pkg.sla.split("·")[0].trim(),
    warranty: "Garansi Teknis 1 Tahun",
    notes,
  };
}

// ── Ringkasan konsep (WhatsApp, /kontak, salin) ──────────────────────────────

export function conceptFieldLabel(state: WebConceptState): string {
  if (state.presetId === CUSTOM_PRESET_ID) {
    return state.customField.trim() || "Bidang lainnya";
  }
  return getPreset(state.presetId).label;
}

/** Daftar modul yang tampil di prototype, memakai label sesuai tipe website. */
export function conceptModuleList(state: WebConceptState): string[] {
  if (state.archetypeId === "webapp") {
    return activeAppModules(state.appModules).map((id) => getAppModule(id).label);
  }
  return activeSectionIds(state).map((id) => moduleLabel(state, id));
}

/** Batas aman ringkasan yang dikirim lewat tautan (WhatsApp & /kontak). */
export const LINK_BRIEF_MAX = 3600;

/**
 * Ringkasan konsep lengkap. Dengan `maxLength`, deskripsi detail dipangkas agar tautan
 * WhatsApp / /kontak tetap aman; versi salin selalu lengkap.
 */
export function buildConceptBrief(
  state: WebConceptState,
  rec: WebRecommendation,
  { maxLength }: { maxLength?: number } = {}
): string {
  const preset = getPreset(state.presetId);
  const hero = heroLayouts.find((h) => h.id === state.heroLayout)!;
  const sectionList = conceptModuleList(state);
  const isApp = state.archetypeId === "webapp";
  const usesHero = archetypeUsesHero(state.archetypeId) && activeSectionIds(state).includes("hero");
  const archetype = getArchetype(state.archetypeId);
  const references = filledReferences(state);
  const notes = state.conceptNotes.trim();
  const addons = conceptAddons.filter((a) => state.addons.includes(a.id)).map((a) => a.label);

  const price = rec.quote && rec.quote.discountRate > 0
    ? `${rec.priceLabel} (normal ${formatRupiah(rec.quote.normalIdr)}, hemat ${formatRupiah(rec.quote.savingsIdr)})`
    : rec.priceLabel;

  const lines = [
    `KONSEP WEBSITE: ${state.businessName.trim() || preset.sampleName}`,
    `Bidang Usaha: ${conceptFieldLabel(state)}`,
    `Gaya Tampilan: ${styleLabel(state)}`,
    `Kota/Wilayah: ${state.city.trim() || "-"}`,
    state.tagline.trim() ? `Tagline: ${state.tagline.trim()}` : null,
    `Tipe Website: ${archetype.briefName ?? archetype.name}`,
    state.archetypeId === "dualportal"
      ? `Blueprint Alur Kerja: ${activeDualBlueprint(state).name} (${dualBlueprintFlow(activeDualBlueprint(state))})`
      : null,
    state.archetypeId === "dualportal"
      ? `Modul Hub Internal: ${activeDualBlueprint(state).hubModules.map((m) => m.split(" (")[0]).join("; ")}`
      : null,
    state.customColor ? `Warna Utama Kustom: ${state.customColor.toUpperCase()}` : null,
    state.headingFont ? `Gaya Huruf Judul: ${headingFonts.find((f) => f.id === state.headingFont)!.label}` : null,
    usesHero ? `Gaya Hero: ${hero.label}` : null,
    usesHero && state.heroTitle.trim() ? `Judul Hero: ${state.heroTitle.trim()}` : null,
    usesHero && state.heroSubtitle.trim() ? `Subjudul Hero: ${state.heroSubtitle.trim()}` : null,
    usesHero && state.ctaLabel.trim() ? `Tombol Utama: ${state.ctaLabel.trim()}` : null,
    `${isApp ? "Modul Dashboard Aktif" : "Modul Aktif"} (${sectionList.length}): ${
      sectionList.length ? sectionList.map((s, i) => `${i + 1}. ${s}`).join("; ") : "belum ada modul aktif"
    }`,
    `Fitur Tambahan: ${addons.length ? addons.join("; ") : "-"}`,
    `Estimasi Paket: ${rec.packageName}${
      rec.bundledAddonNames.length ? ` + ${rec.bundledAddonNames.join(" + ")}` : ""
    }`,
    `Estimasi Harga: ${price}`,
    `Estimasi Waktu: ${rec.sla}`,
    rec.warranty,
    references.length
      ? ["Website Referensi:", ...references.map((r, i) => `${i + 1}. ${r.url}${r.note ? ` — Disukai: ${r.note}` : ""}`)].join("\n")
      : null,
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");

  if (!notes) return lines;
  const heading = "Deskripsi Konsep Detail:";
  const full = `${lines}\n${heading}\n${notes}`;
  if (!maxLength || full.length <= maxLength) return full;
  const suffix = "… (deskripsi dipotong karena batas panjang pesan; sisanya bisa dikirim langsung di chat)";
  const room = maxLength - lines.length - heading.length - suffix.length - 2;
  return room > 40 ? `${lines}\n${heading}\n${notes.slice(0, room).trimEnd()}${suffix}` : lines;
}

export function conceptPackageParam(rec: WebRecommendation): string {
  if (rec.isEnterprise) return ENTERPRISE_PACKAGE_LABEL;
  return rec.bundledAddonNames.length
    ? `${rec.packageName} + ${rec.bundledAddonNames.join(" + ")} (${rec.priceLabel})`
    : `${rec.packageName} (${rec.priceLabel})`;
}

export function conceptKontakHref(state: WebConceptState, rec: WebRecommendation): string {
  const params = new URLSearchParams({
    service: rec.isEnterprise ? "Enterprise" : "WebTech",
    package: conceptPackageParam(rec),
    notes: buildConceptBrief(state, rec, { maxLength: LINK_BRIEF_MAX }),
  });
  return `/kontak?${params.toString()}`;
}

export function conceptWhatsappText(state: WebConceptState, rec: WebRecommendation): string {
  return [
    "Assalamu'alaikum Tim KaryaKita, berikut konsep website yang saya rancang di Studio Konsep Web:",
    "",
    buildConceptBrief(state, rec, { maxLength: LINK_BRIEF_MAX }),
    "",
    "Mohon dijadwalkan konsultasi untuk membahas konsep ini. Terima kasih.",
  ].join("\n");
}
