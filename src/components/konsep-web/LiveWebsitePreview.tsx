"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  ChevronDown,
  CircleCheck,
  Clock,
  Image as ImageIcon,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import {
  CUSTOM_PRESET_ID,
  fillText,
  getPreset,
  getSectionModule,
  type ConceptTextContext,
  type SectionId,
} from "@/data/webConceptPresets";
import type { WebConceptState } from "@/lib/web-concept/recommendation";
import { FALLBACK_ICON, PRESET_ICONS, dm } from "./shared";

interface LiveWebsitePreviewProps {
  state: WebConceptState;
  desktop: boolean;
  logoUrl: string | null;
  onNavigate: (id: SectionId) => void;
  onNotify: (message: string) => void;
}

const ADVANTAGE_ICONS = [ShieldCheck, Zap, Award];

export function previewContext(state: WebConceptState): ConceptTextContext {
  const preset = getPreset(state.presetId);
  const bidang =
    state.presetId === CUSTOM_PRESET_ID
      ? state.customField.trim() || "usaha Anda"
      : preset.short.toLowerCase();
  return {
    nama: state.businessName.trim() || preset.sampleName,
    kota: state.city.trim() || preset.sampleCity,
    bidang,
  };
}

function formatWa(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 9 ? raw.trim() : "0812-3456-7890";
}

function PreviewLogo({ url, name, size }: { url: string | null; name: string; size: number }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={`Logo ${name}`}
        width={size}
        height={size}
        className="kw-btn object-contain bg-white shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="kw-primary kw-btn shrink-0 flex items-center justify-center font-bold"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase() || "K"}
    </span>
  );
}

