"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSitePathname } from "@/lib/useSitePathname";
import { ChevronDown, MessageCircle, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  NAV_ENTRIES,
  isEntryActive,
  navDrawerStore,
  type NavEntry,
  type NavLinkItem,
} from "@/config/navigation";

const STANDALONE_PREFIXES = ["/order", "/daftar", "/pay", "/status", "/monitor", "/demo-dashboard"];

export function isStandaloneRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return STANDALONE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const HOVER_DELAY = 120;

type MenuEntry = Extract<NavEntry, { kind: "menu" }>;

/** Kartu sorotan kecil di sisi kanan mega menu dua kolom. */
const MENU_SPOTLIGHT: Record<string, { eyebrow: string; title: string; body: string; cta: string; href: string }> = {
  academy: {
    eyebrow: "EARLY BIRD · 30 KURSI PERTAMA",
    title: "Workshop AI Praktis Rp55.000",
    body: "Sekali bayar, rekaman video & Prompt Pack bisa dibuka sepuasnya. Tanpa langganan bulanan.",
    cta: "Lihat Program",
    href: "/ai-academy#program",
  },
  komunitas: {
    eyebrow: "KONSULTASI GRATIS",
    title: "Ceritakan kebutuhan Anda",
    body: "Tim kami membalas di WhatsApp Senin–Sabtu, 09.00–20.00 WIB.",
    cta: "Hubungi Kami",
    href: "/kontak",
  },
};

function MegaLink({ item, onNavigate }: { item: NavLinkItem; onNavigate: () => void }) {
  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onNavigate}
      className="group block rounded-xl px-3 py-2.5 -mx-3 hover:bg-white/80 focus-visible:bg-white/80 outline-none transition-colors"
    >
      <span className="flex items-center gap-2 text-[13px] font-semibold text-[#1D1D1F] group-hover:text-[#0F4C3A]">
        {item.label}
        {item.badge && (
          <span className="rounded-full bg-[#B45309] px-1.5 py-px text-[9px] font-bold tracking-[0.06em] text-white tabular-nums">
            {item.badge}
          </span>
        )}
      </span>
      {item.desc && <span className="mt-0.5 block text-[12px] leading-snug text-[#5F6662]">{item.desc}</span>}
    </Link>
  );
}

