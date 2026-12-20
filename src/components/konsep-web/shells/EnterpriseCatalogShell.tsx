"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { dm } from "../shared";
import {
  FrameDialog,
  PreviewFooter,
  PreviewLogo,
  SectionTitle,
  ShellHero,
  StandardSection,
  measureFrameWindow,
  sectionPad,
  shellBase,
  waNotice,
  type FrameWindow,
  type ShellBase,
  type ShellProps,
} from "./previewKit";

const VARIANTS = ["", " — Varian Industri", " — Kemasan Grosir"];
const QUALITY = ["Standar SNI", "ISO 9001", "Garansi Resmi", "Produk Lokal"];
const TOTAL_PRODUCTS = 540;

interface Product {
  sku: string;
  name: string;
  category: string;
  price: string;
  ready: boolean;
  quality: string;
  minOrder: number;
}

/** Shell 5 — Katalog Besar & Solusi Korporasi: pencarian lebar, filter, SKU, dan keranjang penawaran (RFQ). */
export function EnterpriseCatalogShell({ state, desktop: d, logoUrl, onNotify, onPathChange, onScrollTo }: ShellProps) {
  const base = shellBase(state);
  const { preset, ctx, t, Icon } = base;
  const rootRef = useRef<HTMLDivElement>(null);

  const products: Product[] = VARIANTS.flatMap((suffix, v) =>
    preset.items.map((it, i) => ({
      sku: `SKU-${preset.id.slice(0, 3).toUpperCase()}-${String(1001 + v * 10 + i)}`,
      name: `${t(it.name)}${suffix}`,
      category: t(it.category),
      price: it.price,
      ready: (i + v) % 4 !== 3,
      quality: QUALITY[(i + v) % QUALITY.length],
      minOrder: [1, 5, 10, 20][(i + v) % 4],
    }))
  );
  const categories = Array.from(new Set(products.map((p) => p.category)));

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("Semua");
  const [readyOnly, setReadyOnly] = useState(false);
  const [qualities, setQualities] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [drawer, setDrawer] = useState<FrameWindow | null>(null);

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q)) &&
      (dept === "Semua" || p.category === dept) &&
      (!readyOnly || p.ready) &&
      (qualities.length === 0 || qualities.includes(p.quality))
    );
  });
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const wa = (who?: string) => onNotify(waNotice(base, who));

  const addToCart = (p: Product) => {
    setCart((c) => ({ ...c, [p.sku]: (c[p.sku] ?? 0) + p.minOrder }));
    onNotify(`${p.name} ditambahkan ke Keranjang Penawaran.`);
  };
  const changeQty = (sku: string, delta: number) =>
    setCart((c) => {
      const next = { ...c, [sku]: Math.max(0, (c[sku] ?? 0) + delta) };
      if (next[sku] === 0) delete next[sku];
      return next;
    });
  const openCart = () => {
    setDrawer(measureFrameWindow(rootRef.current));
    onPathChange("/penawaran");
  };
  const closeCart = () => {
    setDrawer(null);
    onPathChange("/katalog");
  };

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider kw-muted mb-2">Departemen</p>
        <ul className="space-y-0.5">
          {["Semua", ...categories].map((c) => {
            const count = c === "Semua" ? TOTAL_PRODUCTS : Math.round(TOTAL_PRODUCTS / categories.length);
            return (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setDept(c)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 h-8 kw-btn text-[13px] text-left cursor-pointer ${
                    dept === c ? "kw-soft kw-primary-text font-semibold" : ""
                  }`}
                >
                  <span className="truncate">{c}</span>
                  <span className="kw-muted text-[11px] tabular-nums">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider kw-muted mb-2">Status Stok</p>
        <label className="flex items-center gap-2 text-[13px] cursor-pointer">
          <input type="checkbox" checked={readyOnly} onChange={() => setReadyOnly((r) => !r)} className="w-4 h-4 accent-[var(--kw-p)]" />
          Ready Stock saja
        </label>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider kw-muted mb-2">Merek & Standar Mutu</p>
        <div className="space-y-1.5">
          {QUALITY.map((q) => (
            <label key={q} className="flex items-center gap-2 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={qualities.includes(q)}
                onChange={() => setQualities((s) => (s.includes(q) ? s.filter((x) => x !== q) : [...s, q]))}
                className="w-4 h-4 accent-[var(--kw-p)]"
              />
              {q}
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const cartButton = (
    <button
      type="button"
      onClick={openCart}
      className={`relative kw-primary kw-btn font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${dm(d, "h-10 px-4 text-[13px]", "h-9 px-3 text-xs")}`}
    >
      <FileText className="w-4 h-4" />
      {d ? "Keranjang Penawaran" : "RFQ"}
      <span className="kw-surface kw-text rounded-full min-w-5 h-5 px-1 text-[10px] font-bold flex items-center justify-center tabular-nums">
        {cartCount}
      </span>
    </button>
  );

  const searchBox = (
    <label className={`kw-input kw-btn flex items-center gap-2 px-3 ${dm(d, "h-10 flex-1 max-w-[440px]", "h-10 w-full")}`}>
      <Search className="w-4 h-4 kw-muted shrink-0" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Cari ${TOTAL_PRODUCTS}+ produk, SKU, atau merek…`}
        aria-label="Cari produk katalog"
        className="bg-transparent outline-none text-sm w-full min-w-0"
      />
    </label>
  );

  const contentIds = base.enabled.filter((id) => id !== "catalog");

  const headerEl = (
    <React.Fragment key="header">
      {/* Bar utilitas B2B */}
      <div className={`flex items-center gap-x-5 gap-y-1 flex-wrap text-[11px] font-medium ${dm(d, "px-8 h-9", "px-4 py-2")}`} style={{ background: "var(--kw-text)", color: "var(--kw-bg)" }}>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" /> Gudang & kantor: {preset.hours}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5" /> Pengiriman ke seluruh Indonesia
        </span>
        <button type="button" onClick={openCart} className={`inline-flex items-center gap-1 font-semibold underline underline-offset-2 cursor-pointer ${dm(d, "ml-auto", "")}`}>
          Minta Penawaran Grosir <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Header dengan pencarian lebar */}
      <header data-kw-section="header" className="kw-surface border-b kw-border">
        <div className={`flex items-center gap-4 ${dm(d, "px-8 h-[68px]", "px-4 h-14 justify-between")}`}>
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <PreviewLogo url={logoUrl} name={ctx.nama} size={d ? 36 : 30} />
            <span className={`kw-head font-bold truncate ${dm(d, "text-base max-w-[180px]", "text-sm max-w-[150px]")}`}>{ctx.nama}</span>
          </div>
          {d && <div className="flex-1 flex justify-center">{searchBox}</div>}
          {cartButton}
        </div>
        {!d && <div className="px-4 pb-3">{searchBox}</div>}
      </header>
    </React.Fragment>
  );

  const heroEl = (
    <ShellHero
      key="hero"
      base={base}
      d={d}
      layout="split"
      badge={
        <span className="kw-accent-soft inline-flex items-center gap-1.5 px-3 py-1 kw-btn text-[11px] font-semibold">
          <Truck className="w-3.5 h-3.5" /> Harga khusus pembelian partai besar
        </span>
      }
      primary={{ label: "Minta Penawaran Grosir", onClick: openCart }}
      secondary={{ label: "Lihat Katalog", onClick: () => onScrollTo("catalog") }}
    />
  );

  // Katalog B2B 2 kolom
  const catalogEl = (
      <section key="catalog" data-kw-section="catalog" className={dm(d, "px-8 py-7 flex gap-6 items-start", "px-4 py-5")}>
        {d ? (
          <aside className="w-56 shrink-0 kw-surface kw-card border kw-border p-4">{filterPanel}</aside>
        ) : (
          <div className="mb-4">
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
              className="kw-outline kw-btn h-9 px-3 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter Departemen & Stok
            </button>
            {filtersOpen && <div className="kw-surface kw-card border kw-border p-4 mt-2">{filterPanel}</div>}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="kw-muted text-xs tabular-nums">
              Menampilkan {filtered.length} dari {TOTAL_PRODUCTS} produk
            </p>
            {dept !== "Semua" && (
              <button type="button" onClick={() => setDept("Semua")} className="kw-primary-text text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                {dept} <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-2")}`}>
            {filtered.map((p) => (
              <article key={p.sku} className="kw-surface kw-card border kw-border flex flex-col overflow-hidden">
                <div className={`kw-grad-soft relative flex items-center justify-center ${dm(d, "h-24", "h-16")}`}>
                  <Icon className="w-7 h-7 kw-primary-text opacity-60" />
                  <span
                    className={`absolute top-2 left-2 kw-btn px-1.5 py-0.5 text-[9px] font-bold ${p.ready ? "kw-primary" : "kw-accent-soft"}`}
                  >
                    {p.ready ? "Ready Stock" : "Inden 7 Hari"}
                  </span>
                </div>
                <div className={`flex-1 flex flex-col ${dm(d, "p-3.5", "p-2.5")}`}>
                  <p className="kw-muted text-[10px] font-semibold tabular-nums">{p.sku}</p>
                  <p className={`font-semibold leading-snug mt-0.5 ${dm(d, "text-[13px]", "text-xs")}`}>{p.name}</p>
                  <p className="kw-muted text-[10px] mt-1 leading-snug">
                    {p.quality} · Min. {p.minOrder}
                  </p>
                  <p className={`kw-primary-text font-bold tabular-nums mt-auto pt-2 ${dm(d, "text-sm", "text-xs")}`}>{p.price}</p>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className={`kw-outline kw-btn font-semibold mt-2 inline-flex items-center justify-center gap-1 cursor-pointer ${dm(d, "h-8 text-xs", "h-8 text-[10px]")}`}
                  >
                    <Plus className="w-3.5 h-3.5" /> {d ? "Tambah ke Penawaran" : "Penawaran"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <p className="kw-muted text-sm text-center py-10">Tidak ada produk yang cocok dengan filter.</p>}
        </div>
      </section>
  );

  return (
    <div ref={rootRef} className="kw-root relative flex-1 flex flex-col">
      {base.blocks.map((id) => {
        if (id === "header") return headerEl;
        if (id === "hero") return heroEl;
        if (id === "catalog") return catalogEl;
        if (id === "form" || id === "floatwa") return null;
        return <EnterpriseSection key={id} id={id} base={base} d={d} alt={contentIds.indexOf(id) % 2 === 0} onWa={wa} />;
      })}

      <PreviewFooter base={base} d={d} logoUrl={logoUrl} />

      {drawer && (
        <FrameDialog d={d} frame={drawer} placement="right" onClose={closeCart} label="Keranjang Penawaran Grosir">
          <div className="p-4 border-b kw-border flex items-center justify-between gap-2">
            <div>
              <p className="kw-head font-bold">Keranjang Penawaran Grosir</p>
              <p className="kw-muted text-xs tabular-nums">{cartCount} unit · harga final dikirim tim sales</p>
            </div>
            <button type="button" aria-label="Tutup keranjang" onClick={closeCart} className="kw-btn w-8 h-8 flex items-center justify-center cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {cartCount === 0 ? (
              <div className="text-center py-10">
                <PackageCheck className="w-9 h-9 mx-auto kw-muted" />
                <p className="text-sm font-semibold mt-3">Keranjang masih kosong</p>
                <p className="kw-muted text-xs mt-1">Klik “Tambah ke Penawaran” pada produk.</p>
              </div>
            ) : (
              products
                .filter((p) => cart[p.sku])
                .map((p) => (
                  <div key={p.sku} className="kw-bg kw-card border kw-border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold leading-snug">{p.name}</p>
                        <p className="kw-muted text-[10px] tabular-nums">
                          {p.sku} · {p.price}
                        </p>
                      </div>
                      <button type="button" aria-label={`Hapus ${p.name}`} onClick={() => changeQty(p.sku, -cart[p.sku])} className="kw-muted cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button type="button" aria-label="Kurangi" onClick={() => changeQty(p.sku, -1)} className="kw-outline kw-btn w-7 h-7 flex items-center justify-center cursor-pointer">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-semibold tabular-nums min-w-8 text-center">{cart[p.sku]}</span>
                      <button type="button" aria-label="Tambah" onClick={() => changeQty(p.sku, 1)} className="kw-outline kw-btn w-7 h-7 flex items-center justify-center cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
          <div className="p-4 border-t kw-border space-y-2">
            <button
              type="button"
              disabled={cartCount === 0}
              onClick={() => {
                onNotify(`Simulasi: permintaan penawaran ${cartCount} unit dikirim ke tim sales ${ctx.nama}.`);
                setCart({});
                closeCart();
              }}
              className="kw-primary kw-btn w-full h-11 text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Kirim Permintaan Penawaran
            </button>
            <p className="kw-muted text-[11px] text-center">Penawaran resmi (PDF) dikirim maks. 1×24 jam kerja.</p>
          </div>
        </FrameDialog>
      )}
    </div>
  );
}

function EnterpriseSection({
  id,
  base,
  d,
  alt,
  onWa,
}: {
  id: ReturnType<typeof shellBase>["enabled"][number];
  base: ShellBase;
  d: boolean;
  alt: boolean;
  onWa: (who?: string) => void;
}) {
  const { preset, ctx, t, wa } = base;
  const pad = sectionPad(d);
  const bgAlt = alt ? "kw-surface" : "";
  const card = alt ? "kw-bg" : "kw-surface";

  if (id === "location") {
    const roles = ["Penawaran Proyek & Tender", "Distributor & Reseller", "Layanan Purna Jual"];
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Tim Sales" title="Hubungi Tim Sales Kami" />
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {preset.admins.slice(0, 3).map((admin, i) => (
            <div key={admin} className={`kw-card border kw-border p-4 ${card}`}>
              <div className="flex items-center gap-2.5">
                <span className="kw-primary rounded-full w-9 h-9 flex items-center justify-center text-xs font-bold shrink-0">{`A${i + 1}`}</span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold truncate">Admin {i + 1}</p>
                  <p className="kw-muted text-[11px] truncate">{admin}</p>
                </div>
              </div>
              <p className="kw-muted text-xs mt-2.5">{roles[i]}</p>
              <button
                type="button"
                onClick={() => onWa(`Admin ${i + 1}`)}
                className="kw-primary kw-btn w-full h-9 mt-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {wa}
              </button>
            </div>
          ))}
        </div>
        <p className="kw-muted text-xs mt-3">
          Gudang & kantor pusat: {ctx.nama}, {ctx.kota} · {preset.hours}
        </p>
      </section>
    );
  }

  if (id === "gallery") {
    const articles = [
      [`Panduan Memilih ${t(preset.items[0].name)} untuk Proyek`, "Panduan", "6 menit"],
      [`Cara Menghitung Kebutuhan ${t(preset.items[1].category)} secara Efisien`, "Tips Pengadaan", "4 menit"],
      [`Standar Mutu yang Wajib Dicek Sebelum Membeli Partai Besar`, "Standar Industri", "5 menit"],
    ];
    return (
      <section data-kw-section={id} className={`${pad} ${bgAlt}`}>
        <SectionTitle d={d} eyebrow="Artikel & Panduan Industri" title="Wawasan untuk Tim Pengadaan" />
        <div className={`grid gap-3 ${dm(d, "grid-cols-3", "grid-cols-1")}`}>
          {articles.map(([title, tag, read], i) => (
            <article key={title} className={`kw-card border kw-border overflow-hidden ${card}`}>
              <div className={`flex items-center justify-center ${i % 2 ? "kw-grad-soft" : "kw-grad"} ${dm(d, "h-28", "h-20")}`}>
                <BookOpen className="w-7 h-7 opacity-60" />
              </div>
              <div className="p-4">
                <p className="kw-accent-text text-[10px] font-bold uppercase tracking-wider">{tag}</p>
                <p className="text-[13px] font-semibold leading-snug mt-1">{title}</p>
                <p className="kw-muted text-[11px] mt-2 tabular-nums">Waktu baca {read}</p>
              </div>
            </article>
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
      titles={{
        stats: ["Skala Bisnis", "Dipercaya Industri"],
        about: ["Profil Perusahaan", `Tentang ${ctx.nama}`],
        advantages: ["Standar Mutu", "Kualitas & Sertifikasi"],
        steps: ["Alur Pengadaan", "Dari Permintaan hingga Pengiriman"],
        pricing: ["Harga Grosir", "Skema Harga Partai Besar"],
        testimonials: ["Klien Korporat", "Dipercaya Perusahaan"],
        faq: ["FAQ Pengadaan", "Pertanyaan Seputar Pemesanan"],
      }}
    />
  );
}
