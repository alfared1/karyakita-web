// Mesin rekomendasi paket untuk Studio Konsep Web (/konsep-web).
// Fungsi murni: harga selalu diambil dari src/data/pricing.ts.

import {
  computeBundleQuote,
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
  getSectionModule,
  getTheme,
  heroLayouts,
  type AddonId,
  type ArchetypeId,
  type HeroLayout,
  type SectionId,
  type ThemeId,
} from "@/data/webConceptPresets";
import {
  APP_SUMMARY_LABEL,
  LOCKED_SHELL_MODULES,
  SHELL_FIXED_SECTIONS,
  appModules,
  shellSectionLabel,
  type AppModuleId,
} from "@/data/webConceptShells";

export interface WebConceptState {
  presetId: string;
  /** Nama bidang yang diketik klien untuk preset kustom. */
  customField: string;
  businessName: string;
  tagline: string;
  city: string;
  waNumber: string;
  archetypeId: ArchetypeId;
  themeId: ThemeId;
  customColor: string | null;
  heroLayout: HeroLayout;
  /** Urutan & status modul yang bisa diatur (header & hero selalu aktif). */
  sections: { id: SectionId; enabled: boolean }[];
  addons: AddonId[];
  /** Modul aplikasi yang aktif (khusus tipe Web App & Dashboard). */
  appModules: AppModuleId[];
}

export const ENTERPRISE_PACKAGE_LABEL = "Enterprise Custom Proposal (Mulai Rp12 Jt+)";
const ENTERPRISE_PRICE_LABEL = "Mulai Rp12.000.000 – Rp25.000.000+";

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
      "Acuan portal lembaga Rp4.000.000 – Rp6.000.000: dimulai dari Corporate Website, naik ke Web App bila butuh login atau dashboard."
    );
  }
  if (packageId === "web-app") {
    notes.push(
      "Butuh cepat? Opsi Fast-Track Rp7.500.000 (14–16 hari kerja) atau Rp9.500.000 (17–20 hari kerja)."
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
    return [APP_SUMMARY_LABEL, ...appModules.filter((m) => state.appModules.includes(m.id)).map((m) => m.label)];
  }
  const fixed = SHELL_FIXED_SECTIONS[state.archetypeId] ?? [];
  const enabled = state.sections
    .filter((s) => s.enabled && !fixed.includes(s.id))
    .map((s) => shellSectionLabel(state.archetypeId, s.id, getSectionModule(s.id).label));
  return [...LOCKED_SHELL_MODULES[state.archetypeId], ...enabled];
}

export function buildConceptBrief(state: WebConceptState, rec: WebRecommendation): string {
  const preset = getPreset(state.presetId);
  const theme = getTheme(state.themeId);
  const hero = heroLayouts.find((h) => h.id === state.heroLayout)!;
  const sectionList = conceptModuleList(state);
  const isApp = state.archetypeId === "webapp";
  const usesHero = ["landing", "company", "portal"].includes(state.archetypeId);
  const addons = conceptAddons.filter((a) => state.addons.includes(a.id)).map((a) => a.label);

  const price = rec.quote && rec.quote.discountRate > 0
    ? `${rec.priceLabel} (normal ${formatRupiah(rec.quote.normalIdr)}, hemat ${formatRupiah(rec.quote.savingsIdr)})`
    : rec.priceLabel;

  return [
    `KONSEP WEBSITE: ${state.businessName.trim() || preset.sampleName}`,
    `Bidang: ${conceptFieldLabel(state)}`,
    `Kota/Wilayah: ${state.city.trim() || "-"}`,
    state.tagline.trim() ? `Tagline: ${state.tagline.trim()}` : null,
    `Tipe Website: ${getArchetype(state.archetypeId).name}`,
    `Tema Warna: ${theme.name}${state.customColor ? ` (warna utama ${state.customColor.toUpperCase()})` : ""}`,
    usesHero ? `Gaya Hero: ${hero.label}` : null,
    `${isApp ? "Modul Dashboard" : "Seksi Terpilih"}: ${sectionList.map((s, i) => `${i + 1}. ${s}`).join("; ")}`,
    `Fitur Tambahan: ${addons.length ? addons.join("; ") : "-"}`,
    `Estimasi Paket: ${rec.packageName}${
      rec.bundledAddonNames.length ? ` + ${rec.bundledAddonNames.join(" + ")}` : ""
    }`,
    `Estimasi Harga: ${price}`,
    `Estimasi Waktu: ${rec.sla}`,
    rec.warranty,
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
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
    notes: buildConceptBrief(state, rec),
  });
  return `/kontak?${params.toString()}`;
}

export function conceptWhatsappText(state: WebConceptState, rec: WebRecommendation): string {
  return [
    "Assalamu'alaikum Tim KaryaKita, berikut konsep website yang saya rancang di Studio Konsep Web:",
    "",
    buildConceptBrief(state, rec),
    "",
    "Mohon dijadwalkan konsultasi untuk membahas konsep ini. Terima kasih.",
  ].join("\n");
}
