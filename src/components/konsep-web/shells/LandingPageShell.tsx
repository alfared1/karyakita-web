"use client";

import React from "react";
import { ArrowRight, CircleCheck, CircleX, MessageCircle, ShieldCheck, Zap } from "lucide-react";
import type { SectionId } from "@/data/webConceptPresets";
import { dm } from "../shared";
import {
  PreviewFooter,
  PreviewLogo,
  SectionTitle,
  ShellHero,
  StandardSection,
  TierCards,
  sectionPad,
  shellBase,
  waNotice,
  type ShellBase,
  type ShellProps,
} from "./previewKit";

/** Shell 1 — Landing Page promosi: 1 halaman, alur konversi, fokus WhatsApp. */
export function LandingPageShell({ state, desktop: d, logoUrl, onNotify, onScrollTo }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t, enabled } = base;
  const wa = (who?: string) => onNotify(waNotice(base, who));
  const offerTarget: SectionId = base.has("pricing") ? "pricing" : base.has("catalog") ? "catalog" : enabled[0] ?? "hero";
  const highlight = preset.tiers.find((tierItem) => tierItem.highlight) ?? preset.tiers[0];

  // Header minimalis: tanpa menu agar pengunjung fokus ke WhatsApp.
  const headerEl = (
      <header key="header" data-kw-section="header" className="kw-bg border-b kw-border">
        <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
            <span className={`kw-head font-bold truncate ${dm(d, "text-base", "text-sm")}`}>{ctx.nama}</span>
          </div>
          <button
            type="button"
            onClick={() => wa()}
            className={`kw-primary kw-btn font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm ${dm(
              d,
              "px-5 h-11 text-sm",
              "px-3.5 h-9 text-xs"
            )}`}
          >
            <MessageCircle className="w-4 h-4" />
            {d ? "Pesan via WhatsApp" : "Pesan via WA"}
          </button>
        </div>
      </header>
  );

  const heroEl = (
    <React.Fragment key="hero">
      <ShellHero
        base={base}
        d={d}
        layout={state.heroLayout}
        badge={
          <span className="kw-accent-soft inline-flex items-center gap-1.5 px-3 py-1 kw-btn text-[11px] font-semibold">
            <Zap className="w-3.5 h-3.5" />
            Paling diminati: {highlight.name}
          </span>
        }
        primary={{ label: "Pesan via WhatsApp", onClick: () => wa() }}
        secondary={{ label: "Lihat Penawaran", onClick: () => onScrollTo(offerTarget) }}
      />

      {/* Jaminan di bawah hero */}
      <div className={`kw-surface border-y kw-border ${dm(d, "px-12 py-4", "px-5 py-3")}`}>
        <div className={`flex flex-wrap items-center gap-x-6 gap-y-1.5 ${dm(d, "justify-center", "")}`}>
          {["Respons cepat via WhatsApp", "Harga jelas di awal", "Bisa konsultasi dulu"].map((g) => (
            <span key={g} className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 kw-primary-text" /> {g}
            </span>
          ))}
        </div>
      </div>
    </React.Fragment>
  );

  // Penutup konversi (bagian dari modul Ajakan Penutup + Tombol WhatsApp Melayang).
  const closingEl = (
      <section key="floatwa" data-kw-section="floatwa" className={`kw-grad text-center ${dm(d, "px-12 py-14", "px-5 py-10")}`}>
        <h2 className={`kw-head font-bold ${dm(d, "text-[30px]", "text-xl")}`}>Siap pesan sekarang?</h2>
        <p className={`opacity-90 mt-2 ${dm(d, "text-[15px]", "text-[13px]")}`}>
          Tim {ctx.nama} siap membantu Anda melalui WhatsApp.
        </p>
        <button
          type="button"
          onClick={() => wa()}
          className={`kw-surface kw-text kw-btn font-semibold inline-flex items-center gap-1.5 mt-5 cursor-pointer ${dm(
            d,
            "px-6 h-12 text-sm",
            "px-5 h-11 text-[13px]"
          )}`}
        >
          <MessageCircle className="w-4 h-4" /> {t(preset.primaryCta)}
        </button>
      </section>
  );

  return (
    <div className="kw-root relative flex-1 flex flex-col">
      {base.blocks.map((id) => {
        if (id === "header") return headerEl;
        if (id === "hero") return heroEl;
        if (id === "floatwa") return closingEl;
        if (id === "form") return null;
        return <LandingSection key={id} id={id} base={base} d={d} alt={enabled.indexOf(id) % 2 === 1} onWa={wa} />;
      })}

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />
      {/* Ruang untuk tombol WhatsApp melayang di bingkai */}
      {base.has("floatwa") && <div aria-hidden="true" className="kw-surface h-16" />}
    </div>
  );
}

