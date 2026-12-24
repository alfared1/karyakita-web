"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSitePathname } from "@/lib/useSitePathname";
import { Home, Tag, FolderKanban, MessageSquare, Menu, X, ChevronDown, MessageCircle } from "lucide-react";
import { isStandaloneRoute } from "@/components/layout/Navbar";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { NAV_ENTRIES, isEntryActive, navDrawerStore } from "@/config/navigation";
import { OFFICIAL_WA } from "@/config/contacts";

const MENU_ROUTES = ["/layanan", "/cara-kerja", "/faq", "/tentang", "/kontak", "/konsep-web", "/ai-academy"];

function closeDrawer() {
  navDrawerStore.set(false);
}

function MobileDrawer({ pathname }: { pathname: string }) {
  const [expanded, setExpanded] = useState<string | null>(() => {
    const hit = NAV_ENTRIES.find((e) => e.kind === "menu" && isEntryActive(e, pathname));
    return hit ? hit.id : null;
  });

  return (
    <div
      id="kk-mobile-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Menu navigasi"
      className="md:hidden fixed inset-0 z-[60] flex flex-col bg-[#F8FAF9]/96 backdrop-blur-2xl backdrop-saturate-150 kk-drawer-in"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-[#0F4C3A]/[0.06]">
        <Link href="/" onClick={closeDrawer} className="min-w-0">
          <BrandLogo variant="light" size={36} roundedClass="rounded-[10px]" />
        </Link>
        <button
          type="button"
          onClick={closeDrawer}
          aria-label="Tutup menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] text-[#1D1D1F] apple-press"
        >
          <X className="w-[18px] h-[18px]" strokeWidth={1.8} />
        </button>
      </div>

      <nav aria-label="Menu Ponsel" className="flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-10">
        <ul className="divide-y divide-[#0F4C3A]/[0.07]">
          {NAV_ENTRIES.map((entry) => {
            const active = isEntryActive(entry, pathname);
            if (entry.kind === "link") {
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.href}
                    onClick={closeDrawer}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center py-4 text-xl font-bold tracking-tight ${active ? "text-[#0F4C3A]" : "text-[#1D1D1F]"}`}
                  >
                    {entry.label}
                  </Link>
                </li>
              );
            }
            const isOpen = expanded === entry.id;
            const panelId = `kk-drawer-${entry.id}`;
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  data-drawer-section={entry.id}
                  onClick={() => setExpanded((cur) => (cur === entry.id ? null : entry.id))}
                  className={`flex w-full items-center justify-between gap-3 py-4 text-left text-xl font-bold tracking-tight ${active ? "text-[#0F4C3A]" : "text-[#1D1D1F]"}`}
                >
                  <span className="flex items-center gap-2">
                    {entry.label}
                    {entry.badge && (
                      <span className="rounded-full bg-[#B45309] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-white">
                        {entry.badge}
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#5F6662] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <div className="pb-5 space-y-4">
                      {entry.columns.map((col) => (
                        <div key={col.title}>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]/80 mb-1">
                            {col.title}
                          </p>
                          <ul>
                            {col.links.map((item) => {
                              const linkActive = pathname === item.href.split(/[?#]/)[0] && !item.href.includes("#") && !item.href.includes("?");
                              return (
                                <li key={`${item.href}-${item.label}`}>
                                  <Link
                                    href={item.href}
                                    onClick={closeDrawer}
                                    className={`flex items-center gap-2 py-2 text-[15px] font-medium ${linkActive ? "text-[#0F4C3A]" : "text-[#3A403D]"}`}
                                  >
                                    <span className="min-w-0">{item.label}</span>
                                    {item.badge && (
                                      <span className="shrink-0 rounded-full bg-[#B45309]/10 px-1.5 py-px text-[9px] font-bold tracking-[0.06em] text-[#B45309] tabular-nums">
                                        {item.badge}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 space-y-3">
          <Link
            href="/kontak"
            onClick={closeDrawer}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0F4C3A] text-[15px] font-semibold text-white apple-press"
          >
            <MessageCircle className="w-4 h-4 text-[#FCD34D]" />
            Konsultasi Gratis
          </Link>
          <p className="text-center text-[12px] text-[#5F6662] tabular-nums">
            WhatsApp Bisnis {OFFICIAL_WA.display} · Senin–Sabtu, 09.00–20.00 WIB
          </p>
        </div>
      </nav>
    </div>
  );
}

export function MobileNav() {
  const pathname = useSitePathname();
  const sheetOpen = useSyncExternalStore(navDrawerStore.subscribe, navDrawerStore.get, () => false);

  // Tutup drawer saat berpindah halaman.
  useEffect(() => {
    closeDrawer();
  }, [pathname]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [sheetOpen]);

  if (isStandaloneRoute(pathname)) {
    return null;
  }

  const path = pathname ?? "";
  const tabs = [
    { label: "Beranda", href: "/", icon: Home, match: () => path === "/" },
    { label: "Harga", href: "/harga", icon: Tag, match: () => path.startsWith("/harga") },
    {
      label: "Karya",
      href: "/portofolio",
      icon: FolderKanban,
      match: () => path.startsWith("/karya") || path.startsWith("/portofolio"),
    },
    { label: "Forum", href: "/forum", icon: MessageSquare, match: () => path.startsWith("/forum") },
  ];

  const isMenuRouteActive = MENU_ROUTES.some((r) => path.startsWith(r));

  // Satu item aktif: Menu menang saat drawer terbuka.
  const tabIndex = tabs.findIndex((t) => t.match());
  const activeIndex = sheetOpen || isMenuRouteActive ? 4 : tabIndex;

  return (
    <>
      {sheetOpen && <MobileDrawer pathname={path} />}

      {/* Floating Apple Frosted Pill Tab Bar */}
      <nav
        aria-label="Navigasi Ponsel"
        className="md:hidden fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-md rounded-full bg-[#EAF2EE]/[0.92] backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_8px_30px_rgba(15,76,58,0.10)] p-1.5"
      >
        <div className="relative grid grid-cols-5">
          {/* Pil putih aktif yang bergeser antar item */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1/5 rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-all duration-200 ease-out ${
              activeIndex < 0 ? "opacity-0" : "opacity-100"
            }`}
            style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
          />

          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            const active = activeIndex === i;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch={true}
                aria-current={active ? "page" : undefined}
                onClick={closeDrawer}
                className={`relative z-10 min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] leading-tight transition-colors duration-200 apple-press ${
                  active
                    ? "text-[#0F4C3A] font-semibold"
                    : "text-slate-600 hover:text-[#0F4C3A] font-medium"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
                <span className="truncate max-w-full">{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => navDrawerStore.toggle()}
            aria-expanded={sheetOpen}
            aria-controls="kk-mobile-drawer"
            aria-label={sheetOpen ? "Tutup menu" : "Buka menu"}
            className={`relative z-10 min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] leading-tight transition-colors duration-200 apple-press cursor-pointer ${
              activeIndex === 4
                ? "text-[#0F4C3A] font-semibold"
                : "text-slate-600 hover:text-[#0F4C3A] font-medium"
            }`}
          >
            <Menu className={`w-5 h-5 ${activeIndex === 4 ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
            <span className="truncate max-w-full">Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
}
