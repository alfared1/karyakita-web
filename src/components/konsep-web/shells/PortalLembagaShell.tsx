"use client";

import React, { useState } from "react";
import { ArrowRight, CalendarDays, CircleCheck, Eye, Megaphone, Newspaper, Target, Users } from "lucide-react";
import { DONATION_PRESET_IDS, portalPages, type PortalPageId } from "@/data/webConceptShells";
import { dm } from "../shared";
import {
  PageBanner,
  PageTabs,
  PreviewFooter,
  PreviewLogo,
  PrimaryButton,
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

const PROGRESS = [78, 64, 91, 55];
const NEWS_DATES = ["18 Des 2026", "12 Des 2026", "5 Des 2026", "28 Nov 2026", "20 Nov 2026", "14 Nov 2026"];
const DONATION_CHIPS = ["Rp50.000", "Rp100.000", "Rp250.000", "Rp500.000"];

interface NewsItem {
  title: string;
  kind: "Berita" | "Agenda";
  date: string;
}

/** Shell 3 — Portal Lembaga / Sekolah / Yayasan: pengumuman, program berkuota, berita, formulir online. */
export function PortalLembagaShell({ state, desktop: d, logoUrl, onNotify, onScrollTop, onPathChange }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t } = base;
  const donation = DONATION_PRESET_IDS.includes(preset.id);
  const pages = portalPages(base.enabled, preset.id);
  const [page, setPage] = useState<PortalPageId>("beranda");
  const active = pages.some((p) => p.id === page) ? page : "beranda";
  const [chosenProgram, setChosenProgram] = useState(0);

  const actionLabel = donation ? "Donasi Sekarang" : "Daftar Sekarang";
  const wa = (who?: string) => onNotify(waNotice(base, who));
  const go = (id: PortalPageId) => {
    const target = pages.find((p) => p.id === id) ?? pages[0];
    setPage(target.id);
    onPathChange(target.path);
    onScrollTop();
  };
  const choose = (index: number) => {
    setChosenProgram(index);
    go("daftar");
  };
  const hasPage = (id: PortalPageId) => pages.some((p) => p.id === id);

  const news: NewsItem[] = preset.gallery.flatMap((caption, i) => [
    { title: caption, kind: "Berita" as const, date: NEWS_DATES[i * 2 % NEWS_DATES.length] },
    ...(i < 2 ? [{ title: `Agenda: ${preset.steps[i][0]} bersama ${ctx.nama}`, kind: "Agenda" as const, date: NEWS_DATES[(i * 2 + 1) % NEWS_DATES.length] }] : []),
  ]);

  return (
    <div className="kw-root relative flex-1 flex flex-col">
      {/* Bar pengumuman */}
      <button
        type="button"
        onClick={() => go("daftar")}
        className={`kw-accent-soft w-full flex items-center gap-2 font-semibold cursor-pointer ${dm(
          d,
          "px-12 h-9 justify-center text-xs",
          "px-4 py-2 text-[11px] text-left leading-snug"
        )}`}
      >
        <Megaphone className="w-3.5 h-3.5 shrink-0" />
        <span>
          {donation ? "Program Donasi" : "Pendaftaran"} Periode 2026 Telah Dibuka — Klik untuk Info Lengkap
        </span>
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
            <div className="flex items-center gap-3">
              <PageTabs pages={pages} active={active} onSelect={go} variant="pill" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => go("daftar")}
              className="kw-primary kw-btn h-9 px-3 text-xs font-semibold shrink-0 cursor-pointer"
            >
              {donation ? "Donasi" : "Daftar"}
            </button>
          )}
        </div>
        {!d && (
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

      <div key={active} className="kw-shell-enter flex-1">
        {active === "beranda" && (
          <>
            <ShellHero
              base={base}
              d={d}
              layout={state.heroLayout}
              primary={{ label: actionLabel, onClick: () => go("daftar") }}
              secondary={{
                label: hasPage("program") ? "Lihat Program" : "Profil Lembaga",
                onClick: () => go(hasPage("program") ? "program" : hasPage("profil") ? "profil" : "daftar"),
              }}
            />
            {base.enabled
              .filter((id) => ["stats", "catalog", "gallery", "testimonials"].includes(id))
              .map((id, i) => {
                const alt = i % 2 === 1;
                if (id === "catalog") {
                  return (
                    <section key={id} data-kw-section={id} className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
                      <SectionTitle d={d} eyebrow="Program Utama" title={t(preset.catalogTitle)} />
                      <ProgramCards base={base} d={d} alt={alt} donation={donation} limit={3} onChoose={choose} />
                    </section>
                  );
                }
                if (id === "gallery") {
                  return (
                    <section key={id} data-kw-section={id} className={`${sectionPad(d)} ${alt ? "kw-surface" : ""}`}>
                      <div className={`flex gap-3 ${dm(d, "items-end justify-between", "flex-col")}`}>
                        <SectionTitle d={d} eyebrow="Kabar Terbaru" title="Berita & Agenda" />
                        <button
                          type="button"
                          onClick={() => go("berita")}
                          className={`kw-primary-text text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer ${dm(d, "mb-6", "-mt-2 mb-3")}`}
                        >
                          Semua kabar <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                      <NewsGrid d={d} alt={alt} items={news.slice(0, 3)} />
                    </section>
                  );
                }
                return (
                  <StandardSection
                    key={id}
                    id={id}
                    base={base}
                    d={d}
                    alt={alt}
                    onWa={wa}
                    titles={{
                      stats: ["Capaian", "Lembaga dalam Angka"],
                      testimonials: donation ? ["Kata Jamaah & Donatur", "Mereka yang Merasakan Manfaat"] : ["Kata Alumni & Wali", "Pengalaman Mereka"],
                    }}
                  />
                );
              })}
          </>
        )}

        {active === "profil" && (
          <>
            <PageBanner d={d} eyebrow="Profil" title={`Profil ${ctx.nama}`} subtitle={`${base.tagline}. Berlokasi di ${ctx.kota}.`} />
            {base.has("about") && (
              <section data-kw-section="about" className={sectionPad(d)}>
                <SectionTitle d={d} eyebrow="Sejarah & Profil" title="Tentang Lembaga" />
                <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px] max-w-3xl", "text-[13px]")}`}>{t(preset.about)}</p>
                <div className={`grid gap-3 mt-6 ${dm(d, "grid-cols-2", "grid-cols-1")}`}>
                  <div className="kw-surface kw-card border kw-border p-4">
                    <p className="flex items-center gap-2 font-semibold text-sm">
                      <Eye className="w-4 h-4 kw-primary-text" /> Visi
                    </p>
                    <p className="kw-muted text-[13px] leading-relaxed mt-1.5">
                      Menjadi lembaga {ctx.bidang} yang amanah, unggul, dan bermanfaat bagi masyarakat {ctx.kota}.
                    </p>
                  </div>
                  <div className="kw-surface kw-card border kw-border p-4">
                    <p className="flex items-center gap-2 font-semibold text-sm">
                      <Target className="w-4 h-4 kw-primary-text" /> Misi
                    </p>
                    <ul className="kw-muted text-[13px] leading-relaxed mt-1.5 list-disc pl-4">
                      <li>Program berkualitas dan terukur</li>
                      <li>Pengelolaan yang transparan</li>
                      <li>Pelayanan ramah untuk semua</li>
                    </ul>
                  </div>
                </div>
              </section>
            )}
            {base.has("advantages") && (
              <StandardSection id="advantages" base={base} d={d} alt onWa={wa} titles={{ advantages: ["Nilai Lembaga", "Yang Membuat Kami Berbeda"] }} />
            )}
            {base.has("location") && (
              <StandardSection id="location" base={base} d={d} alt={false} onWa={wa} titles={{ location: ["Sekretariat", "Alamat & Kontak"] }} />
            )}
          </>
        )}

        {active === "program" && (
          <>
            <PageBanner
              d={d}
              eyebrow="Program"
              title={t(preset.catalogTitle)}
              subtitle={donation ? "Pilih program dan pantau capaian targetnya secara terbuka." : "Pilih program dan cek sisa kuota sebelum mendaftar."}
            />
            {base.has("catalog") && (
              <section data-kw-section="catalog" className={sectionPad(d)}>
                <ProgramCards base={base} d={d} alt={false} donation={donation} onChoose={choose} />
              </section>
            )}
            {base.has("pricing") && (
              <section data-kw-section="pricing" className={`${sectionPad(d)} kw-surface`}>
                <SectionTitle d={d} eyebrow={donation ? "Paket Kebaikan" : "Biaya Program"} title={donation ? "Pilihan Paket Donasi" : "Rincian Biaya"} />
                <TierCards base={base} d={d} alt onChoose={() => go("daftar")} cta={donation ? "Donasi Paket Ini" : "Daftar Paket Ini"} />
              </section>
            )}
          </>
        )}

        {active === "berita" && <BeritaPage d={d} news={news} />}

        {active === "daftar" && (
          <DaftarPage
            base={base}
            d={d}
            donation={donation}
            chosen={chosenProgram}
            onChosen={setChosenProgram}
            onNotify={onNotify}
            onWa={wa}
          />
        )}
      </div>

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />
    </div>
  );
}

