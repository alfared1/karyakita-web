"use client";

import React, { useState } from "react";
import { ArrowRight, Megaphone } from "lucide-react";
import type { SectionId } from "@/data/webConceptPresets";
import { isDonationPreset, portalBlocks, portalPages, type PortalPageId } from "@/data/webConceptShells";
import { dm } from "../shared";
import { PageBanner, PageTabs, PreviewFooter, PreviewLogo, ShellHero, shellBase, waNotice, type ShellProps } from "./previewKit";
import { AboutVision, SectorBlock } from "./SectorSections";

/** Shell 3 — Portal Lembaga / Sekolah / Yayasan: pengumuman, program berkuota, berita, formulir online. */
export function PortalLembagaShell({ state, desktop: d, logoUrl, onNotify, onScrollTop, onPathChange }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t } = base;
  const donation = isDonationPreset(preset.id);
  const pages = portalPages(base.blocks, preset.id);
  const [page, setPage] = useState<PortalPageId>("beranda");
  const active: PortalPageId | null = pages.some((p) => p.id === page) ? page : pages[0]?.id ?? null;
  const [chosenProgram, setChosenProgram] = useState(0);

  const wa = (who?: string) => onNotify(waNotice(base, who));
  const hasPage = (id: PortalPageId) => pages.some((p) => p.id === id);
  const go = (id: PortalPageId) => {
    const target = pages.find((p) => p.id === id) ?? pages[0];
    if (!target) return;
    setPage(target.id);
    onPathChange(target.path);
    onScrollTop();
  };
  const choose = (index: number) => {
    setChosenProgram(index);
    if (hasPage("daftar")) go("daftar");
    else wa();
  };
  const toAction = () => (hasPage("daftar") ? go("daftar") : wa());

  const headerEl = (
    <>
      {/* Bar pengumuman */}
      <button
        type="button"
        onClick={toAction}
        className={`kw-accent-soft w-full flex items-center gap-2 font-semibold cursor-pointer ${dm(
          d,
          "px-12 h-9 justify-center text-xs",
          "px-4 py-2 text-[11px] text-left leading-snug"
        )}`}
      >
        <Megaphone className="w-3.5 h-3.5 shrink-0" />
        <span>{donation ? "Laporan penyaluran bulan ini sudah terbit. Lihat cara berdonasi" : "Pendaftaran batch baru sudah dibuka. Lihat info lengkap"}</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
      </button>

      {/* Header portal */}
      <header data-kw-section="header" className="kw-surface border-b kw-border">
        <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-[72px]", "px-4 h-14")}`}>
          <button type="button" onClick={() => go("beranda")} className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer">
            <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 40 : 32} />
            <span className="min-w-0">
              <span className={`kw-head font-bold block truncate ${dm(d, "text-base", "text-sm")}`}>{ctx.nama}</span>
              <span className="kw-muted block text-[11px] truncate">{ctx.kota}</span>
            </span>
          </button>
          {d ? (
            active && <PageTabs pages={pages} active={active} onSelect={go} variant="pill" />
          ) : (
            <button type="button" onClick={toAction} className="kw-primary kw-btn h-9 px-3 text-xs font-semibold shrink-0 cursor-pointer">
              {donation ? "Donasi" : "Daftar"}
            </button>
          )}
        </div>
        {!d && pages.length > 0 && (
          <nav aria-label="Halaman prototype" className="flex gap-1.5 overflow-x-auto no-scrollbar px-4 pb-2.5">
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-current={p.id === active ? "page" : undefined}
                onClick={() => go(p.id)}
                className={`shrink-0 kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${
                  p.id === active ? "kw-primary border-transparent" : "kw-border kw-bg kw-muted"
                }`}
              >
                {p.label}
              </button>
            ))}
          </nav>
        )}
      </header>
    </>
  );

  const banners: Record<Exclude<PortalPageId, "beranda">, React.ReactNode> = {
    profil: <PageBanner d={d} eyebrow="Profil" title={`Profil ${ctx.nama}`} subtitle={`${base.tagline}. Berlokasi di ${ctx.kota}.`} />,
    program: (
      <PageBanner
        d={d}
        eyebrow="Program"
        title={t(preset.catalogTitle)}
        subtitle={donation ? "Pilih program dan pantau capaian targetnya secara terbuka." : "Pilih program dan cek sisa kuota sebelum mendaftar."}
      />
    ),
    berita: (
      <PageBanner d={d} eyebrow="Berita & Agenda" title="Kabar & Kegiatan Terbaru" subtitle="Informasi resmi, dokumentasi kegiatan, dan jadwal agenda mendatang." />
    ),
    daftar: (
      <PageBanner
        d={d}
        eyebrow={donation ? "Donasi Online" : "Pendaftaran Online"}
        title={donation ? `Salurkan Kebaikan Bersama ${ctx.nama}` : `Formulir Pendaftaran ${ctx.nama}`}
        subtitle={
          donation
            ? "Isi formulir singkat, lalu konfirmasi donasi melalui admin."
            : "Isi data singkat, lalu admin kami akan menghubungi Anda untuk langkah berikutnya."
        }
      />
    ),
  };

  // Urutan isi halaman mengikuti urutan modul; judul halaman tampil tepat setelah header.
  const sequence = portalBlocks(base.blocks, active);
  const headerAt = sequence.indexOf("header");
  const before = headerAt < 0 ? [] : sequence.slice(0, headerAt);
  const after = headerAt < 0 ? sequence : sequence.slice(headerAt + 1);
  const contentIds: SectionId[] = sequence.filter((id) => id !== "header" && id !== "topbar" && id !== "hero");
  const banner = active && active !== "beranda" ? banners[active] : null;

  const renderBlock = (id: SectionId) => {
    const alt = contentIds.indexOf(id) % 2 === 1;
    if (id === "hero") {
      return (
        <ShellHero
          key={id}
          base={base}
          d={d}
          layout={state.heroLayout}
          primary={{ label: t(preset.primaryCta), onClick: toAction }}
          secondary={{
            label: hasPage("program") ? t(preset.secondaryCta) : "Profil Lembaga",
            onClick: () => go(hasPage("program") ? "program" : hasPage("profil") ? "profil" : "beranda"),
          }}
          onAction={(target) => (target === "catalog" && hasPage("program") ? go("program") : toAction())}
        />
      );
    }
    if (id === "about" && active === "profil") return <AboutVision key={id} base={base} d={d} alt={alt} org />;
    return (
      <SectorBlock
        key={id}
        id={id}
        base={base}
        d={d}
        alt={alt}
        act={{ onWa: wa, onNotify, onChoose: active === "daftar" ? setChosenProgram : choose, chosen: chosenProgram }}
        formKind="daftar"
        hideTitle={active === "program" && id === "catalog"}
        titles={{
          catalog: ["Program", t(preset.catalogTitle)],
          pricing: donation ? ["Paket Kebaikan", "Pilihan Paket Donasi"] : ["Biaya Program", "Rincian Biaya"],
          stats: ["Capaian", "Lembaga dalam Angka"],
          advantages: ["Nilai Lembaga", "Yang Membuat Kami Berbeda"],
          location: ["Sekretariat", "Alamat & Kontak"],
          steps: ["Alur Pendaftaran", "Cara Mendaftar"],
          form: ["Pendaftaran", "Isi data singkat"],
        }}
      />
    );
  };

  return (
    <div className="kw-root relative flex-1 flex flex-col">
      {before.length > 0 && (
        <div key={`${active}-a`} className="kw-shell-enter">
          {before.map(renderBlock)}
        </div>
      )}
      {headerAt >= 0 && headerEl}
      <div key={`${active}-b`} className="kw-shell-enter flex-1">
        {banner}
        {after.map(renderBlock)}
      </div>

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} pages={pages} onSelect={go} />
    </div>
  );
}
