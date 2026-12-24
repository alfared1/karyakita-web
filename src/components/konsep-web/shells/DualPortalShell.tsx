"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  BadgeCheck,
  CircleCheck,
  FilePenLine,
  History,
  Lock,
  MessageCircle,
  Newspaper,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  SquareKanban,
} from "lucide-react";
import type { SectionId } from "@/data/webConceptPresets";
import { dualPortalCopy, type DualPortalCopy } from "@/data/webConceptDualPortal";
import { dm } from "../shared";
import { PreviewFooter, PreviewLogo, SectionTitle, ShellHero, sectionPad, shellBase, waNotice, type ShellBase, type ShellProps } from "./previewKit";
import { Photo } from "./previewScenes";
import { SectorBlock } from "./SectorSections";

// ── Status bersama Hub ↔ Website (berlaku selama sesi studio) ───────────────

interface AuditEntry {
  who: string;
  what: string;
  when: string;
}

interface HubSnapshot {
  /** Artikel Draft yang sudah diterbitkan dari Hub. */
  published: string[];
  /** Versi QRIS aktif; naik setiap kali QRIS diganti. */
  qrisVersion: number;
  audit: AuditEntry[];
}

const EMPTY: HubSnapshot = { published: [], qrisVersion: 0, audit: [] };
let snapshot: HubSnapshot = EMPTY;
const listeners = new Set<() => void>();

const hubStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get: () => snapshot,
  set(update: (s: HubSnapshot) => HubSnapshot) {
    snapshot = update(snapshot);
    listeners.forEach((fn) => fn());
  },
};

function useHub(): HubSnapshot {
  return useSyncExternalStore(hubStore.subscribe, hubStore.get, () => EMPTY);
}

function isPublished(copy: DualPortalCopy, hub: HubSnapshot, id: string): boolean {
  return copy.articles.some((a) => a.id === id && a.published) || hub.published.includes(id);
}

function useDual(state: ShellProps["state"]) {
  const base = shellBase(state);
  const copy = dualPortalCopy(state.presetId, state.customField);
  return { base, copy };
}

// ── QRIS contoh (pola acak tetap dari nama merchant, bukan QRIS sungguhan) ──

function seedOf(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

const QR_SIZE = 25;

/** Modul gelap pola QR contoh: [x, y]. Fungsi murni, hasilnya tetap untuk teks yang sama. */
function qrCells(value: string): [number, number][] {
  const n = QR_SIZE;
  let seed = seedOf(value) || 1;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (inFinder(x, y)) continue;
      // Bagian tengah dikosongkan untuk label "CONTOH".
      if (x >= 7 && x <= 17 && y >= 10 && y <= 14) continue;
      if (rand() < 0.48) cells.push([x, y]);
    }
  }
  return cells;
}

function SampleQr({ value, size }: { value: string; size: number }) {
  const n = QR_SIZE;
  const cells = useMemo(() => qrCells(value), [value]);
  const finder = (fx: number, fy: number) => (
    <g key={`f-${fx}-${fy}`}>
      <rect x={fx} y={fy} width={7} height={7} />
      <rect x={fx + 1} y={fy + 1} width={5} height={5} fill="#FFFFFF" />
      <rect x={fx + 2} y={fy + 2} width={3} height={3} />
    </g>
  );
  return (
    <svg
      viewBox={`-1 -1 ${n + 2} ${n + 2}`}
      width={size}
      height={size}
      role="img"
      aria-label="Contoh kode QRIS"
      className="block shrink-0 rounded-md bg-white"
      shapeRendering="crispEdges"
    >
      <rect x={-1} y={-1} width={n + 2} height={n + 2} fill="#FFFFFF" />
      <g fill="#111111">
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
        ))}
        {finder(0, 0)}
        {finder(n - 7, 0)}
        {finder(0, n - 7)}
      </g>
      <rect x={7.4} y={10.4} width={10.2} height={4.2} rx={0.8} fill="#FFFFFF" stroke="#111111" strokeWidth={0.25} />
      <text x={12.5} y={13.15} textAnchor="middle" fontSize={1.7} fontWeight={700} fill="#111111" fontFamily="system-ui, sans-serif">
        CONTOH
      </text>
    </svg>
  );
}

