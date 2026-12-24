"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarClock,
  CircleCheck,
  ClipboardCheck,
  FilePenLine,
  HandCoins,
  History,
  Lock,
  MessageCircle,
  Newspaper,
  PackageCheck,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  SquareKanban,
  Truck,
  UserCheck,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { SectionId } from "@/data/webConceptPresets";
import {
  activeDualBlueprint,
  type DualBlueprint,
  type DualBlueprintId,
} from "@/data/webConceptDualPortal";
import { dm } from "../shared";
import {
  PreviewFooter,
  PreviewLogo,
  SectionTitle,
  ShellHero,
  sectionPad,
  shellBase,
  waNotice,
  type ShellBase,
  type ShellProps,
} from "./previewKit";
import { Photo } from "./previewScenes";
import { SectorBlock } from "./SectorSections";

// ── Status bersama Hub ↔ Website (berlaku selama sesi studio) ───────────────

interface AuditEntry {
  who: string;
  what: string;
  when: string;
}

interface HubSnapshot {
  /** Saklar simulasi, mis. "fnb-operasional:habis:m2". */
  flags: Record<string, boolean>;
  /** Angka simulasi, mis. realisasi dana per program. */
  counts: Record<string, number>;
  /** Versi QRIS aktif per blueprint; naik setiap kali QRIS diganti. */
  qris: Record<string, number>;
  audit: Record<string, AuditEntry[]>;
}

const EMPTY: HubSnapshot = { flags: {}, counts: {}, qris: {}, audit: {} };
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

/** Akses status simulasi milik satu blueprint. */
function useBlueprintHub(bp: DualBlueprint) {
  const hub = useHub();
  const k = (key: string) => `${bp.id}:${key}`;
  return {
    flag: (key: string) => Boolean(hub.flags[k(key)]),
    count: (key: string) => hub.counts[k(key)] ?? 0,
    qrisVersion: hub.qris[bp.id] ?? 0,
    audit: hub.audit[bp.id] ?? [],
    setFlag: (key: string, value: boolean) =>
      hubStore.set((s) => ({ ...s, flags: { ...s.flags, [k(key)]: value } })),
    add: (key: string, n: number) =>
      hubStore.set((s) => ({
        ...s,
        counts: { ...s.counts, [k(key)]: (s.counts[k(key)] ?? 0) + n },
      })),
    replaceQris: (entry: AuditEntry) =>
      hubStore.set((s) => ({
        ...s,
        qris: { ...s.qris, [bp.id]: (s.qris[bp.id] ?? 0) + 1 },
        audit: {
          ...s.audit,
          [bp.id]: [entry, ...(s.audit[bp.id] ?? [])].slice(0, 4),
        },
      })),
  };
}

type BlueprintHub = ReturnType<typeof useBlueprintHub>;

const SYNCED = "Tersinkron ke Website Publik";
const idr = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const pctOf = (a: number, b: number) =>
  Math.max(0, Math.min(100, Math.round((a / b) * 100)));

// ── Data contoh per blueprint ───────────────────────────────────────────────

const PROGRAMS = [
  {
    id: "p1",
    name: "Beasiswa Santri Yatim",
    target: 150_000_000,
    collected: 96_500_000,
    scene: "buku" as const,
  },
  {
    id: "p2",
    name: "Wakaf Sumur Air Bersih",
    target: 80_000_000,
    collected: 41_200_000,
    scene: "berbagi" as const,
  },
];
const REALISASI_STEP = 2_500_000;

const PPDB_QUOTA = 120;
const PPDB_BASE_VERIFIED = 87;
const APPLICANTS = [
  {
    id: "s1",
    name: "Ahmad Fauzan",
    from: "SD Negeri 2 {kota}",
    path: "Reguler",
  },
  { id: "s2", name: "Nabila Putri", from: "MI Al-Hikmah", path: "Prestasi" },
  {
    id: "s3",
    name: "Rizky Pratama",
    from: "SD Islam Terpadu",
    path: "Afirmasi",
  },
];

const SLOTS = [
  { id: "t1", time: "08.00", full: false },
  { id: "t2", time: "09.00", full: true },
  { id: "t3", time: "10.00", full: false },
  { id: "t4", time: "13.00", full: false },
  { id: "t5", time: "15.00", full: true },
  { id: "t6", time: "16.00", full: false },
];
const BOOKINGS = [
  { id: "b1", name: "Ibu Rina", time: "08.00", service: "Konsultasi umum" },
  { id: "b2", name: "Bapak Dodi", time: "10.00", service: "Kontrol rutin" },
  {
    id: "b3",
    name: "Sdri. Laras",
    time: "13.00",
    service: "Pemeriksaan lanjutan",
  },
];

const MENU = [
  {
    id: "m1",
    name: "Nasi Bakar Cakalang",
    price: 32_000,
    scene: "hidangan" as const,
    soldOut: false,
  },
  {
    id: "m2",
    name: "Es Kopi Gula Aren",
    price: 22_000,
    scene: "kopi" as const,
    soldOut: false,
  },
  {
    id: "m3",
    name: "Soto Ayam Kampung",
    price: 28_000,
    scene: "dapur" as const,
    soldOut: false,
  },
  {
    id: "m4",
    name: "Pisang Goreng Keju",
    price: 18_000,
    scene: "kafe" as const,
    soldOut: true,
  },
];
const SHIFT_TASKS = [
  { id: "k1", title: "Cek stok bahan segar", done: true },
  { id: "k2", title: "Siapkan bumbu & sambal", done: true },
  { id: "k3", title: "Bersihkan area saji", done: false },
  { id: "k4", title: "Briefing kasir & pelayan", done: false },
];

const PRODUCTS = [
  {
    id: "r1",
    name: "Kemeja Linen Premium",
    price: 189_000,
    newPrice: 169_000,
    stock: 24,
    newStock: 24,
    scene: "baju" as const,
  },
  {
    id: "r2",
    name: "Tas Kanvas Harian",
    price: 149_000,
    newPrice: 149_000,
    stock: 8,
    newStock: 8,
    scene: "tas" as const,
  },
  {
    id: "r3",
    name: "Sneakers Kasual",
    price: 329_000,
    newPrice: 329_000,
    stock: 3,
    newStock: 15,
    scene: "sepatu" as const,
  },
  {
    id: "r4",
    name: "Earbuds Nirkabel",
    price: 259_000,
    newPrice: 259_000,
    stock: 11,
    newStock: 11,
    scene: "headset" as const,
  },
];
const ORDERS = [
  {
    id: "o1",
    code: "#INV-1042",
    name: "Dewi A.",
    total: 338_000,
    shipped: false,
  },
  {
    id: "o2",
    code: "#INV-1043",
    name: "Bima S.",
    total: 149_000,
    shipped: false,
  },
  {
    id: "o3",
    code: "#INV-1039",
    name: "Sarah K.",
    total: 518_000,
    shipped: true,
  },
];

const CASES = [
  {
    id: "c1",
    title: "Sistem operasional terpadu untuk klien logistik",
    result: "Efisiensi proses +32%",
    scene: "gudang" as const,
  },
  {
    id: "c2",
    title: "Pendampingan proyek kantor cabang baru",
    result: "Selesai 3 minggu lebih cepat",
    scene: "proyek" as const,
  },
  {
    id: "c3",
    title: "Penataan layanan klien korporat",
    result: "Kepuasan klien 4,9/5",
    scene: "kantor" as const,
  },
];
const PACKAGES = [
  {
    name: "Konsultasi Awal",
    price: "Mulai Rp2,5 jt",
    points: ["Analisis kebutuhan", "Rekomendasi tertulis"],
  },
  {
    name: "Proyek Profesional",
    price: "Mulai Rp15 jt",
    points: ["Tim khusus proyek", "Laporan progres mingguan"],
    highlight: true,
  },
  {
    name: "Kemitraan Korporat",
    price: "Sesuai ruang lingkup",
    points: ["Kontrak termin", "Account manager"],
  },
];
const LEADS = [
  { id: "l1", name: "PT Sinar Abadi", value: "Rp85 jt", stage: 0 },
  { id: "l2", name: "CV Maju Bersama", value: "Rp42 jt", stage: 1 },
  { id: "l3", name: "Koperasi Sejahtera", value: "Rp60 jt", stage: 2 },
];
const STAGES = ["Lead", "Proposal", "Deal"];
const TEAM_TASKS = [
  { id: "j1", title: "Kirim proposal PT Sinar Abadi", owner: "Account" },
  { id: "j2", title: "Rapat kickoff proyek CV Maju", owner: "Tim Proyek" },
  { id: "j3", title: "Terbitkan invoice termin 2", owner: "Keuangan" },
];