function MegaPanel({ entry, onNavigate }: { entry: MenuEntry; onNavigate: () => void }) {
  const spotlight = MENU_SPOTLIGHT[entry.id];
  const cols = entry.columns.length + (spotlight ? 1 : 0);
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-7 pb-8">
      <div
        className="grid gap-x-10 gap-y-6"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {entry.columns.map((col) => (
          <div key={col.title} className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]/80 mb-2">
              {col.title}
            </p>
            <div className="space-y-0.5">
              {col.links.map((item) => (
                <MegaLink key={`${item.href}-${item.label}`} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
        {spotlight && (
          <Link
            href={spotlight.href}
            prefetch={false}
            onClick={onNavigate}
            className="group self-start rounded-2xl bg-[#0F4C3A] p-5 text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <span className="text-[10px] font-bold tracking-[0.08em] text-[#FCD34D] tabular-nums">
              {spotlight.eyebrow}
            </span>
            <span className="mt-2 block font-display text-[17px] font-bold leading-snug">{spotlight.title}</span>
            <span className="mt-1.5 block text-[12px] leading-relaxed text-white/75">{spotlight.body}</span>
            <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold">
              {spotlight.cta}
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function Navbar() {
  const pathname = useSitePathname() ?? "";
  const [openId, setOpenId] = useState<string | null>(null);
  const [shownId, setShownId] = useState<string | null>(null);
  const [prevPath, setPrevPath] = useState(pathname);
  const timerRef = useRef<number | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drawerOpen = useSyncExternalStore(navDrawerStore.subscribe, navDrawerStore.get, () => false);

  // Tutup mega menu setiap berpindah halaman.
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpenId(null);
  }
  // Isi panel terakhir tetap dirender selama animasi menutup.
  if (openId && openId !== shownId) {
    setShownId(openId);
  }

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(
    (next: string | null) => {
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setOpenId(next);
        timerRef.current = null;
      }, HOVER_DELAY);
    },
    [clearTimer]
  );

  const close = useCallback(() => {
    clearTimer();
    setOpenId(null);
  }, [clearTimer]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointer = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [openId, close]);

  useEffect(() => clearTimer, [clearTimer]);

  if (isStandaloneRoute(pathname)) {
    return null;
  }

  const isMenuOpen = openId !== null;
  const panelEntry = NAV_ENTRIES.find(
    (e): e is MenuEntry => e.kind === "menu" && e.id === (openId ?? shownId)
  );

  return (
    <header className="sticky top-0 z-50 w-full h-16">
      {/* Latar kaca dipisah agar mega menu tetap bisa memburamkan halaman di belakangnya. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-[#0F4C3A]/10 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-200 ${
          isMenuOpen ? "bg-[#F8FAF9]/95" : "bg-[#F8FAF9]/78"
        }`}
      />

      {/* Peredup halus di bawah mega menu */}
      <div
        aria-hidden="true"
        onClick={close}
        className={`hidden md:block fixed inset-x-0 top-16 bottom-0 bg-[#0F2E24]/15 transition-opacity duration-200 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <div
        ref={wrapRef}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && openId) schedule(null);
        }}
      >
        <div className="relative max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <Link href="/" prefetch={true} className="min-w-0 shrink" onClick={close}>
            {/* Tablet (md–lg): subjudul disembunyikan supaya logo tidak bertumpuk dengan menu. */}
            <BrandLogo variant="light" size={36} roundedClass="rounded-[10px]" subtitleClassName="md:hidden lg:block" />
          </Link>

          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-0.5 lg:gap-1">
            {NAV_ENTRIES.map((entry) => {
              const active = isEntryActive(entry, pathname);
              const base = `relative inline-flex items-center gap-1 h-9 px-1.5 min-[860px]:px-2.5 lg:px-3 rounded-full text-[13px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors ${
                active ? "text-[#0F4C3A]" : "text-[#3A403D] hover:text-[#0F4C3A]"
              }`;
              const dot = active ? (
                <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 bottom-0.5 w-1 h-1 rounded-full bg-[#0F4C3A]" />
              ) : null;

              if (entry.kind === "link") {
                return (
                  <Link
                    key={entry.id}
                    href={entry.href}
                    prefetch={true}
                    aria-current={active ? "page" : undefined}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" && openId) schedule(null);
                    }}
                    onClick={close}
                    className={base}
                  >
                    {entry.label}
                    {dot}
                  </Link>
                );
              }

              const isOpen = openId === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls="kk-mega-menu"
                  data-nav-menu={entry.id}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") schedule(entry.id);
                  }}
                  onClick={() => {
                    clearTimer();
                    setOpenId((cur) => (cur === entry.id ? null : entry.id));
                  }}
                  className={`${base} cursor-pointer ${isOpen ? "bg-[#0F4C3A]/[0.06] text-[#0F4C3A]" : ""}`}
                >
                  {entry.label}
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                  {dot}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/kontak"
              prefetch={true}
              onClick={close}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C3A] text-white px-4 lg:px-5 h-9 text-[13px] font-semibold hover:bg-[#0B3D2E] transition-colors apple-press whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#FCD34D] md:max-[859px]:hidden" />
              Konsultasi
            </Link>
            <button
              type="button"
              onClick={() => navDrawerStore.toggle()}
              aria-expanded={drawerOpen}
              aria-controls="kk-mobile-drawer"
              aria-label={drawerOpen ? "Tutup menu" : "Buka menu"}
              data-nav-drawer-toggle
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] hover:bg-black/[0.05] apple-press"
            >
              <span aria-hidden="true" className="flex w-[18px] flex-col gap-[5px]">
                <span className="h-[1.5px] w-full rounded-full bg-current" />
                <span className="h-[1.5px] w-full rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>

        {/* Frosted Mega Menu */}
        <div
          id="kk-mega-menu"
          data-mega-open={isMenuOpen ? openId : undefined}
          inert={!isMenuOpen}
          className={`hidden md:block absolute inset-x-0 top-full w-full origin-top border-b border-[#0F4C3A]/10 bg-[#F8FAF9]/92 backdrop-blur-2xl backdrop-saturate-150 shadow-xl transition-[opacity,transform] duration-200 ease-out ${
            isMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
          }`}
        >
          {panelEntry && <MegaPanel entry={panelEntry} onNavigate={close} />}
        </div>
      </div>
    </header>
  );
}