function merchantName(base: ShellBase): string {
  return base.ctx.nama.toUpperCase();
}

const SAMPLE_ACCOUNT = "7123 4567 89";

function updatedLabel(hub: HubSnapshot): string {
  return hub.qrisVersion > 0 ? "Diperbarui baru saja dari Hub Internal" : "Diperbarui otomatis dari Hub Internal";
}

function SyncBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="kw-accent-soft kw-btn inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap">
      <RefreshCw className="w-3 h-3 shrink-0" />
      {children}
    </span>
  );
}

// ── Sisi 1: Website Publik ──────────────────────────────────────────────────

function HubArticles({ base, copy, d, alt, sectionId, onNotify }: {
  base: ShellBase;
  copy: DualPortalCopy;
  d: boolean;
  alt: boolean;
  sectionId?: SectionId;
  onNotify: (m: string) => void;
}) {
  const hub = useHub();
  const items = copy.articles.filter((a) => isPublished(copy, hub, a.id));
  // Artikel yang baru diterbitkan dari Hub tampil paling depan.
  const ordered = [...items.filter((a) => hub.published.includes(a.id)), ...items.filter((a) => !hub.published.includes(a.id))];
  return (
    <section
      data-kw-section={sectionId}
      data-kw-anchor="dual-articles"
      data-dual-public="articles"
      className={`${alt ? "kw-surface" : "kw-bg"} ${sectionPad(d)}`}
    >
      <SectionTitle d={d} eyebrow={copy.articlesEyebrow} title={copy.articlesTitle} />
      <div className={`grid ${dm(d, ordered.length > 2 ? "grid-cols-3 gap-5" : "grid-cols-2 gap-5", "grid-cols-1 gap-4")}`}>
        {ordered.map((a) => {
          const fresh = hub.published.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              data-dual-article={a.id}
              onClick={() => onNotify("Di website asli, kartu ini membuka artikel lengkap yang ditulis tim di Hub Internal.")}
              className={`kw-card kw-border kw-surface text-left overflow-hidden cursor-pointer ${dm(d, "", "flex gap-3 items-stretch")}`}
            >
              <Photo scene={a.scene} label={base.t(a.title)} className={`shrink-0 ${dm(d, "h-36 w-full", "w-28 min-h-[96px]")}`} />
              <span className={`block min-w-0 ${dm(d, "p-4", "py-3 pr-3")}`}>
                <SyncBadge>Terbit otomatis dari Hub</SyncBadge>
                <span className={`kw-head block font-bold leading-snug mt-2 ${dm(d, "text-[15px]", "text-sm")}`}>{base.t(a.title)}</span>
                <span className="kw-muted block text-[11px] mt-1">
                  {a.tag} · {fresh ? "Baru saja" : a.meta}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PublicQris({ base, copy, d, alt, onNotify }: {
  base: ShellBase;
  copy: DualPortalCopy;
  d: boolean;
  alt: boolean;
  onNotify: (m: string) => void;
}) {
  const hub = useHub();
  const merchant = merchantName(base);
  return (
    <section data-kw-anchor="dual-qris" data-dual-public="qris" className={`${alt ? "kw-surface" : "kw-bg"} ${sectionPad(d)}`}>
      <div className={dm(d, "grid grid-cols-[1fr_380px] gap-10 items-center", "space-y-5")}>
        <div className="min-w-0">
          <SectionTitle d={d} eyebrow={copy.paymentEyebrow} title={copy.paymentTitle} />
          <p className={`kw-muted leading-relaxed ${dm(d, "text-[15px] max-w-lg", "text-[13px]")}`}>{copy.paymentLead}</p>
          <ul className="mt-4 space-y-2">
            {copy.profilePoints.map(([title, desc]) => (
              <li key={title} className="flex items-start gap-2">
                <CircleCheck className="kw-primary-text w-4 h-4 mt-0.5 shrink-0" />
                <span className="text-[13px] leading-snug">
                  <span className="kw-head font-semibold">{title}.</span> <span className="kw-muted">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div data-dual-qris-card className="kw-card kw-border kw-surface p-5 w-full">
          <div className="flex items-center justify-between gap-2">
            <span className="kw-head text-sm font-bold tracking-[0.06em]">QRIS</span>
            <SyncBadge>Resmi</SyncBadge>
          </div>
          <div className="mt-4 flex flex-col items-center text-center">
            <SampleQr value={`${merchant}-${hub.qrisVersion}`} size={d ? 176 : 168} />
            <p data-dual-merchant className="kw-head font-bold text-[15px] mt-3 break-words max-w-full">{merchant}</p>
            <p className="kw-muted text-[11px] mt-0.5 tabular-nums">NMID contoh · ID1025{String(seedOf(merchant) % 1000000).padStart(6, "0")}</p>
            <p className="kw-primary-text text-[11px] font-semibold mt-2 leading-snug">
              {updatedLabel(hub)} · 0% biaya admin
            </p>
          </div>
          <div className="kw-soft kw-card mt-4 px-3.5 py-2.5 text-[12px] leading-relaxed">
            <span className="kw-muted block text-[10.5px] font-semibold uppercase tracking-[0.08em]">Rekening resmi (contoh)</span>
            <span className="kw-head font-semibold tabular-nums">Bank Syariah · {SAMPLE_ACCOUNT}</span>
            <span className="kw-muted block truncate">a.n. {base.ctx.nama}</span>
          </div>
          <button
            type="button"
            onClick={() => onNotify(waNotice(base))}
            className="kw-primary kw-btn mt-4 w-full h-11 inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> {copy.paymentCta}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Sisi publik Dual-Portal: website organisasi + artikel & QRIS yang dikelola dari Hub. */
export function DualPortalPublicShell({ state, desktop: d, logoUrl, onNotify, onScrollTo }: ShellProps) {
  const { base, copy } = useDual(state);
  const { preset, ctx, t } = base;
  const wa = (who?: string) => onNotify(waNotice(base, who));
  const hasArticlesModule = base.blocks.includes("articles");

  const headerEl = (
    <header key="header" data-kw-section="header" className="kw-bg border-b kw-border">
      <div className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
          <span className="min-w-0">
            <span className={`kw-head font-bold block truncate ${dm(d, "text-base", "text-sm")}`}>{ctx.nama}</span>
            <span className="kw-muted block text-[10.5px] truncate">{ctx.kota}</span>
          </span>
        </div>
        {d && (
          <nav aria-label="Menu prototype" className="flex items-center gap-6 ml-auto mr-4">
            {copy.publicNav.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => onScrollTo(i === 1 ? "dual-articles" : i === 2 || i === 3 ? "dual-qris" : "hero")}
                className="kw-muted text-[13px] font-semibold whitespace-nowrap cursor-pointer"
              >
                {label}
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

  let alt = 0;
  const nextAlt = () => alt++ % 2 === 1;
  const hubSections = (sectionId?: SectionId) => (
    <React.Fragment key="dual-hub-sections">
      <HubArticles base={base} copy={copy} d={d} alt={nextAlt()} sectionId={sectionId} onNotify={onNotify} />
      <PublicQris base={base} copy={copy} d={d} alt={nextAlt()} onNotify={onNotify} />
    </React.Fragment>
  );

  const nodes: React.ReactNode[] = [];
  let injected = false;
  base.blocks.forEach((id) => {
    if (id === "header") {
      nodes.push(headerEl);
      return;
    }
    if (id === "hero") {
      nodes.push(
        <ShellHero
          key={id}
          base={base}
          d={d}
          layout={state.heroLayout}
          primary={{ label: t(preset.primaryCta), onClick: () => onScrollTo("dual-qris") }}
          secondary={{ label: copy.publicNav[1], onClick: () => onScrollTo("dual-articles") }}
          onAction={(target) => (target === "catalog" ? onScrollTo("dual-articles") : onScrollTo("dual-qris"))}
        />
      );
      if (!hasArticlesModule && !injected) {
        nodes.push(hubSections());
        injected = true;
      }
      return;
    }
    if (id === "articles") {
      if (!injected) nodes.push(hubSections("articles"));
      injected = true;
      return;
    }
    if (!injected && !base.blocks.includes("hero")) {
      nodes.push(hubSections());
      injected = true;
    }
    nodes.push(
      <SectorBlock
        key={id}
        id={id}
        base={base}
        d={d}
        alt={nextAlt()}
        act={{ onWa: wa, onNotify }}
        formKind={preset.formKind === "donasi" ? "donasi" : "pesan"}
        titles={{ catalog: [copy.profileEyebrow, t(preset.catalogTitle)], form: ["Kontak", "Kirim pesan ke tim kami"] }}
      />
    );
  });
  if (!injected) nodes.push(hubSections());

  return (
    <div className="kw-root relative flex-1 flex flex-col" data-dual-side="publik">
      {nodes}
      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />
    </div>
  );
}

// ── Sisi 2: Panel Hub Internal ──────────────────────────────────────────────

type HubRole = "keuangan" | "tim";

function HubCard({ icon: Icon, title, tag, children, className = "", id, d }: {
  d: boolean;
  icon: typeof Newspaper;
  title: string;
  tag?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id: string;
}) {
  return (
    <section data-dual-hub-card={id} className={`kw-card kw-border kw-surface p-4 min-w-0 ${className}`}>
      {/* Di layar sempit, label akses turun ke bawah judul agar judul tidak terhimpit. */}
      <div className={dm(d, "flex items-start justify-between gap-2", "flex flex-col items-start gap-2")}>
        <h3 className="kw-head flex items-center gap-2 text-[14px] font-bold leading-snug min-w-0">
          <span className="kw-soft kw-btn w-8 h-8 shrink-0 inline-flex items-center justify-center">
            <Icon className="kw-primary-text w-4 h-4" />
          </span>
          <span className="min-w-0">{title}</span>
        </h3>
        {tag}
      </div>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

/** Sisi Hub Dual-Portal: redaksi artikel, pengaturan QRIS ber-RBAC, dan ringkasan tugas tim. */
export function DualPortalHubShell({ state, desktop: d, logoUrl, onNotify }: ShellProps) {
  const { base, copy } = useDual(state);
  const hub = useHub();
  const [role, setRole] = useState<HubRole>("keuangan");
  const merchant = merchantName(base);
  const canEditQris = role === "keuangan";

  const publish = (id: string, title: string) => {
    hubStore.set((s) => (s.published.includes(id) ? s : { ...s, published: [...s.published, id] }));
    onNotify(`"${base.t(title)}" terbit dan tersinkron ke Website Publik. Buka Tampilan Website Publik untuk melihatnya.`);
  };

  const replaceQris = () => {
    if (!canEditQris) {
      onNotify(`Akses ditolak: hanya ${copy.roleOwner} & ${copy.roleFinance} yang dapat mengganti QRIS.`);
      return;
    }
    hubStore.set((s) => ({
      ...s,
      qrisVersion: s.qrisVersion + 1,
      audit: [{ who: copy.roleFinance, what: `Mengganti QRIS · nama merchant ${merchant} cocok`, when: "Baru saja" }, ...s.audit].slice(0, 4),
    }));
    onNotify("QRIS baru tersimpan. Nama merchant cocok, perubahan tercatat di Audit Log, dan Website Publik ikut diperbarui.");
  };

  const audit: AuditEntry[] = [
    ...hub.audit,
    { who: copy.roleFinance, what: "Memverifikasi nama merchant QRIS", when: "3 hari lalu" },
    { who: copy.roleOwner, what: "Menyetujui rekening resmi", when: "1 minggu lalu" },
  ].slice(0, 3);

  return (
    <div className="kw-root relative flex-1 flex flex-col kw-bg" data-dual-side="hub">
      {/* Bilah atas Hub */}
      <header className="kw-surface border-b kw-border">
        <div className={`flex items-center justify-between gap-3 ${dm(d, "px-8 h-16", "px-4 py-3 flex-wrap")}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <PreviewLogo url={logoUrl} name={base.ctx.nama} size={d ? 34 : 30} />
            <span className="min-w-0">
              <span className={`kw-head font-bold block truncate ${dm(d, "text-[15px]", "text-sm")}`}>{copy.hubName}</span>
              <span className="kw-muted block text-[10.5px] truncate">{base.ctx.nama} · akses internal</span>
            </span>
          </div>
          <div role="radiogroup" aria-label="Masuk sebagai" className={`kw-bar kw-btn flex p-0.5 ${dm(d, "", "w-full")}`}>
            {(
              [
                { id: "keuangan", label: copy.roleFinance },
                { id: "tim", label: "Tim Konten" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={role === o.id}
                data-dual-role={o.id}
                onClick={() => setRole(o.id)}
                className={`kw-btn px-3 h-8 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${dm(d, "", "flex-1")} ${
                  role === o.id ? "kw-primary" : "kw-muted"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className={`flex-1 ${dm(d, "px-8 py-7", "px-4 py-5")}`}>
        <p className="kw-eyebrow kw-accent-text text-[11px] font-bold uppercase tracking-[0.12em]">Panel Hub Internal</p>
        <h2 className={`kw-head font-bold mt-1 ${dm(d, "text-[24px]", "text-lg")}`}>Kelola website tanpa menunggu developer</h2>

        <div className={`grid mt-5 ${dm(d, "grid-cols-2 gap-4", "grid-cols-1 gap-3.5")}`}>
          {/* Modul 1 — Redaksi */}
          <HubCard d={d} id="redaksi" icon={Newspaper} title={copy.editorTitle}>
            <ul className="space-y-2">
              {copy.articles.map((a) => {
                const live = isPublished(copy, hub, a.id);
                const fresh = hub.published.includes(a.id);
                return (
                  <li key={a.id} data-dual-hub-article={a.id} className="kw-bg kw-card kw-border px-3 py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="kw-head text-[12.5px] font-semibold leading-snug min-w-0">{base.t(a.title)}</span>
                      <span
                        data-dual-status
                        className={`kw-btn shrink-0 px-2 py-0.5 text-[10px] font-bold ${live ? "kw-soft kw-primary-text" : "kw-bar kw-muted"}`}
                      >
                        {live ? "Terbit" : "Draft"}
                      </span>
                    </div>
                    {!live ? (
                      <button
                        type="button"
                        data-dual-publish
                        onClick={() => publish(a.id, a.title)}
                        className="kw-primary kw-btn mt-2 h-9 px-3 inline-flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Terbitkan ke Web
                      </button>
                    ) : fresh ? (
                      <span data-dual-synced className="mt-2 inline-flex">
                        <SyncBadge>Tersinkron ke Website Publik</SyncBadge>
                      </span>
                    ) : (
                      <span className="kw-muted block text-[10.5px] mt-1">{a.tag} · tampil di website</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => onNotify("Di Hub asli, tombol ini membuka editor artikel lengkap (judul, foto, isi, jadwal terbit).")}
              className="kw-outline kw-btn mt-3 w-full h-10 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold cursor-pointer"
            >
              <FilePenLine className="w-4 h-4" /> Tulis Artikel Baru
            </button>
          </HubCard>

          {/* Modul 2 — QRIS */}
          <HubCard
            d={d}
            id="qris"
            icon={QrCode}
            title={copy.qrisTitle}
            tag={
              <span data-dual-rbac className="kw-accent-soft kw-btn shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-right">
                <ShieldCheck className="w-3 h-3 shrink-0" /> {copy.rbacTag}
              </span>
            }
          >
            <div className="flex items-center gap-3">
              <SampleQr value={`${merchant}-${hub.qrisVersion}`} size={88} />
              <div className="min-w-0">
                <span className="kw-muted block text-[10.5px] font-semibold uppercase tracking-[0.08em]">QRIS aktif</span>
                <span className="kw-head block text-[13px] font-bold break-words">{merchant}</span>
                <span className="kw-primary-text mt-1 inline-flex items-center gap-1 text-[11px] font-semibold">
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" /> Nama merchant cocok
                </span>
                <span className="kw-muted block text-[10.5px] tabular-nums mt-0.5">Rekening contoh {SAMPLE_ACCOUNT}</span>
              </div>
            </div>
            <button
              type="button"
              data-dual-replace-qris
              onClick={replaceQris}
              aria-disabled={!canEditQris}
              className={`kw-btn mt-3 w-full h-10 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold cursor-pointer ${
                canEditQris ? "kw-primary" : "kw-bar kw-muted"
              }`}
            >
              {canEditQris ? <RefreshCw className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {canEditQris ? "Ganti QRIS & Cek Nama Merchant" : `Terkunci · khusus ${copy.roleFinance}`}
            </button>
            <div className="mt-3">
              <p className="kw-muted flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]">
                <History className="w-3.5 h-3.5" /> Audit Log
              </p>
              <ul data-dual-audit className="mt-1.5 space-y-1.5">
                {audit.map((e, i) => (
                  <li key={`${e.what}-${i}`} className="text-[11.5px] leading-snug">
                    <span className="kw-head font-semibold">{e.who}</span> <span className="kw-muted">· {e.what} · {e.when}</span>
                  </li>
                ))}
              </ul>
            </div>
          </HubCard>

          {/* Modul 3 — Transparansi & tugas */}
          <HubCard d={d} id="ringkasan" icon={SquareKanban} title={copy.summaryTitle} className={dm(d, "col-span-2", "")}>
            <div className={`grid ${dm(d, "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] gap-4", "grid-cols-1 gap-3")}`}>
              <div className={`grid gap-3 content-start items-start ${dm(d, "col-span-2 grid-cols-2", "grid-cols-2")}`}>
                {copy.kpis.map(([label, value]) => (
                  <div key={label} className="kw-bg kw-card kw-border px-3 py-3 min-w-0">
                    <span className="kw-muted block text-[10.5px] leading-snug">{label}</span>
                    <span className={`kw-head block font-bold tabular-nums mt-1 ${dm(d, "text-[22px]", "text-lg")}`}>{value}</span>
                  </div>
                ))}
              </div>
              <ul className="space-y-2.5 min-w-0">
                {copy.tasks.map((task) => (
                  <li key={task.title}>
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="kw-head font-semibold truncate">{task.title}</span>
                      <span className="kw-muted shrink-0 tabular-nums">{task.pct}%</span>
                    </div>
                    <div className="kw-bar mt-1 h-1.5 rounded-full overflow-hidden">
                      <div className="kw-fill h-full rounded-full" style={{ width: `${task.pct}%` }} />
                    </div>
                    <span className="kw-muted block text-[10.5px] mt-0.5">{task.owner}</span>
                  </li>
                ))}
              </ul>
            </div>
          </HubCard>
        </div>
      </div>
    </div>
  );
}
