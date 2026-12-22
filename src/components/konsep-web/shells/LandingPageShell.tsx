"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { getSectionModule, type SectionId } from "@/data/webConceptPresets";
import { dm } from "../shared";
import { PreviewFooter, PreviewLogo, ShellHero, shellBase, waNotice, type ShellProps } from "./previewKit";
import { SectorBlock } from "./SectorSections";

/** Shell 1 — Landing Page promosi: 1 halaman, alur konversi, fokus WhatsApp. */
export function LandingPageShell({ state, desktop: d, logoUrl, onNotify, onScrollTo }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t, enabled } = base;
  const wa = (who?: string) => onNotify(waNotice(base, who));
  const offer: SectionId | undefined = base.has("catalog") ? "catalog" : base.has("pricing") ? "pricing" : enabled[0];
  const toOffer = () => (offer ? onScrollTo(offer) : wa());
  const anchors = enabled
    .filter((id) => id !== "topbar" && id !== "trust")
    .slice(0, 4)
    .map((id) => ({ id, label: preset.titles[id]?.[0] ?? getSectionModule(id).navLabel ?? getSectionModule(id).label }));

  const headerEl = (
    <header key="header" data-kw-section="header" className="kw-bg border-b kw-border">
      <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
          <span className={`kw-head font-bold truncate ${dm(d, "text-base", "text-sm")}`}>{ctx.nama}</span>
        </div>
        {d && (
          <nav aria-label="Menu prototype" className="flex items-center gap-6 ml-auto mr-4">
            {anchors.map((a) => (
              <button key={a.id} type="button" onClick={() => onScrollTo(a.id)} className="kw-muted text-[13px] font-semibold whitespace-nowrap cursor-pointer">
                {a.label}
              </button>
            ))}
          </nav>
        )}
        <button
          type="button"
          onClick={() => wa()}
          className={`kw-primary kw-btn font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${dm(d, "px-4 h-10 text-[13px]", "px-3.5 h-9 text-xs")}`}
        >
          <MessageCircle className="w-4 h-4" /> WhatsApp
        </button>
      </div>
    </header>
  );

  return (
    <div className="kw-root relative flex-1 flex flex-col">
      {base.blocks.map((id) => {
        if (id === "header") return headerEl;
        if (id === "hero") {
          return (
            <ShellHero
              key={id}
              base={base}
              d={d}
              layout={state.heroLayout}
              primary={{ label: t(preset.primaryCta), onClick: () => wa() }}
              secondary={{ label: t(preset.secondaryCta), onClick: toOffer }}
              onAction={(target) => (target && base.has(target) ? onScrollTo(target) : wa())}
            />
          );
        }
        return (
          <SectorBlock
            key={id}
            id={id}
            base={base}
            d={d}
            alt={enabled.indexOf(id) % 2 === 1}
            act={{ onWa: wa, onNotify }}
            titles={{
              testimonials: ["Testimoni", "Kata pelanggan kami"],
              pricing: ["Paket", "Pilih yang paling pas"],
              form: ["Kontak", "Kirim kebutuhan Anda"],
              catalog: ["Pilihan Kami", t(preset.catalogTitle)],
            }}
          />
        );
      })}

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />
      {/* Ruang untuk tombol WhatsApp melayang di bingkai */}
      {base.has("floatwa") && <div aria-hidden="true" className="kw-surface h-16" />}
    </div>
  );
}