function PrimaryButton({ d, onClick, children }: { d: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`kw-primary kw-btn font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${dm(
        d,
        "px-5 h-11 text-sm",
        "px-4 h-10 text-[13px]"
      )}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({ d, onClick, children }: { d: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`kw-outline kw-btn font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${dm(
        d,
        "px-5 h-11 text-sm",
        "px-4 h-10 text-[13px]"
      )}`}
    >
      {children}
    </button>
  );
}

function SectionTitle({ d, eyebrow, title }: { d: boolean; eyebrow: string; title: string }) {
  return (
    <div className={dm(d, "mb-6", "mb-4")}>
      <p className="kw-accent-text text-[11px] font-bold uppercase tracking-[0.12em]">{eyebrow}</p>
      <h2 className={`kw-head font-bold mt-1 ${dm(d, "text-[28px] leading-tight", "text-xl leading-snug")}`}>
        {title}
      </h2>
    </div>
  );
}

export function LiveWebsitePreview({
  state,
  desktop: d,
  logoUrl,
  onNavigate,
  onNotify,
}: LiveWebsitePreviewProps) {
  const preset = getPreset(state.presetId);
  const ctx = previewContext(state);
  const t = (text: string) => fillText(text, ctx);
  const Icon = PRESET_ICONS[preset.icon] ?? FALLBACK_ICON;
  const tagline = state.tagline.trim() || preset.sampleTagline;
  const wa = formatWa(state.waNumber);
  const multiAdmin = state.addons.includes("multiwa");
  const isEnterprise = state.archetypeId === "enterprise";

  const enabled = state.sections.filter((s) => s.enabled).map((s) => s.id);
  const navItems = enabled
    .map((id) => getSectionModule(id))
    .filter((m) => m.navLabel)
    .slice(0, 5);

  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = ["Semua", ...Array.from(new Set(preset.items.map((i) => t(i.category))))];
  const activeCategory = categories.includes(category) ? category : "Semua";
  const filteredItems = preset.items.filter((i) => {
    const name = t(i.name).toLowerCase();
    const matchesQuery = !query.trim() || name.includes(query.trim().toLowerCase());
    const matchesCategory = activeCategory === "Semua" || t(i.category) === activeCategory;
    return matchesQuery && matchesCategory;
  });

  const waClick = (who = "admin") =>
    onNotify(`Di website asli, tombol ini membuka WhatsApp ${who} di nomor ${wa}.`);

  const pad = dm(d, "px-12 py-14", "px-5 py-9");
  const secondaryTarget: SectionId = enabled.includes("catalog") ? "catalog" : enabled[0] ?? "hero";

  // ── Hero ──────────────────────────────────────────────────────────────────
  const heroBadge = (
    <span className="kw-accent-soft inline-flex items-center gap-1.5 px-3 py-1 kw-btn text-[11px] font-semibold">
      <Icon className="w-3.5 h-3.5" />
      {tagline}
    </span>
  );
  const heroTitle = (
    <h1 className={`kw-head font-bold ${dm(d, "text-[44px] leading-[1.08]", "text-[26px] leading-[1.15]")}`}>
      {t(preset.heroTitle)}
    </h1>
  );
  const heroSub = (
    <p className={`kw-muted leading-relaxed ${dm(d, "text-base mt-4", "text-[13px] mt-3")}`}>
      {t(preset.heroSubtitle)}
    </p>
  );
  const heroCtas = (
    <div className={`flex flex-wrap gap-2.5 ${dm(d, "mt-7", "mt-5")}`}>
      <PrimaryButton d={d} onClick={() => waClick()}>
        <MessageCircle className="w-4 h-4" />
        {preset.primaryCta}
      </PrimaryButton>
      <SecondaryButton d={d} onClick={() => onNavigate(secondaryTarget)}>{preset.secondaryCta}</SecondaryButton>
    </div>
  );
  const featured = preset.items[0];

  const heroVisual = (
    <div className={`kw-grad kw-card relative overflow-hidden ${dm(d, "h-[340px]", "h-[200px] mt-6")}`}>
      <Icon className={`absolute opacity-15 ${dm(d, "w-56 h-56 -right-8 -top-6", "w-36 h-36 -right-6 -top-4")}`} />
      <div className={`absolute kw-surface kw-text kw-card shadow-xl ${dm(d, "left-6 bottom-6 right-16 p-5", "left-4 bottom-4 right-10 p-3.5")}`}>
        <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(featured.label)}</p>
        <p className={`font-semibold ${dm(d, "text-base mt-1", "text-[13px] mt-0.5")}`}>{t(featured.name)}</p>
        <p className={`kw-primary-text font-bold tabular-nums ${dm(d, "text-lg mt-1", "text-sm mt-0.5")}`}>
          {featured.price}
        </p>
      </div>
    </div>
  );

  const renderHero = () => {
    if (state.heroLayout === "centered") {
      return (
        <section data-kw-section="hero" className={`kw-grad-soft text-center ${dm(d, "px-16 py-20", "px-5 py-12")}`}>
          <div className={dm(d, "max-w-3xl mx-auto", "")}>
            {heroBadge}
            <div className={dm(d, "mt-5", "mt-4")}>{heroTitle}</div>
            {heroSub}
            <div className="flex justify-center">{heroCtas}</div>
          </div>
          <div className={`grid gap-3 ${dm(d, "grid-cols-3 mt-12 max-w-4xl mx-auto", "grid-cols-1 mt-8")}`}>
            {preset.items.slice(0, d ? 3 : 2).map((it) => (
              <div key={it.name} className="kw-surface kw-card border kw-border p-4 text-left">
                <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(it.category)}</p>
                <p className="font-semibold text-sm mt-1">{t(it.name)}</p>
                <p className="kw-primary-text text-sm font-bold tabular-nums mt-1">{it.price}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (state.heroLayout === "bento") {
      return (
        <section data-kw-section="hero" className={dm(d, "px-12 pt-10 pb-12", "px-4 pt-5 pb-8")}>
          <div className={`grid gap-3 ${dm(d, "grid-cols-4 grid-rows-2", "grid-cols-2")}`}>
            <div className={`kw-surface kw-card border kw-border ${dm(d, "col-span-2 row-span-2 p-9", "col-span-2 p-5")}`}>
              {heroBadge}
              <div className={dm(d, "mt-5", "mt-3")}>{heroTitle}</div>
              {heroSub}
              {heroCtas}
            </div>
            {preset.stats.slice(0, 2).map(([value, label]) => (
              <div key={label} className="kw-grad kw-card p-5 flex flex-col justify-end min-h-[120px]">
                <p className={`kw-head font-bold tabular-nums ${dm(d, "text-3xl", "text-xl")}`}>{value}</p>
                <p className="text-xs opacity-85 mt-1">{label}</p>
              </div>
            ))}
            <div className={`kw-soft kw-card p-5 ${dm(d, "col-span-2", "col-span-2")}`}>
              <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(featured.label)}</p>
              <div className="flex items-center justify-between gap-3 mt-1">
                <p className="font-semibold text-sm">{t(featured.name)}</p>
                <p className="kw-primary-text font-bold text-sm tabular-nums whitespace-nowrap">{featured.price}</p>
              </div>
              <p className="kw-muted text-xs mt-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {preset.hours}
              </p>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section data-kw-section="hero" className={dm(d, "px-12 py-16", "px-5 py-9")}>
        <div className={dm(d, "grid grid-cols-2 gap-12 items-center", "")}>
          <div>
            {heroBadge}
            <div className={dm(d, "mt-5", "mt-4")}>{heroTitle}</div>
            {heroSub}
            {heroCtas}
          </div>
          {heroVisual}
        </div>
      </section>
    );
  };

  // ── Seksi modular ─────────────────────────────────────────────────────────
  const renderSection = (id: SectionId, index: number) => {
    const alt = index % 2 === 1 ? "kw-surface" : "";
    switch (id) {
      case "stats":
        return (
          <section key={id} data-kw-section={id} className={`${dm(d, "px-12 py-10", "px-5 py-7")} ${alt}`}>
            <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-3")}`}>
              {preset.stats.map(([value, label]) => (
                <div key={label} className={`kw-card border kw-border text-center ${dm(d, "p-6", "p-2.5")} ${alt ? "kw-bg" : "kw-surface"}`}>
                  <p className={`kw-head kw-primary-text font-bold tabular-nums ${dm(d, "text-3xl", "text-base")}`}>{value}</p>
                  <p className={`kw-muted mt-1 ${dm(d, "text-sm", "text-[10px] leading-tight")}`}>{label}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case "about":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <div className={dm(d, "grid grid-cols-2 gap-12 items-center", "")}>
              <div className={`kw-grad-soft kw-card flex items-center justify-center ${dm(d, "h-72", "h-40 mb-5")}`}>
                <Icon className={`kw-primary-text ${dm(d, "w-20 h-20", "w-12 h-12")}`} />
              </div>
              <div>
                <SectionTitle d={d} eyebrow="Tentang Kami" title={`Mengenal ${ctx.nama}`} />
                <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px]", "text-[13px]")}`}>{t(preset.about)}</p>
                <ul className="mt-4 space-y-2">
                  {preset.advantages.map(([title]) => (
                    <li key={title} className="flex items-center gap-2 text-sm font-medium">
                      <CircleCheck className="w-4 h-4 kw-primary-text shrink-0" /> {title}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );

      case "catalog":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Pilihan Kami" title={t(preset.catalogTitle)} />
            <div className={`flex gap-2.5 ${dm(d, "items-center justify-between", "flex-col")}`}>
              <label className={`kw-input kw-btn flex items-center gap-2 px-3 h-10 ${dm(d, "w-72", "w-full")}`}>
                <Search className="w-4 h-4 kw-muted shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari di katalog…"
                  aria-label="Cari di katalog prototype"
                  className="bg-transparent outline-none text-sm w-full min-w-0"
                />
              </label>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`shrink-0 kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${
                      activeCategory === c ? "kw-primary border-transparent" : "kw-border kw-surface"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            {isEnterprise && (
              <p className="kw-muted text-xs mt-3 tabular-nums">
                Menampilkan {filteredItems.length} dari 500+ produk · contoh tampilan katalog besar
              </p>
            )}
            <div className={`grid gap-3 mt-5 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
              {filteredItems.map((it) => (
                <article key={it.name} className={`kw-card border kw-border overflow-hidden flex flex-col ${alt ? "kw-bg" : "kw-surface"}`}>
                  <div className={`kw-grad-soft relative flex items-center justify-center ${dm(d, "h-32", "h-20")}`}>
                    <Icon className={`kw-primary-text opacity-70 ${dm(d, "w-10 h-10", "w-7 h-7")}`} />
                    <span className="absolute top-2 left-2 kw-primary kw-btn px-2 py-0.5 text-[9px] font-bold">
                      {t(it.label)}
                    </span>
                  </div>
                  <div className={`flex-1 flex flex-col ${dm(d, "p-4", "p-2.5")}`}>
                    <p className="kw-muted text-[10px] uppercase tracking-wider font-semibold">{t(it.category)}</p>
                    <p className={`font-semibold leading-snug mt-0.5 ${dm(d, "text-sm", "text-xs")}`}>{t(it.name)}</p>
                    <p className={`kw-primary-text font-bold tabular-nums mt-auto pt-2 ${dm(d, "text-sm", "text-xs")}`}>{it.price}</p>
                    <button
                      type="button"
                      onClick={() => waClick()}
                      className={`kw-soft kw-primary-text kw-btn font-semibold mt-2 cursor-pointer ${dm(d, "h-9 text-xs", "h-8 text-[11px]")}`}
                    >
                      Tanya via WA
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {filteredItems.length === 0 && (
              <p className="kw-muted text-sm text-center py-8">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;. Coba kata kunci lain.
              </p>
            )}
          </section>
        );

      case "advantages":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Kenapa Memilih Kami" title={`Keunggulan ${ctx.nama}`} />
            <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
              {preset.advantages.map(([title, desc], i) => {
                const AdvIcon = ADVANTAGE_ICONS[i % ADVANTAGE_ICONS.length];
                return (
                  <div key={title} className={`kw-card border kw-border ${dm(d, "p-6", "p-4")} ${alt ? "kw-bg" : "kw-surface"}`}>
                    <span className="kw-soft kw-primary-text kw-btn w-10 h-10 flex items-center justify-center">
                      <AdvIcon className="w-5 h-5" />
                    </span>
                    <p className="font-semibold mt-3">{title}</p>
                    <p className="kw-muted text-[13px] leading-relaxed mt-1">{t(desc)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case "steps":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Mudah & Cepat" title="Cara Pesan dalam 3 Langkah" />
            <ol className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
              {preset.steps.map(([title, desc], i) => (
                <li key={title} className={`kw-card border kw-border flex gap-3 ${dm(d, "p-6 flex-col", "p-4")} ${alt ? "kw-bg" : "kw-surface"}`}>
                  <span className="kw-primary kw-btn w-9 h-9 shrink-0 flex items-center justify-center font-bold text-sm tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="kw-muted text-[13px] leading-relaxed mt-1">{t(desc)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );

      case "gallery":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Dokumentasi" title="Galeri Kegiatan & Proyek" />
            <div className={`grid gap-3 ${dm(d, "grid-cols-4", "grid-cols-2")}`}>
              {preset.gallery.map((caption, i) => (
                <figure
                  key={caption}
                  className={`kw-card overflow-hidden relative flex items-end ${i % 2 ? "kw-grad-soft" : "kw-grad"} ${dm(d, "h-44", "h-28")}`}
                >
                  <ImageIcon className="absolute top-3 right-3 w-5 h-5 opacity-50" />
                  <figcaption className={`text-xs font-semibold p-3 ${i % 2 ? "kw-text" : ""}`}>{caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        );

      case "pricing":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Pilihan Paket" title="Daftar Paket & Kisaran Harga" />
            <div className={`grid gap-3 ${dm(d, "grid-cols-3 items-stretch", "grid-cols-1")}`}>
              {preset.tiers.map((tierItem) => (
                <div
                  key={tierItem.name}
                  className={`kw-card border flex flex-col ${dm(d, "p-6", "p-4")} ${
                    tierItem.highlight ? "kw-ring border-transparent" : "kw-border"
                  } ${alt ? "kw-bg" : "kw-surface"}`}
                >
                  {tierItem.highlight && (
                    <span className="kw-accent-soft kw-btn self-start px-2.5 py-0.5 text-[10px] font-bold mb-2">
                      Paling Diminati
                    </span>
                  )}
                  <p className="font-semibold">{tierItem.name}</p>
                  <p className={`kw-head kw-primary-text font-bold tabular-nums mt-1 ${dm(d, "text-2xl", "text-lg")}`}>
                    {tierItem.price}
                  </p>
                  <ul className="mt-3 space-y-1.5 flex-1">
                    {tierItem.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-[13px]">
                        <CircleCheck className="w-4 h-4 kw-primary-text shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => waClick()}
                    className={`kw-btn font-semibold h-10 text-[13px] mt-4 cursor-pointer ${
                      tierItem.highlight ? "kw-primary" : "kw-outline"
                    }`}
                  >
                    Pilih Paket
                  </button>
                </div>
              ))}
            </div>
          </section>
        );

      case "testimonials":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Kata Mereka" title="Testimoni Pelanggan" />
            <div className={`grid gap-3 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
              {preset.testimonials.map(([name, role, quote]) => (
                <blockquote key={name} className={`kw-card border kw-border ${dm(d, "p-6", "p-4")} ${alt ? "kw-bg" : "kw-surface"}`}>
                  <span className="kw-accent-soft kw-btn inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                    Contoh Tampilan
                  </span>
                  <p className={`leading-relaxed mt-3 ${dm(d, "text-[15px]", "text-[13px]")}`}>&ldquo;{t(quote)}&rdquo;</p>
                  <footer className="mt-3 flex items-center gap-2.5">
                    <span className="kw-soft kw-primary-text w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                      {name.charAt(0)}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{name}</span>
                      <span className="block kw-muted text-xs">{role}</span>
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        );

      case "faq":
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Pertanyaan Umum" title="Yang Sering Ditanyakan" />
            <div className={`space-y-2 ${dm(d, "max-w-3xl", "")}`}>
              {preset.faqs.map(([q, a], i) => {
                const open = openFaq === i;
                return (
                  <div key={q} className={`kw-card border kw-border overflow-hidden ${alt ? "kw-bg" : "kw-surface"}`}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full flex items-center justify-between gap-3 text-left px-4 py-3.5 cursor-pointer"
                    >
                      <span className={`font-semibold ${dm(d, "text-sm", "text-[13px]")}`}>{t(q)}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && <p className="kw-muted text-[13px] leading-relaxed px-4 pb-4">{t(a)}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case "location": {
        const admins = multiAdmin ? preset.admins : [`Admin ${ctx.nama}`];
        return (
          <section key={id} data-kw-section={id} className={`${pad} ${alt}`}>
            <SectionTitle d={d} eyebrow="Kunjungi & Hubungi" title="Lokasi & Jam Operasional" />
            <div className={dm(d, "grid grid-cols-2 gap-6", "space-y-4")}>
              <div className={`kw-map kw-card relative ${dm(d, "h-64", "h-36")}`}>
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full kw-primary rounded-full p-2 shadow-lg">
                  <MapPin className="w-5 h-5" />
                </span>
              </div>
              <div className="space-y-3">
                <p className="flex items-start gap-2 text-sm">
                  <MapPin className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" />
                  <span>
                    {ctx.nama}, {ctx.kota}
                  </span>
                </p>
                <p className="flex items-start gap-2 text-sm">
                  <Clock className="w-4 h-4 kw-primary-text shrink-0 mt-0.5" />
                  <span>{preset.hours}</span>
                </p>
                <div className="space-y-2 pt-1">
                  {admins.map((admin) => (
                    <button
                      key={admin}
                      type="button"
                      onClick={() => waClick(admin)}
                      className={`w-full kw-card border kw-border flex items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer ${
                        alt ? "kw-bg" : "kw-surface"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="kw-primary rounded-full w-8 h-8 shrink-0 flex items-center justify-center">
                          <MessageCircle className="w-4 h-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold truncate">{admin}</span>
                          <span className="block kw-muted text-xs tabular-nums">{wa}</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 kw-primary-text shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="kw-root relative flex-1">
      {/* Header & navigasi */}
      <header data-kw-section="header" className="kw-bg border-b kw-border relative z-10">
        <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}>
          <button type="button" onClick={() => onNavigate("hero")} className="flex items-center gap-2.5 min-w-0 cursor-pointer">
            <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
            <span className={`kw-head font-bold truncate ${dm(d, "text-base max-w-[260px]", "text-sm max-w-[170px]")}`}>
              {ctx.nama}
            </span>
          </button>
          {d ? (
            <nav className="flex items-center gap-1">
              {navItems.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onNavigate(m.id)}
                  className="kw-muted hover:opacity-80 px-3 h-9 text-[13px] font-medium cursor-pointer"
                >
                  {m.navLabel}
                </button>
              ))}
              <PrimaryButton d={d} onClick={() => waClick()}>
                <MessageCircle className="w-4 h-4" /> Hubungi
              </PrimaryButton>
            </nav>
          ) : (
            <button
              type="button"
              aria-label={menuOpen ? "Tutup menu prototype" : "Buka menu prototype"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="kw-soft kw-primary-text kw-btn w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
        </div>
        {!d && menuOpen && (
          <nav className="kw-bg border-t kw-border px-4 py-2">
            {navItems.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate(m.id);
                }}
                className="block w-full text-left py-2.5 text-sm font-medium cursor-pointer"
              >
                {m.navLabel}
              </button>
            ))}
            <div className="py-2">
              <PrimaryButton d={d} onClick={() => waClick()}>
                <MessageCircle className="w-4 h-4" /> Hubungi via WhatsApp
              </PrimaryButton>
            </div>
          </nav>
        )}
      </header>

      {renderHero()}
      {enabled.map((id, i) => renderSection(id, i))}

      <footer className={`kw-surface border-t kw-border ${dm(d, "px-12 py-8", "px-5 py-6")}`}>
        <div className={dm(d, "flex items-center justify-between gap-6", "space-y-3")}>
          <div className="flex items-center gap-2.5">
            <PreviewLogo url={logoUrl} name={ctx.nama} size={28} />
            <div>
              <p className="kw-head font-bold text-sm">{ctx.nama}</p>
              <p className="kw-muted text-xs">{tagline}</p>
            </div>
          </div>
          <p className="kw-muted text-[11px]">
            © {new Date().getFullYear()} {ctx.nama} · Prototype konsep dari Studio Konsep Web KaryaKita
          </p>
        </div>
      </footer>
    </div>
  );
}