// ── Elemen kecil ─────────────────────────────────────────────────────────────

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
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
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

/** Pola QR contoh (bukan QRIS sungguhan) — berubah saat QRIS diganti di Hub. */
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
      <rect
        x={7.4}
        y={10.4}
        width={10.2}
        height={4.2}
        rx={0.8}
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth={0.25}
      />
      <text
        x={12.5}
        y={13.15}
        textAnchor="middle"
        fontSize={1.7}
        fontWeight={700}
        fill="#111111"
        fontFamily="system-ui, sans-serif"
      >
        CONTOH
      </text>
    </svg>
  );
}

const SAMPLE_ACCOUNT = "7123 4567 89";

function SyncBadge({
  children = SYNCED,
  live = false,
}: {
  children?: React.ReactNode;
  live?: boolean;
}) {
  return (
    <span
      data-dual-sync-badge={live ? "live" : undefined}
      className="kw-accent-soft kw-btn inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap"
    >
      <RefreshCw className="w-3 h-3 shrink-0" />
      {children}
    </span>
  );
}

function ProgressBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div
      className="kw-bar h-2 rounded-full overflow-hidden"
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="kw-fill h-full rounded-full transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Tombol aksi simulasi Hub (tinggi sentuh ≥40px). */
function HubAction({
  onClick,
  children,
  variant = "primary",
  action,
  disabled = false,
  full = false,
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "muted";
  action?: string;
  disabled?: boolean;
  full?: boolean;
}) {
  const tone =
    variant === "primary"
      ? "kw-primary"
      : variant === "outline"
        ? "kw-outline"
        : "kw-bar kw-muted";
  return (
    <button
      type="button"
      data-dual-action={action}
      onClick={onClick}
      aria-disabled={disabled || undefined}
      className={`${tone} kw-btn min-h-[40px] px-3 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
        full ? "w-full" : ""
      }`}
    >
      {children}
    </button>
  );
}

function StatusChip({
  on,
  children,
}: {
  on: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`kw-btn shrink-0 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${on ? "kw-soft kw-primary-text" : "kw-bar kw-muted"}`}
    >
      {children}
    </span>
  );
}

function Section({
  id,
  d,
  alt,
  eyebrow,
  title,
  children,
  anchor,
  sectionId,
}: {
  id: string;
  d: boolean;
  alt: boolean;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  anchor?: string;
  sectionId?: SectionId;
}) {
  return (
    <section
      data-dual-public={id}
      data-kw-anchor={anchor}
      data-kw-section={sectionId}
      className={`${alt ? "kw-surface" : "kw-bg"} ${sectionPad(d)}`}
    >
      <SectionTitle d={d} eyebrow={eyebrow} title={title} />
      {children}
    </section>
  );
}

// ── Sisi 1: Website Publik — seksi khusus blueprint ─────────────────────────

interface PublicProps {
  bp: DualBlueprint;
  base: ShellBase;
  d: boolean;
  alt: () => boolean;
  hub: BlueprintHub;
  onNotify: (m: string) => void;
}