function LandingSection({
  id,
  base,
  d,
  alt,
  onWa,
}: {
  id: SectionId;
  base: ShellBase;
  d: boolean;
  alt: boolean;
  onWa: (who?: string) => void;
}) {
  const { preset, ctx, t, Icon } = base;
  const pad = sectionPad(d);
  const bgAlt = alt ? "kw-surface" : "";
  const card = alt ? "kw-bg" : "kw-surface";

  if (id === "advantages") {
    const problems = [
      `Sulit mendapat info ${ctx.bidang} yang jelas dan cepat`,
      "Harus bertanya berulang kali soal harga & ketersediaan",
      "Ragu dengan kualitas sebelum memutuskan memesan",
    ];
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Masalah Umum → Solusi Kami" title={`Kenapa Banyak Pelanggan Beralih ke ${ctx.nama}`} />
        <div className={`grid gap-3 items-stretch ${dm(d, "grid-cols-[1fr_auto_1fr]", "grid-cols-1")}`}>
          <div className={`kw-card border kw-border ${dm(d, "p-6", "p-4")} ${card}`}>
            <p className="text-xs font-bold uppercase tracking-wider kw-muted">Masalah Umum</p>
            <ul className="mt-3 space-y-2.5">
              {problems.map((p) => (
                <li key={p} className="flex items-start gap-2 text-[13px] leading-snug">
                  <CircleX className="w-4 h-4 shrink-0 mt-px text-[#DC2626]" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-center">
            <span className={`kw-primary rounded-full w-9 h-9 flex items-center justify-center ${dm(d, "", "rotate-90")}`}>
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
          <div className={`kw-card ${dm(d, "p-6", "p-4")} kw-soft`}>
            <p className="text-xs font-bold uppercase tracking-wider kw-primary-text">Solusi Kami</p>
            <ul className="mt-3 space-y-2.5">
              {preset.advantages.map(([title, desc]) => (
                <li key={title} className="flex items-start gap-2 text-[13px] leading-snug">
                  <CircleCheck className="w-4 h-4 shrink-0 mt-px kw-primary-text" />
                  <span>
                    <span className="font-semibold">{title}.</span> <span className="kw-muted">{t(desc)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  if (id === "pricing") {
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Penawaran Utama" title="Pilih Paket yang Paling Pas" />
        <TierCards base={base} d={d} alt={alt} onChoose={() => onWa()} cta="Pesan Paket Ini" />
      </section>
    );
  }

  if (id === "catalog") {
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Unggulan" title={t(preset.catalogTitle)} />
        <div className={`grid gap-2.5 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
          {preset.items.map((it) => (
            <div key={it.name} className={`kw-card border kw-border flex items-center gap-3 p-3 ${card}`}>
              <span className="kw-grad-soft kw-card w-12 h-12 shrink-0 flex items-center justify-center">
                <Icon className="w-5 h-5 kw-primary-text" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold leading-snug">{t(it.name)}</p>
                <p className="kw-primary-text text-xs font-bold tabular-nums mt-0.5">{it.price}</p>
              </div>
              <button
                type="button"
                onClick={() => onWa()}
                className="kw-primary kw-btn h-8 px-3 text-[11px] font-semibold shrink-0 cursor-pointer"
              >
                Pesan
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <StandardSection
      id={id}
      base={base}
      d={d}
      alt={alt}
      onWa={onWa}
      titles={{ testimonials: ["Bukti Nyata", "Kata Pelanggan Kami"], location: ["Hubungi Kami", "Lokasi & Kontak"] }}
    />
  );
}