function ProgramCards({
  base,
  d,
  alt,
  donation,
  limit,
  onChoose,
}: {
  base: ShellBase;
  d: boolean;
  alt: boolean;
  donation: boolean;
  limit?: number;
  onChoose: (index: number) => void;
}) {
  const { preset, t, Icon } = base;
  return (
    <div className={`grid gap-3 ${dm(d, limit === 3 ? "grid-cols-3" : "grid-cols-2", "grid-cols-1")}`}>
      {preset.items.slice(0, limit ?? preset.items.length).map((it, i) => {
        const pct = PROGRESS[i % PROGRESS.length];
        const quota = 40 + i * 10;
        return (
          <article key={it.name} className={`kw-card border kw-border flex flex-col ${dm(d, "p-5", "p-4")} ${alt ? "kw-bg" : "kw-surface"}`}>
            <div className="flex items-start gap-3">
              <span className="kw-soft kw-primary-text kw-btn w-10 h-10 shrink-0 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{t(it.category)}</p>
                <p className="font-semibold text-sm leading-snug mt-0.5">{t(it.name)}</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                <span>{donation ? `Target Program ${pct}%` : `Kuota Terisi ${pct}%`}</span>
                <span className="kw-muted">
                  {donation ? `Rp${Math.round(pct * 0.5)} jt / Rp50 jt` : `${Math.round((pct / 100) * quota)}/${quota} kursi`}
                </span>
              </div>
              <div className="h-2 rounded-full mt-1.5 overflow-hidden" style={{ background: "color-mix(in srgb, var(--kw-p) 14%, transparent)" }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--kw-p)" }} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t kw-border">
              <span className="kw-primary-text text-sm font-bold tabular-nums">{it.price}</span>
              <button type="button" onClick={() => onChoose(i)} className="kw-primary kw-btn h-8 px-3 text-xs font-semibold cursor-pointer">
                {donation ? "Dukung" : "Daftar"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function NewsGrid({ d, alt, items }: { d: boolean; alt: boolean; items: NewsItem[] }) {
  return (
    <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
      {items.map((n) => (
        <article key={n.title} className={`kw-card border kw-border overflow-hidden flex ${dm(d, "flex-col", "")} ${alt ? "kw-bg" : "kw-surface"}`}>
          <div className={`kw-grad-soft flex items-center justify-center shrink-0 ${dm(d, "h-28", "w-24")}`}>
            {n.kind === "Agenda" ? <CalendarDays className="w-7 h-7 kw-primary-text opacity-70" /> : <Newspaper className="w-7 h-7 kw-primary-text opacity-70" />}
          </div>
          <div className="p-3.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className={`kw-btn px-2 py-0.5 text-[10px] font-bold ${n.kind === "Agenda" ? "kw-accent-soft" : "kw-soft kw-primary-text"}`}>{n.kind}</span>
              <span className="kw-muted text-[11px] tabular-nums">{n.date}</span>
            </div>
            <p className="text-[13px] font-semibold leading-snug mt-1.5">{n.title}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function BeritaPage({ d, news }: { d: boolean; news: NewsItem[] }) {
  const [kind, setKind] = useState<"Semua" | NewsItem["kind"]>("Semua");
  const shown = news.filter((n) => kind === "Semua" || n.kind === kind);
  return (
    <>
      <PageBanner d={d} eyebrow="Berita & Agenda" title="Kabar & Kegiatan Terbaru" subtitle="Informasi resmi, dokumentasi kegiatan, dan jadwal agenda mendatang." />
      <section data-kw-section="gallery" className={sectionPad(d)}>
        <div className="flex gap-1.5 mb-5">
          {(["Semua", "Berita", "Agenda"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`kw-btn px-3 h-8 text-xs font-semibold border cursor-pointer ${kind === k ? "kw-primary border-transparent" : "kw-border kw-surface"}`}
            >
              {k}
            </button>
          ))}
        </div>
        <NewsGrid d={d} alt={false} items={shown} />
      </section>
    </>
  );
}

function DaftarPage({
  base,
  d,
  donation,
  chosen,
  onChosen,
  onNotify,
  onWa,
}: {
  base: ShellBase;
  d: boolean;
  donation: boolean;
  chosen: number;
  onChosen: (i: number) => void;
  onNotify: (m: string) => void;
  onWa: (who?: string) => void;
}) {
  const { preset, t, ctx } = base;
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(DONATION_CHIPS[1]);
  const [done, setDone] = useState(false);
  const program = t(preset.items[chosen % preset.items.length].name);

  return (
    <>
      <PageBanner
        d={d}
        eyebrow={donation ? "Donasi Online" : "Pendaftaran Online"}
        title={donation ? `Salurkan Kebaikan Bersama ${ctx.nama}` : `Formulir Pendaftaran ${ctx.nama}`}
        subtitle={donation ? "Isi formulir singkat, lalu konfirmasi donasi melalui admin." : "Isi data singkat, lalu admin kami akan menghubungi Anda untuk langkah berikutnya."}
      />
      <section className={sectionPad(d)}>
        <div className={dm(d, "grid grid-cols-[1.1fr_1fr] gap-8 items-start", "space-y-6")}>
          <form
            className="kw-surface kw-card border kw-border p-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
              onNotify("Simulasi: formulir terkirim. Di website asli, data masuk ke panel admin & notifikasi WhatsApp.");
            }}
          >
            <p className="kw-head font-bold text-lg flex items-center gap-2">
              <Users className="w-5 h-5 kw-primary-text" /> {donation ? "Formulir Donasi" : "Formulir Pendaftaran"}
            </p>
            {done ? (
              <div className="kw-soft kw-card p-4">
                <p className="font-semibold kw-primary-text flex items-center gap-1.5">
                  <CircleCheck className="w-4 h-4" /> Terima kasih{name.trim() ? `, ${name.trim()}` : ""}!
                </p>
                <p className="kw-muted text-[13px] mt-1">
                  {donation ? `Donasi ${amount} untuk ${program} tercatat.` : `Pendaftaran ${program} tercatat.`} Admin akan menghubungi Anda via WhatsApp.
                </p>
                <button type="button" onClick={() => setDone(false)} className="kw-primary-text text-xs font-semibold mt-2 cursor-pointer">
                  Isi formulir lagi
                </button>
              </div>
            ) : (
              <>
                <label className="block">
                  <span className="block text-xs font-semibold mb-1">Nama Lengkap</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Anda" className="kw-input kw-btn w-full h-10 px-3 text-sm outline-none" />
                </label>
                <label className="block">
                  <span className="block text-xs font-semibold mb-1">Nomor WhatsApp</span>
                  <input placeholder="08xx-xxxx-xxxx" className="kw-input kw-btn w-full h-10 px-3 text-sm outline-none" />
                </label>
                <label className="block">
                  <span className="block text-xs font-semibold mb-1">Pilihan Program</span>
                  <select
                    value={chosen}
                    onChange={(e) => onChosen(Number(e.target.value))}
                    className="kw-input kw-btn w-full h-10 px-3 text-sm outline-none cursor-pointer"
                  >
                    {preset.items.map((it, i) => (
                      <option key={it.name} value={i}>
                        {t(it.name)}
                      </option>
                    ))}
                  </select>
                </label>
                {donation && (
                  <div>
                    <span className="block text-xs font-semibold mb-1">Nominal Donasi</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {DONATION_CHIPS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setAmount(c)}
                          className={`kw-btn h-9 text-xs font-semibold border tabular-nums cursor-pointer ${amount === c ? "kw-primary border-transparent" : "kw-border kw-bg"}`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button type="submit" className="kw-primary kw-btn w-full h-11 text-sm font-semibold cursor-pointer">
                  {donation ? "Konfirmasi Donasi" : "Kirim Pendaftaran"}
                </button>
              </>
            )}
          </form>

          <div className="space-y-4">
            {base.has("steps") && (
              <div className="kw-surface kw-card border kw-border p-5">
                <p className="kw-head font-bold">{donation ? "Alur Donasi" : "Alur Pendaftaran"}</p>
                <ol className="mt-3 space-y-3">
                  {preset.steps.map(([title, desc], i) => (
                    <li key={title} className="flex gap-3">
                      <span className="kw-primary kw-btn w-7 h-7 shrink-0 flex items-center justify-center text-xs font-bold tabular-nums">{i + 1}</span>
                      <span>
                        <span className="block text-sm font-semibold">{title}</span>
                        <span className="block kw-muted text-[13px] leading-relaxed">{t(desc)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <PrimaryButton d={d} onClick={() => onWa()} className="w-full">
              Tanya Admin via WhatsApp
            </PrimaryButton>
          </div>
        </div>
      </section>
      {base.has("faq") && <StandardSection id="faq" base={base} d={d} alt onWa={onWa} />}
    </>
  );
}