function PublicPrograms({ bp, base, d, alt, hub, onNotify }: PublicProps) {
  return (
    <Section
      id="programs"
      anchor="dual-feature"
      d={d}
      alt={alt()}
      eyebrow="Program & Progress Donasi"
      title="Program kebaikan yang sedang berjalan"
    >
      <div
        className={`grid ${dm(d, "grid-cols-2 gap-5", "grid-cols-1 gap-4")}`}
      >
        {PROGRAMS.map((p) => {
          const collected = p.collected + hub.count(`real:${p.id}`);
          const pct = pctOf(collected, p.target);
          return (
            <article
              key={p.id}
              data-dual-program={p.id}
              className="kw-card kw-border kw-surface overflow-hidden"
            >
              <Photo
                scene={p.scene}
                label={p.name}
                className={dm(d, "h-36", "h-32")}
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="kw-head font-bold text-[15px] leading-snug min-w-0">
                    {p.name}
                  </h3>
                  <SyncBadge live={hub.count(`real:${p.id}`) > 0}>
                    Tersinkron dari Hub
                  </SyncBadge>
                </div>
                <div className="mt-3">
                  <ProgressBar pct={pct} label={`Capaian ${p.name}`} />
                </div>
                <div className="mt-2 flex items-end justify-between gap-2 text-[12px]">
                  <span className="min-w-0">
                    <span className="kw-muted block text-[10.5px]">
                      Terkumpul
                    </span>
                    <span
                      data-dual-collected
                      className="kw-head font-bold tabular-nums"
                    >
                      {idr(collected)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="kw-muted block text-[10.5px]">
                      Target {idr(p.target)}
                    </span>
                    <span className="kw-primary-text font-bold tabular-nums">
                      {pct}%
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNotify(waNotice(base))}
                  className="kw-primary kw-btn mt-3 w-full min-h-[40px] text-[13px] font-semibold cursor-pointer"
                >
                  Donasi Sekarang
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="kw-muted text-[11px] mt-3">
        Realisasi dana diperbarui {bp.roleFinance} dari {bp.hubName}.
      </p>
    </Section>
  );
}

function PublicPpdb({ bp, base, d, hub, onNotify }: PublicProps) {
  const verified =
    PPDB_BASE_VERIFIED +
    APPLICANTS.filter((a) => hub.flag(`verif:${a.id}`)).length;
  const left = PPDB_QUOTA - verified;
  return (
    <section
      data-dual-public="ppdb"
      data-kw-anchor="dual-feature"
      className={`kw-grad-soft border-b kw-border ${sectionPad(d)}`}
    >
      <div
        className={dm(
          d,
          "grid grid-cols-[1fr_340px] gap-10 items-center",
          "space-y-5",
        )}
      >
        <div className="min-w-0">
          <span className="kw-accent-soft kw-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full kw-fill" /> Pendaftaran
            Aktif
          </span>
          <h2
            className={`kw-head font-bold mt-3 ${dm(d, "text-[28px] leading-tight", "text-xl leading-snug")}`}
          >
            PPDB {base.ctx.nama} Tahun Ajaran Baru
          </h2>
          <ol
            className={`mt-4 grid ${dm(d, "grid-cols-4 gap-3", "grid-cols-2 gap-2.5")}`}
          >
            {bp.flow.map((step, i) => (
              <li
                key={step}
                className="kw-card kw-border kw-surface px-3 py-2.5"
              >
                <span className="kw-primary-text text-[11px] font-bold tabular-nums">
                  Tahap {i + 1}
                </span>
                <span className="kw-head block text-[12.5px] font-semibold leading-snug mt-0.5">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="kw-card kw-border kw-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="kw-head text-sm font-bold">Kuota Tersedia</span>
            <SyncBadge live={verified > PPDB_BASE_VERIFIED}>
              Live dari Hub
            </SyncBadge>
          </div>
          <p className="mt-3">
            <span
              data-dual-quota
              className={`kw-head font-bold tabular-nums ${dm(d, "text-[40px]", "text-[34px]")}`}
            >
              {left}
            </span>
            <span className="kw-muted text-[13px]">
              {" "}
              kursi dari {PPDB_QUOTA}
            </span>
          </p>
          <div className="mt-2">
            <ProgressBar
              pct={pctOf(verified, PPDB_QUOTA)}
              label="Kuota terisi"
            />
          </div>
          <p className="kw-muted text-[11px] mt-2 tabular-nums">
            {verified} pendaftar sudah diverifikasi panitia
          </p>
          <button
            type="button"
            onClick={() => onNotify(waNotice(base, "panitia PPDB"))}
            className="kw-primary kw-btn mt-4 w-full min-h-[44px] text-[13px] font-semibold cursor-pointer"
          >
            Daftar Sekarang
          </button>
        </div>
      </div>
    </section>
  );
}

function PublicSlots({ base, d, alt, hub, onNotify }: PublicProps) {
  const slots = SLOTS.map((s) => ({
    ...s,
    full: hub.flag(`toggled:${s.id}`) ? !s.full : s.full,
  }));
  const open = slots.filter((s) => !s.full).length;
  return (
    <Section
      id="slots"
      anchor="dual-feature"
      d={d}
      alt={alt()}
      eyebrow="Jadwal Praktik Hari Ini"
      title="Pilih slot yang masih tersedia"
    >
      <div
        className={`kw-card kw-border kw-surface ${dm(d, "p-6 grid grid-cols-[260px_1fr] gap-8 items-start", "p-4 space-y-4")}`}
      >
        <div className="min-w-0">
          <span className="kw-soft kw-btn w-10 h-10 inline-flex items-center justify-center">
            <CalendarClock className="kw-primary-text w-5 h-5" />
          </span>
          <p className="kw-head font-bold text-[15px] mt-3">
            Praktisi Umum · {base.ctx.nama}
          </p>
          <p className="kw-muted text-[12px] mt-0.5">
            Senin–Sabtu · {base.ctx.kota}
          </p>
          <p className="mt-3 flex items-center gap-2">
            <span
              data-dual-open-slots
              className="kw-head font-bold text-[22px] tabular-nums"
            >
              {open}
            </span>
            <span className="kw-muted text-[12px]">slot terbuka</span>
            <SyncBadge live={slots.some((s) => hub.flag(`toggled:${s.id}`))}>
              Live dari Hub
            </SyncBadge>
          </p>
        </div>
        <div>
          <div
            className={`grid ${dm(d, "grid-cols-3 gap-2.5", "grid-cols-3 gap-2")}`}
          >
            {slots.map((s) => (
              <button
                key={s.id}
                type="button"
                data-dual-slot={s.id}
                data-full={s.full ? "true" : "false"}
                onClick={() =>
                  onNotify(
                    s.full
                      ? `Slot ${s.time} sudah penuh. Pilih slot lain.`
                      : waNotice(base, `admin untuk janji pukul ${s.time}`),
                  )
                }
                className={`kw-btn min-h-[44px] px-2 text-[13px] font-semibold tabular-nums border cursor-pointer ${
                  s.full
                    ? "kw-bar kw-muted border-transparent line-through"
                    : "kw-border kw-bg kw-primary-text"
                }`}
              >
                {s.time}
                <span className="block text-[10px] font-medium no-underline">
                  {s.full ? "Penuh" : "Tersedia"}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNotify(waNotice(base, "admin janji temu"))}
            className="kw-primary kw-btn mt-4 w-full min-h-[44px] text-[13px] font-semibold cursor-pointer"
          >
            Buat Janji
          </button>
        </div>
      </div>
    </Section>
  );
}

function PublicMenu({ base, d, alt, hub, onNotify }: PublicProps) {
  const promoOn = !hub.flag("promo-off");
  return (
    <>
      {promoOn && (
        <div
          data-dual-public="promo"
          className={`kw-accent-soft ${dm(d, "px-12 py-4", "px-5 py-3.5")}`}
        >
          <div
            className={dm(
              d,
              "flex items-center justify-between gap-4",
              "space-y-1",
            )}
          >
            <p className="text-[13px] font-bold">
              Promo Hari Ini: Paket Makan Siang hemat 20% sampai pukul 14.00
            </p>
            <SyncBadge live={false}>Diatur dari Hub</SyncBadge>
          </div>
        </div>
      )}
      <Section
        id="menu"
        anchor="dual-feature"
        d={d}
        alt={alt()}
        eyebrow="Menu Digital"
        title="Menu favorit & ketersediaan hari ini"
      >
        <div
          className={`grid ${dm(d, "grid-cols-4 gap-4", "grid-cols-1 gap-3")}`}
        >
          {MENU.map((m) => {
            const soldOut = hub.flag(`toggled:${m.id}`)
              ? !m.soldOut
              : m.soldOut;
            return (
              <article
                key={m.id}
                data-dual-menu={m.id}
                data-soldout={soldOut ? "true" : "false"}
                className={`kw-card kw-border kw-surface overflow-hidden ${dm(d, "", "flex")}`}
              >
                <Photo
                  scene={m.scene}
                  label={m.name}
                  className={`shrink-0 ${dm(d, "h-28", "w-24 min-h-[92px]")} ${soldOut ? "opacity-50" : ""}`}
                />
                <div className="p-3 min-w-0 flex-1">
                  <StatusChip on={!soldOut}>
                    {soldOut ? "Habis" : "Tersedia"}
                  </StatusChip>
                  <p className="kw-head font-bold text-[13.5px] leading-snug mt-1.5">
                    {m.name}
                  </p>
                  <p className="kw-primary-text font-bold text-[13px] tabular-nums mt-0.5">
                    {idr(m.price)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onNotify(waNotice(base))}
          className={`kw-primary kw-btn mt-4 min-h-[44px] px-5 inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold cursor-pointer ${dm(d, "", "w-full")}`}
        >
          <MessageCircle className="w-4 h-4" /> Pesan / Reservasi via WA
        </button>
      </Section>
    </>
  );
}

function PublicCatalog({ base, d, alt, hub, onNotify }: PublicProps) {
  const synced = hub.flag("catalog-synced");
  return (
    <Section
      id="catalog"
      anchor="dual-feature"
      d={d}
      alt={alt()}
      eyebrow="Katalog Produk"
      title="Produk pilihan & stok terkini"
    >
      <div
        className={`grid ${dm(d, "grid-cols-2 gap-3 mb-5", "grid-cols-1 gap-2.5 mb-4")}`}
        data-dual-public="promo-collection"
      >
        {[
          "Diskon 15% Koleksi Linen",
          "Gratis ongkir min. belanja Rp300.000",
        ].map((promo) => (
          <div
            key={promo}
            className="kw-accent-soft kw-card px-4 py-3 text-[13px] font-bold"
          >
            {promo}
          </div>
        ))}
      </div>
      <div
        className={`grid ${dm(d, "grid-cols-4 gap-4", "grid-cols-1 gap-3")}`}
      >
        {PRODUCTS.map((p) => {
          const price = synced ? p.newPrice : p.price;
          const stock = synced ? p.newStock : p.stock;
          return (
            <article
              key={p.id}
              data-dual-product={p.id}
              className={`kw-card kw-border kw-surface overflow-hidden ${dm(d, "", "flex")}`}
            >
              <Photo
                scene={p.scene}
                label={p.name}
                className={`shrink-0 ${dm(d, "h-32", "w-24 min-h-[92px]")}`}
              />
              <div className="p-3 min-w-0 flex-1">
                <p className="kw-head font-bold text-[13.5px] leading-snug">
                  {p.name}
                </p>
                <p className="mt-0.5 text-[13px] tabular-nums">
                  <span data-dual-price className="kw-primary-text font-bold">
                    {idr(price)}
                  </span>
                  {price < p.price && (
                    <span className="kw-muted line-through text-[11px] ml-1.5">
                      {idr(p.price)}
                    </span>
                  )}
                </p>
                <p
                  data-dual-stock
                  className="kw-muted text-[11px] mt-0.5 tabular-nums"
                >
                  Stok {stock}
                  {stock <= 5 ? " · hampir habis" : ""}
                </p>
              </div>
            </article>
          );
        })}
      </div>
      <div
        className={`mt-4 ${dm(d, "flex items-center gap-3", "space-y-2.5")}`}
      >
        <button
          type="button"
          onClick={() => onNotify(waNotice(base))}
          className={`kw-primary kw-btn min-h-[44px] px-5 inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold cursor-pointer ${dm(d, "", "w-full")}`}
        >
          <MessageCircle className="w-4 h-4" /> Order via WA
        </button>
        {synced && (
          <SyncBadge live>Harga & stok baru tersinkron dari Hub</SyncBadge>
        )}
      </div>
    </Section>
  );
}

function PublicPortfolio({ base, d, alt, onNotify }: PublicProps) {
  return (
    <>
      <Section
        id="portfolio"
        anchor="dual-feature"
        d={d}
        alt={alt()}
        eyebrow="Portofolio Studi Kasus"
        title="Hasil kerja untuk klien kami"
      >
        <div
          className={`grid ${dm(d, "grid-cols-3 gap-5", "grid-cols-1 gap-4")}`}
        >
          {CASES.map((c) => (
            <article
              key={c.id}
              data-dual-case={c.id}
              className="kw-card kw-border kw-surface overflow-hidden"
            >
              <Photo
                scene={c.scene}
                label={c.title}
                className={dm(d, "h-32", "h-28")}
              />
              <div className="p-4">
                <p className="kw-head font-bold text-[14px] leading-snug">
                  {c.title}
                </p>
                <p className="kw-primary-text text-[12px] font-semibold mt-1">
                  {c.result}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section
        id="packages"
        d={d}
        alt={alt()}
        eyebrow="Paket Layanan"
        title="Pilih skema kerja sama"
      >
        <div
          className={`grid ${dm(d, "grid-cols-3 gap-4", "grid-cols-1 gap-3")}`}
        >
          {PACKAGES.map((p) => (
            <div
              key={p.name}
              className={`kw-card kw-border kw-surface p-4 ${p.highlight ? "kw-ring" : ""}`}
            >
              <p className="kw-head font-bold text-[14px]">{p.name}</p>
              <p className="kw-primary-text font-bold text-[15px] mt-1">
                {p.price}
              </p>
              <ul className="mt-2.5 space-y-1.5">
                {p.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-1.5 text-[12px]">
                    <CircleCheck className="kw-primary-text w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span className="kw-muted">{pt}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onNotify(waNotice(base))}
                className={`${p.highlight ? "kw-primary" : "kw-outline"} kw-btn mt-3 w-full min-h-[40px] text-[12.5px] font-semibold cursor-pointer`}
              >
                Minta Penawaran
              </button>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

const PUBLIC_FEATURE: Record<
  DualBlueprintId,
  (p: PublicProps) => React.ReactNode
> = {
  "yayasan-transparansi": (p) => <PublicPrograms {...p} />,
  "pendidikan-ppdb": (p) => <PublicPpdb {...p} />,
  "klinik-booking": (p) => <PublicSlots {...p} />,
  "fnb-operasional": (p) => <PublicMenu {...p} />,
  "retail-katalog": (p) => <PublicCatalog {...p} />,
  "jasa-proyek-korporasi": (p) => <PublicPortfolio {...p} />,
};

function PublicArticles({ bp, base, d, alt, hub, onNotify }: PublicProps) {
  const items = bp.articles.filter(
    (a) => a.published || hub.flag(`pub:${a.id}`),
  );
  const fresh = (id: string) => hub.flag(`pub:${id}`);
  const ordered = [
    ...items.filter((a) => fresh(a.id)),
    ...items.filter((a) => !fresh(a.id)),
  ];
  return (
    <Section
      id="articles"
      anchor="dual-articles"
      d={d}
      alt={alt()}
      eyebrow={bp.articlesEyebrow}
      title={bp.articlesTitle}
    >
      <div
        className={`grid ${dm(d, ordered.length > 2 ? "grid-cols-3 gap-5" : "grid-cols-2 gap-5", "grid-cols-1 gap-4")}`}
      >
        {ordered.map((a) => (
          <button
            key={a.id}
            type="button"
            data-dual-article={a.id}
            onClick={() =>
              onNotify(
                "Di website asli, kartu ini membuka artikel lengkap yang ditulis tim di Hub Internal.",
              )
            }
            className={`kw-card kw-border kw-surface text-left overflow-hidden cursor-pointer ${dm(d, "", "flex gap-3 items-stretch")}`}
          >
            <Photo
              scene={a.scene}
              label={base.t(a.title)}
              className={`shrink-0 ${dm(d, "h-32 w-full", "w-28 min-h-[96px]")}`}
            />
            <span className={`block min-w-0 ${dm(d, "p-4", "py-3 pr-3")}`}>
              <SyncBadge live={fresh(a.id)}>Terbit otomatis dari Hub</SyncBadge>
              <span
                className={`kw-head block font-bold leading-snug mt-2 ${dm(d, "text-[15px]", "text-sm")}`}
              >
                {base.t(a.title)}
              </span>
              <span className="kw-muted block text-[11px] mt-1">
                {a.tag} · {fresh(a.id) ? "Baru saja" : a.meta}
              </span>
            </span>
          </button>
        ))}
      </div>
    </Section>
  );
}

function PublicQris({ bp, base, d, alt, hub, onNotify }: PublicProps) {
  const merchant = base.ctx.nama.toUpperCase();
  return (
    <section
      data-kw-anchor="dual-qris"
      data-dual-public="qris"
      className={`${alt() ? "kw-surface" : "kw-bg"} ${sectionPad(d)}`}
    >
      <div
        className={dm(
          d,
          "grid grid-cols-[1fr_360px] gap-10 items-center",
          "space-y-5",
        )}
      >
        <div className="min-w-0">
          <SectionTitle d={d} eyebrow={bp.qrisEyebrow} title={bp.qrisTitle} />
          <p
            className={`kw-muted leading-relaxed ${dm(d, "text-[15px] max-w-lg", "text-[13px]")}`}
          >
            {bp.qrisLead}
          </p>
          <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Alur kerja">
            {bp.flow.map((step, i) => (
              <li
                key={step}
                className="kw-bar kw-btn px-2.5 py-1 text-[11px] font-semibold"
              >
                <span className="kw-primary-text tabular-nums">{i + 1}.</span>{" "}
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div
          data-dual-qris-card
          className="kw-card kw-border kw-surface p-5 w-full"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="kw-head text-sm font-bold tracking-[0.06em]">
              QRIS
            </span>
            <SyncBadge live={hub.qrisVersion > 0}>Resmi</SyncBadge>
          </div>
          <div className="mt-4 flex flex-col items-center text-center">
            <SampleQr
              value={`${merchant}-${bp.id}-${hub.qrisVersion}`}
              size={d ? 168 : 160}
            />
            <p
              data-dual-merchant
              className="kw-head font-bold text-[15px] mt-3 break-words max-w-full"
            >
              {merchant}
            </p>
            <p className="kw-muted text-[11px] mt-0.5 tabular-nums">
              NMID contoh · ID1025
              {String(seedOf(merchant) % 1000000).padStart(6, "0")}
            </p>
            <p
              data-dual-qris-note
              className="kw-primary-text text-[11px] font-semibold mt-2 leading-snug"
            >
              {hub.qrisVersion > 0
                ? "Baru diperbarui dari Hub · 0% biaya admin"
                : bp.qrisNote}
            </p>
          </div>
          <div className="kw-soft kw-card mt-4 px-3.5 py-2.5 text-[12px] leading-relaxed">
            <span className="kw-muted block text-[10.5px] font-semibold uppercase tracking-[0.08em]">
              {bp.accountLabel}
            </span>
            <span className="kw-head font-semibold tabular-nums">
              Bank Syariah · {SAMPLE_ACCOUNT}
            </span>
            <span className="kw-muted block truncate">
              a.n. {base.ctx.nama}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNotify(waNotice(base))}
            className="kw-primary kw-btn mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> {bp.qrisCta}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Sisi publik Dual-Portal: susunan seksi mengikuti Blueprint alur kerja aktif. */
export function DualPortalPublicShell({
  state,
  desktop: d,
  logoUrl,
  onNotify,
  onScrollTo,
}: ShellProps) {
  const base = shellBase(state);
  const bp = activeDualBlueprint(state);
  const hub = useBlueprintHub(bp);
  const { preset, ctx, t } = base;
  const wa = (who?: string) => onNotify(waNotice(base, who));

  let altIndex = 0;
  const alt = () => altIndex++ % 2 === 1;
  const props: PublicProps = { bp, base, d, alt, hub, onNotify };

  const headerEl = (
    <header
      key="header"
      data-kw-section="header"
      className="kw-bg border-b kw-border"
    >
      <div
        className={`flex items-center justify-between gap-3 ${dm(d, "px-12 h-16", "px-4 h-14")}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 34 : 30} />
          <span className="min-w-0">
            <span
              className={`kw-head font-bold block truncate ${dm(d, "text-base", "text-sm")}`}
            >
              {ctx.nama}
            </span>
            <span className="kw-muted block text-[10.5px] truncate">
              {ctx.kota}
            </span>
          </span>
        </div>
        {d && (
          <nav
            aria-label="Menu prototype"
            className="flex items-center gap-6 ml-auto mr-4"
          >
            {[
              [bp.flow[0], "dual-feature"],
              ["Berita", "dual-articles"],
              ["Pembayaran", "dual-qris"],
            ].map(([label, target]) => (
              <button
                key={label}
                type="button"
                onClick={() => onScrollTo(target)}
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

  const blueprintSections = (
    <React.Fragment key="dual-blueprint">
      {PUBLIC_FEATURE[bp.id](props)}
      <PublicArticles {...props} />
      <PublicQris {...props} />
    </React.Fragment>
  );

  const nodes: React.ReactNode[] = [];
  let injected = false;
  const inject = () => {
    if (injected) return;
    nodes.push(blueprintSections);
    injected = true;
  };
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
          primary={{
            label: t(preset.primaryCta),
            onClick: () => onScrollTo("dual-feature"),
          }}
          secondary={{
            label: "Pembayaran Resmi",
            onClick: () => onScrollTo("dual-qris"),
          }}
          onAction={(target) =>
            onScrollTo(target === "catalog" ? "dual-feature" : "dual-qris")
          }
        />,
      );
      inject();
      return;
    }
    if (id === "topbar") {
      nodes.push(
        <SectorBlock
          key={id}
          id={id}
          base={base}
          d={d}
          alt={false}
          act={{ onWa: wa, onNotify }}
        />,
      );
      return;
    }
    inject();
    nodes.push(
      <SectorBlock
        key={id}
        id={id}
        base={base}
        d={d}
        alt={alt()}
        act={{ onWa: wa, onNotify }}
        formKind={
          bp.id === "yayasan-transparansi"
            ? "donasi"
            : bp.id === "pendidikan-ppdb"
              ? "daftar"
              : "pesan"
        }
        titles={{ form: ["Kontak", "Kirim pesan ke tim kami"] }}
      />,
    );
  });
  inject();

  return (
    <div
      className="kw-root relative flex-1 flex flex-col"
      data-dual-side="publik"
      data-dual-bp={bp.id}
    >
      {nodes}
      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />
    </div>
  );
}

// ── Sisi 2: Panel Hub Internal ──────────────────────────────────────────────

type HubRole = "keuangan" | "staf";

interface HubProps {
  bp: DualBlueprint;
  base: ShellBase;
  d: boolean;
  hub: BlueprintHub;
  role: HubRole;
  onNotify: (m: string) => void;
}

function HubCard({
  icon: Icon,
  title,
  tag,
  children,
  id,
  d,
  wide = false,
}: {
  icon: LucideIcon;
  title: string;
  tag?: React.ReactNode;
  children: React.ReactNode;
  id: string;
  d: boolean;
  /** Membentang 2 kolom di desktop. */
  wide?: boolean;
}) {
  return (
    <section
      data-dual-hub-card={id}
      className={`kw-card kw-border kw-surface p-4 min-w-0 ${wide && d ? "col-span-2" : ""}`}
    >
      {/* Di layar sempit, label akses turun ke bawah judul agar judul tidak terhimpit. */}
      <div
        className={dm(
          d,
          "flex items-start justify-between gap-2",
          "flex flex-col items-start gap-2",
        )}
      >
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

function Row({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <li data-dual-row={id} className="kw-bg kw-card kw-border px-3 py-2.5">
      {children}
    </li>
  );
}

function Kpis({ items, d }: { items: [string, string][]; d: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map(([label, value]) => (
        <div
          key={label}
          data-dual-kpi
          className="kw-bg kw-card kw-border px-3 py-2.5 min-w-0"
        >
          <span className="kw-muted block text-[10.5px] leading-snug">
            {label}
          </span>
          <span
            className={`kw-head block font-bold tabular-nums mt-0.5 ${dm(d, "text-[20px]", "text-lg")}`}
          >
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

function EditorModule({
  bp,
  base,
  hub,
  onNotify,
  compact = false,
}: HubProps & { compact?: boolean }) {
  const publish = (id: string, title: string) => {
    hub.setFlag(`pub:${id}`, true);
    onNotify(`"${base.t(title)}" terbit. ${SYNCED}.`);
  };
  const list = compact ? bp.articles.slice(1) : bp.articles;
  return (
    <div data-dual-editor>
      {compact && (
        <p className="kw-muted text-[10.5px] font-semibold uppercase tracking-[0.08em] mb-1.5">
          {bp.editorTitle}
        </p>
      )}
      <ul className="space-y-2">
        {list.map((a) => {
          const live = a.published || hub.flag(`pub:${a.id}`);
          const fresh = hub.flag(`pub:${a.id}`);
          return (
            <Row key={a.id} id={a.id}>
              <div className="flex items-start justify-between gap-2">
                <span className="kw-head text-[12.5px] font-semibold leading-snug min-w-0">
                  {base.t(a.title)}
                </span>
                <span data-dual-status>
                  <StatusChip on={live}>{live ? "Terbit" : "Draft"}</StatusChip>
                </span>
              </div>
              {!live ? (
                <div className="mt-2">
                  <HubAction
                    action="publish"
                    onClick={() => publish(a.id, a.title)}
                  >
                    <Send className="w-3.5 h-3.5" /> {bp.publishLabel}
                  </HubAction>
                </div>
              ) : fresh ? (
                <span data-dual-synced className="mt-2 inline-flex">
                  <SyncBadge live />
                </span>
              ) : (
                <span className="kw-muted block text-[10.5px] mt-1">
                  {a.tag} · tampil di website
                </span>
              )}
            </Row>
          );
        })}
      </ul>
      {!compact && (
        <div className="mt-3">
          <HubAction
            variant="outline"
            full
            onClick={() =>
              onNotify(
                "Di Hub asli, tombol ini membuka editor lengkap (judul, foto, isi, jadwal terbit).",
              )
            }
          >
            <FilePenLine className="w-4 h-4" /> Tulis Konten Baru
          </HubAction>
        </div>
      )}
    </div>
  );
}

function QrisModule({
  bp,
  base,
  hub,
  role,
  onNotify,
  children,
}: HubProps & { children?: React.ReactNode }) {
  const merchant = base.ctx.nama.toUpperCase();
  const canEdit = role === "keuangan";
  const replace = () => {
    if (!canEdit) {
      onNotify(
        `Akses ditolak: hanya ${bp.roleOwner} & ${bp.roleFinance} yang dapat mengganti QRIS (${bp.rbac}).`,
      );
      return;
    }
    hub.replaceQris({
      who: bp.roleFinance,
      what: `Mengganti QRIS · nama merchant ${merchant} cocok`,
      when: "Baru saja",
    });
    onNotify(
      `QRIS baru tersimpan, nama merchant cocok, dan tercatat di Audit Log. ${SYNCED}.`,
    );
  };
  const audit: AuditEntry[] = [
    ...hub.audit,
    {
      who: bp.roleFinance,
      what: "Memverifikasi nama merchant QRIS",
      when: "3 hari lalu",
    },
    {
      who: bp.roleOwner,
      what: "Menyetujui rekening resmi",
      when: "1 minggu lalu",
    },
  ].slice(0, 3);
  return (
    <div>
      <div className="flex items-center gap-3">
        <SampleQr value={`${merchant}-${bp.id}-${hub.qrisVersion}`} size={84} />
        <div className="min-w-0">
          <span className="kw-muted block text-[10.5px] font-semibold uppercase tracking-[0.08em]">
            QRIS aktif
          </span>
          <span className="kw-head block text-[13px] font-bold break-words">
            {merchant}
          </span>
          <span className="kw-primary-text mt-1 inline-flex items-center gap-1 text-[11px] font-semibold">
            <BadgeCheck className="w-3.5 h-3.5 shrink-0" /> Nama merchant cocok
          </span>
          <span className="kw-muted block text-[10.5px] tabular-nums mt-0.5">
            Rekening contoh {SAMPLE_ACCOUNT}
          </span>
        </div>
      </div>
      <div className="mt-3">
        <HubAction
          action="replace-qris"
          variant={canEdit ? "primary" : "muted"}
          full
          onClick={replace}
          disabled={!canEdit}
        >
          {canEdit ? (
            <RefreshCw className="w-4 h-4" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          {canEdit
            ? "Ganti QRIS & Cek Nama Merchant"
            : `Terkunci · khusus ${bp.roleOwner}/${bp.roleFinance}`}
        </HubAction>
      </div>
      <div className="mt-3">
        <p className="kw-muted flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]">
          <History className="w-3.5 h-3.5" /> Audit Log
        </p>
        <ul data-dual-audit className="mt-1.5 space-y-1.5">
          {audit.map((e, i) => (
            <li key={`${e.what}-${i}`} className="text-[11.5px] leading-snug">
              <span className="kw-head font-semibold">{e.who}</span>{" "}
              <span className="kw-muted">
                · {e.what} · {e.when}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {children && (
        <div className="mt-4 pt-4 border-t kw-border">{children}</div>
      )}
    </div>
  );
}

function RbacTag({ bp }: { bp: DualBlueprint }) {
  return (
    <span
      data-dual-rbac
      className="kw-accent-soft kw-btn shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold"
    >
      <ShieldCheck className="w-3 h-3 shrink-0" /> {bp.rbac}
    </span>
  );
}

// — Modul khusus blueprint —

function CampaignModule({ base, hub, onNotify }: HubProps) {
  return (
    <ul className="space-y-2">
      {PROGRAMS.map((p) => {
        const added = hub.count(`real:${p.id}`);
        const collected = p.collected + added;
        return (
          <Row key={p.id} id={p.id}>
            <div className="flex items-center justify-between gap-2">
              <span className="kw-head text-[12.5px] font-semibold min-w-0">
                {p.name}
              </span>
              <span className="kw-muted text-[11px] tabular-nums shrink-0">
                {pctOf(collected, p.target)}%
              </span>
            </div>
            <div className="mt-1.5">
              <ProgressBar
                pct={pctOf(collected, p.target)}
                label={`Realisasi ${p.name}`}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="kw-muted text-[11px] tabular-nums">
                {idr(collected)} / {idr(p.target)}
              </span>
              <HubAction
                action="update-realisasi"
                onClick={() => {
                  hub.add(`real:${p.id}`, REALISASI_STEP);
                  onNotify(
                    `Realisasi ${p.name} +${idr(REALISASI_STEP)}. ${SYNCED}.`,
                  );
                }}
              >
                <HandCoins className="w-3.5 h-3.5" /> Update Realisasi
              </HubAction>
            </div>
            {added > 0 && (
              <span className="mt-2 inline-flex">
                <SyncBadge live />
              </span>
            )}
          </Row>
        );
      })}
      <p className="kw-muted text-[10.5px]">
        Contoh: dana {base.ctx.nama} disalurkan bertahap dan dilaporkan di
        website.
      </p>
    </ul>
  );
}

function PpdbQueueModule({ base, hub, onNotify }: HubProps) {
  return (
    <ul className="space-y-2">
      {APPLICANTS.map((a) => {
        const done = hub.flag(`verif:${a.id}`);
        return (
          <Row key={a.id} id={a.id}>
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="kw-head block text-[12.5px] font-semibold">
                  {a.name}
                </span>
                <span className="kw-muted block text-[10.5px]">
                  {base.t(a.from)} · Jalur {a.path}
                </span>
              </span>
              <StatusChip on={done}>
                {done ? "Terverifikasi" : "Menunggu"}
              </StatusChip>
            </div>
            {!done && (
              <div className="mt-2">
                <HubAction
                  action="verify"
                  onClick={() => {
                    hub.setFlag(`verif:${a.id}`, true);
                    onNotify(
                      `${a.name} terverifikasi. Sisa kuota di website berkurang. ${SYNCED}.`,
                    );
                  }}
                >
                  <UserCheck className="w-3.5 h-3.5" /> Verifikasi
                </HubAction>
              </div>
            )}
          </Row>
        );
      })}
    </ul>
  );
}

function SlotControlModule({ hub, onNotify }: HubProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {SLOTS.map((s) => {
        const full = hub.flag(`toggled:${s.id}`) ? !s.full : s.full;
        return (
          <div
            key={s.id}
            data-dual-row={s.id}
            className="kw-bg kw-card kw-border px-2.5 py-2 flex items-center justify-between gap-2"
          >
            <span className="kw-head text-[13px] font-bold tabular-nums">
              {s.time}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={!full}
              aria-label={`Slot ${s.time}: ${full ? "Penuh" : "Buka"}`}
              data-dual-action="toggle-slot"
              onClick={() => {
                hub.setFlag(`toggled:${s.id}`, !hub.flag(`toggled:${s.id}`));
                onNotify(
                  `Slot ${s.time} kini ${full ? "Buka" : "Penuh"}. ${SYNCED}.`,
                );
              }}
              className={`kw-btn min-h-[40px] min-w-[72px] px-2.5 text-[11.5px] font-bold cursor-pointer ${full ? "kw-bar kw-muted" : "kw-primary"}`}
            >
              {full ? "Penuh" : "Buka"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function BookingQueueModule({ hub, onNotify }: HubProps) {
  return (
    <ul className="space-y-2">
      {BOOKINGS.map((b) => {
        const done = hub.flag(`confirm:${b.id}`);
        return (
          <Row key={b.id} id={b.id}>
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="kw-head block text-[12.5px] font-semibold">
                  {b.name}
                </span>
                <span className="kw-muted block text-[10.5px] tabular-nums">
                  {b.time} · {b.service}
                </span>
              </span>
              <StatusChip on={done}>
                {done ? "Terkonfirmasi" : "Menunggu"}
              </StatusChip>
            </div>
            {!done && (
              <div className="mt-2">
                <HubAction
                  action="confirm-booking"
                  onClick={() => {
                    hub.setFlag(`confirm:${b.id}`, true);
                    onNotify(
                      `Jadwal ${b.name} pukul ${b.time} terkonfirmasi & pengingat WhatsApp dikirim.`,
                    );
                  }}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" /> Konfirmasi Jadwal
                </HubAction>
              </div>
            )}
          </Row>
        );
      })}
    </ul>
  );
}

function MenuStockModule({ d, hub, onNotify }: HubProps) {
  return (
    <div className={`grid ${dm(d, "grid-cols-2 gap-2", "grid-cols-1 gap-2")}`}>
      {MENU.map((m) => {
        const soldOut = hub.flag(`toggled:${m.id}`) ? !m.soldOut : m.soldOut;
        return (
          <div
            key={m.id}
            data-dual-row={m.id}
            className="kw-bg kw-card kw-border px-3 py-2 flex items-center justify-between gap-2"
          >
            <span className="min-w-0">
              <span className="kw-head block text-[12.5px] font-semibold truncate">
                {m.name}
              </span>
              <span className="kw-muted block text-[10.5px] tabular-nums">
                {idr(m.price)}
              </span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={!soldOut}
              aria-label={`${m.name}: ${soldOut ? "Habis" : "Tersedia"}`}
              data-dual-action="toggle-stock"
              onClick={() => {
                hub.setFlag(`toggled:${m.id}`, !hub.flag(`toggled:${m.id}`));
                onNotify(
                  `${m.name} kini ${soldOut ? "Tersedia" : "Habis"}. ${SYNCED}.`,
                );
              }}
              className={`kw-btn shrink-0 min-h-[40px] min-w-[84px] px-2.5 text-[11.5px] font-bold cursor-pointer ${soldOut ? "kw-bar kw-muted" : "kw-primary"}`}
            >
              {soldOut ? "Habis" : "Tersedia"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

function PromoShiftModule({ hub, onNotify }: HubProps) {
  const promoOn = !hub.flag("promo-off");
  const done = SHIFT_TASKS.filter((t) =>
    hub.flag(`task:${t.id}`) ? !t.done : t.done,
  ).length;
  return (
    <div className="space-y-3">
      <ul>
        <Row id="promo">
          <div className="flex items-start justify-between gap-2">
            <span className="kw-head text-[12.5px] font-semibold leading-snug min-w-0">
              Paket Makan Siang hemat 20%
            </span>
            <StatusChip on={promoOn}>
              {promoOn ? "Tayang" : "Nonaktif"}
            </StatusChip>
          </div>
          <div className="mt-2">
            <HubAction
              action="toggle-promo"
              variant={promoOn ? "outline" : "primary"}
              onClick={() => {
                hub.setFlag("promo-off", promoOn);
                onNotify(
                  `Promo ${promoOn ? "disembunyikan dari" : "ditampilkan di"} website. ${SYNCED}.`,
                );
              }}
            >
              {promoOn ? "Sembunyikan Promo" : "Tayangkan Promo"}
            </HubAction>
          </div>
        </Row>
      </ul>
      <div>
        <div className="flex items-center justify-between text-[12px]">
          <span className="kw-head font-semibold">Persiapan shift pagi</span>
          <span data-dual-shift className="kw-muted tabular-nums">
            {done}/{SHIFT_TASKS.length}
          </span>
        </div>
        <div className="mt-1.5">
          <ProgressBar
            pct={pctOf(done, SHIFT_TASKS.length)}
            label="Progres persiapan shift"
          />
        </div>
        <ul className="mt-2 space-y-1.5">
          {SHIFT_TASKS.map((t) => {
            const isDone = hub.flag(`task:${t.id}`) ? !t.done : t.done;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  data-dual-action="toggle-task"
                  onClick={() =>
                    hub.setFlag(`task:${t.id}`, !hub.flag(`task:${t.id}`))
                  }
                  className="w-full min-h-[40px] flex items-center gap-2 text-left text-[12px] cursor-pointer"
                >
                  <CircleCheck
                    className={`w-4 h-4 shrink-0 ${isDone ? "kw-primary-text" : "kw-muted opacity-50"}`}
                  />
                  <span
                    className={
                      isDone ? "kw-muted line-through" : "kw-head font-medium"
                    }
                  >
                    {t.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function CatalogSyncModule({ hub, onNotify }: HubProps) {
  const synced = hub.flag("catalog-synced");
  const changes = PRODUCTS.filter(
    (p) => p.newPrice !== p.price || p.newStock !== p.stock,
  );
  return (
    <div>
      <ul className="space-y-2">
        {changes.map((p) => (
          <Row key={p.id} id={p.id}>
            <span className="kw-head block text-[12.5px] font-semibold">
              {p.name}
            </span>
            <span className="kw-muted block text-[11px] tabular-nums mt-0.5">
              {p.newPrice !== p.price
                ? `Harga ${idr(p.price)} → ${idr(p.newPrice)}`
                : `Stok ${p.stock} → ${p.newStock}`}
            </span>
          </Row>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <HubAction
          action="sync-catalog"
          variant={synced ? "muted" : "primary"}
          onClick={() => {
            hub.setFlag("catalog-synced", true);
            onNotify(
              `${changes.length} perubahan harga & stok dikirim ke katalog website. ${SYNCED}.`,
            );
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" />{" "}
          {synced ? "Katalog Sudah Sinkron" : "Sinkronkan Katalog"}
        </HubAction>
        {synced && <SyncBadge live />}
      </div>
    </div>
  );
}

function OrderTrackingModule({ d, hub, onNotify }: HubProps) {
  const orders = ORDERS.map((o) => ({
    ...o,
    shipped: o.shipped || hub.flag(`ship:${o.id}`),
  }));
  const active = orders.filter((o) => !o.shipped).length;
  return (
    <div className="space-y-3">
      <Kpis
        d={d}
        items={[
          ["Omzet bulan ini", "Rp42,6 jt"],
          ["Pesanan diproses", String(active)],
        ]}
      />
      <ul className="space-y-2">
        {orders.map((o) => (
          <Row key={o.id} id={o.id}>
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                <span className="kw-head block text-[12.5px] font-semibold tabular-nums">
                  {o.code} · {o.name}
                </span>
                <span className="kw-muted block text-[10.5px] tabular-nums">
                  {idr(o.total)}
                </span>
              </span>
              <span data-dual-order-status>
                <StatusChip on={o.shipped}>
                  {o.shipped ? "Dikirim" : "Diproses"}
                </StatusChip>
              </span>
            </div>
            {!o.shipped && (
              <div className="mt-2">
                <HubAction
                  action="ship-order"
                  onClick={() => {
                    hub.setFlag(`ship:${o.id}`, true);
                    onNotify(
                      `Pesanan ${o.code} ditandai Dikirim & nomor resi dikirim ke pelanggan via WhatsApp.`,
                    );
                  }}
                >
                  <Truck className="w-3.5 h-3.5" /> Tandai Dikirim
                </HubAction>
              </div>
            )}
          </Row>
        ))}
      </ul>
    </div>
  );
}

function PpdbFinanceExtras({ d, hub }: HubProps) {
  const verified =
    PPDB_BASE_VERIFIED +
    APPLICANTS.filter((a) => hub.flag(`verif:${a.id}`)).length;
  return (
    <div className="space-y-3">
      <Kpis
        d={d}
        items={[
          ["Pendaftar masuk", "94"],
          ["Terverifikasi", String(verified)],
        ]}
      />
      <ul className="space-y-2">
        {[
          ["Rekap pembayaran pendaftaran", "Bendahara", 75],
          ["Siapkan pengumuman seleksi", "Panitia", 40],
        ].map(([title, owner, pct]) => (
          <li key={title as string}>
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="kw-head font-semibold truncate">{title}</span>
              <span className="kw-muted shrink-0 tabular-nums">{pct}%</span>
            </div>
            <div className="mt-1">
              <ProgressBar pct={pct as number} label={title as string} />
            </div>
            <span className="kw-muted block text-[10.5px] mt-0.5">{owner}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PipelineModule({ d, hub, onNotify }: HubProps) {
  const leads = LEADS.map((l) => ({
    ...l,
    stage: Math.min(2, l.stage + hub.count(`stage:${l.id}`)),
  }));
  return (
    <div
      className={dm(
        d,
        "grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4",
        "space-y-4",
      )}
    >
      <div className="min-w-0">
        <div className="grid grid-cols-3 gap-2">
          {STAGES.map((stage, i) => (
            <div
              key={stage}
              data-dual-stage={stage}
              className="kw-bg kw-card kw-border px-2.5 py-2 text-center"
            >
              <span className="kw-muted block text-[10.5px]">{stage}</span>
              <span className="kw-head block font-bold text-lg tabular-nums">
                {leads.filter((l) => l.stage === i).length}
              </span>
            </div>
          ))}
        </div>
        <ul className="mt-2.5 space-y-2">
          {leads.map((l) => (
            <Row key={l.id} id={l.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0">
                  <span className="kw-head block text-[12.5px] font-semibold truncate">
                    {l.name}
                  </span>
                  <span className="kw-muted block text-[10.5px] tabular-nums">
                    {l.value}
                  </span>
                </span>
                <span data-dual-lead-stage>
                  <StatusChip on={l.stage === 2}>{STAGES[l.stage]}</StatusChip>
                </span>
              </div>
              {l.stage < 2 && (
                <div className="mt-2">
                  <HubAction
                    action="advance-lead"
                    variant="outline"
                    onClick={() => {
                      hub.add(`stage:${l.id}`, 1);
                      onNotify(
                        `${l.name} maju ke tahap ${STAGES[l.stage + 1]}.`,
                      );
                    }}
                  >
                    Majukan ke {STAGES[l.stage + 1]}
                  </HubAction>
                </div>
              )}
            </Row>
          ))}
        </ul>
      </div>
      <div className="min-w-0">
        <p className="kw-muted text-[10.5px] font-semibold uppercase tracking-[0.08em] mb-1.5">
          Papan Tugas Tim
        </p>
        <ul className="space-y-2">
          {TEAM_TASKS.map((t) => {
            const done = hub.flag(`task:${t.id}`);
            return (
              <Row key={t.id} id={t.id}>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[12.5px] font-semibold leading-snug min-w-0 ${done ? "kw-muted line-through" : "kw-head"}`}
                  >
                    {t.title}
                  </span>
                  <StatusChip on={done}>
                    {done ? "Selesai" : t.owner}
                  </StatusChip>
                </div>
                {!done && (
                  <div className="mt-2">
                    <HubAction
                      action="finish-task"
                      onClick={() => {
                        hub.setFlag(`task:${t.id}`, true);
                        onNotify(`Tugas "${t.title}" selesai.`);
                      }}
                    >
                      <CircleCheck className="w-3.5 h-3.5" /> Tandai Selesai
                    </HubAction>
                  </div>
                )}
              </Row>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Susunan 3 modul Hub per blueprint (urutan & lebar kartu berbeda sesuai alur kerja). */
function hubLayout(p: HubProps): React.ReactNode {
  const { bp, d } = p;
  const qris = (extra?: React.ReactNode, wide = false) => (
    <HubCard
      d={d}
      id="qris"
      icon={QrCode}
      title={bp.qrisModuleTitle}
      tag={<RbacTag bp={bp} />}
      wide={wide}
    >
      {wide && d ? (
        <div className="grid grid-cols-2 gap-5">
          <QrisModule {...p} />
          <div className="min-w-0">{extra}</div>
        </div>
      ) : (
        <QrisModule {...p}>{extra}</QrisModule>
      )}
    </HubCard>
  );
  const editor = (wide = false) => (
    <HubCard
      d={d}
      id="editor"
      icon={Newspaper}
      title={bp.editorTitle}
      wide={wide}
    >
      <EditorModule {...p} />
    </HubCard>
  );
  switch (bp.id) {
    case "yayasan-transparansi":
      return (
        <>
          <HubCard
            d={d}
            id="kampanye"
            icon={HandCoins}
            title="Kelola Kampanye & Realisasi Dana"
            wide
          >
            <CampaignModule {...p} />
          </HubCard>
          {editor()}
          {qris()}
        </>
      );
    case "pendidikan-ppdb":
      return (
        <>
          <HubCard
            d={d}
            id="ppdb"
            icon={UserCheck}
            title="Antrean Verifikasi Pendaftar PPDB"
          >
            <PpdbQueueModule {...p} />
          </HubCard>
          {qris(<PpdbFinanceExtras {...p} />)}
          {editor(true)}
        </>
      );
    case "klinik-booking":
      return (
        <>
          <HubCard
            d={d}
            id="slot"
            icon={CalendarClock}
            title="Kontrol Jadwal & Kuota Slot Harian"
          >
            <SlotControlModule {...p} />
          </HubCard>
          <HubCard
            d={d}
            id="booking"
            icon={ClipboardCheck}
            title="Antrean Konfirmasi Booking"
          >
            <BookingQueueModule {...p} />
          </HubCard>
          {qris(<EditorModule {...p} compact />, true)}
        </>
      );
    case "fnb-operasional":
      return (
        <>
          <HubCard
            d={d}
            id="menu"
            icon={UtensilsCrossed}
            title="Kontrol Menu & Toggle Stok Cepat"
            wide
          >
            <MenuStockModule {...p} />
          </HubCard>
          <HubCard
            d={d}
            id="promo-shift"
            icon={SquareKanban}
            title="Kelola Promo Harian & Tugas Shift"
          >
            <PromoShiftModule {...p} />
          </HubCard>
          {qris()}
        </>
      );
    case "retail-katalog":
      return (
        <>
          <HubCard
            d={d}
            id="katalog"
            icon={ShoppingBag}
            title="Manajemen Katalog & Update Harga/Stok"
          >
            <CatalogSyncModule {...p} />
          </HubCard>
          <HubCard
            d={d}
            id="pesanan"
            icon={PackageCheck}
            title="Pelacakan Status Pesanan"
          >
            <OrderTrackingModule {...p} />
          </HubCard>
          {qris(<EditorModule {...p} compact />, true)}
        </>
      );
    case "jasa-proyek-korporasi":
      return (
        <>
          <HubCard
            d={d}
            id="pipeline"
            icon={BriefcaseBusiness}
            title="Pipeline Prospek Klien & Papan Tugas Tim"
            wide
          >
            <PipelineModule {...p} />
          </HubCard>
          {editor()}
          {qris()}
        </>
      );
  }
}

/** Sisi Hub Dual-Portal: 3 modul kerja yang berbeda per Blueprint + Pengaturan QRIS ber-RBAC. */
export function DualPortalHubShell({
  state,
  desktop: d,
  logoUrl,
  onNotify,
}: ShellProps) {
  const base = shellBase(state);
  const bp = activeDualBlueprint(state);
  const hub = useBlueprintHub(bp);
  const [role, setRole] = useState<HubRole>("keuangan");
  const p: HubProps = { bp, base, d, hub, role, onNotify };

  return (
    <div
      className="kw-root relative flex-1 flex flex-col kw-bg"
      data-dual-side="hub"
      data-dual-bp={bp.id}
    >
      <header className="kw-surface border-b kw-border">
        <div
          className={`flex items-center justify-between gap-3 ${dm(d, "px-8 h-16", "px-4 py-3 flex-wrap")}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PreviewLogo
              url={logoUrl}
              name={base.ctx.nama}
              size={d ? 34 : 30}
            />
            <span className="min-w-0">
              <span
                className={`kw-head font-bold block truncate ${dm(d, "text-[15px]", "text-sm")}`}
              >
                {bp.hubName}
              </span>
              <span className="kw-muted block text-[10.5px] truncate">
                {base.ctx.nama} · akses internal
              </span>
            </span>
          </div>
          <div
            role="radiogroup"
            aria-label="Masuk sebagai"
            className={`kw-bar kw-btn flex p-0.5 ${dm(d, "", "w-full")}`}
          >
            {(
              [
                { id: "keuangan", label: bp.roleFinance },
                { id: "staf", label: bp.roleStaff },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={role === o.id}
                data-dual-role={o.id}
                onClick={() => setRole(o.id)}
                className={`kw-btn px-3 min-h-[36px] text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${dm(d, "", "flex-1")} ${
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
        <p className="kw-eyebrow kw-accent-text text-[11px] font-bold uppercase tracking-[0.12em]">
          Panel Hub Internal · {bp.name}
        </p>
        <ol
          data-dual-flow
          className="mt-2 flex flex-wrap items-center gap-1.5"
          aria-label="Alur kerja"
        >
          {bp.flow.map((step, i) => (
            <li
              key={step}
              className="kw-surface kw-btn border kw-border px-2.5 py-1 text-[11px] font-semibold"
            >
              <span className="kw-primary-text tabular-nums">{i + 1}.</span>{" "}
              {step}
            </li>
          ))}
        </ol>
        <div
          className={`grid mt-5 items-start ${dm(d, "grid-cols-2 gap-4", "grid-cols-1 gap-3.5")}`}
        >
          {hubLayout(p)}
        </div>
      </div>
    </div>
  );
}
