"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Tag,
  FolderKanban,
  MessageSquare,
  Menu,
  X,
  Briefcase,
  GitMerge,
  HelpCircle,
  Users,
  PhoneCall,
  GraduationCap,
  LayoutTemplate,
} from "lucide-react";
import { isStandaloneRoute } from "@/components/layout/Navbar";

const MORE_SHEET_ITEMS: {
  label: string;
  href: string;
  icon: typeof Briefcase;
  desc: string;
  featured?: boolean;
}[] = [
  {
    label: "Rancang Web",
    href: "/konsep-web",
    icon: LayoutTemplate,
    desc: "Simulasi & lihat prototype website Anda",
    featured: true,
  },
  { label: "Layanan", href: "/layanan", icon: Briefcase, desc: "6 kapabilitas studio" },
  { label: "Cara Kerja", href: "/cara-kerja", icon: GitMerge, desc: "Panduan pesan & bayar" },
  { label: "FAQ", href: "/faq", icon: HelpCircle, desc: "Tanya jawab penting" },
  { label: "Tentang", href: "/tentang", icon: Users, desc: "7 Co-Founder & liputan" },
  { label: "Kontak", href: "/kontak", icon: PhoneCall, desc: "WhatsApp & alamat" },
  { label: "AI Academy", href: "/daftar/ai-academy", icon: GraduationCap, desc: "Jadwal & tiket kelas" },
];

const MENU_ROUTES = ["/layanan", "/cara-kerja", "/faq", "/tentang", "/kontak", "/konsep-web"];

export function MobileNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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

  // Satu item aktif: Menu menang saat sheet terbuka.
  const tabIndex = tabs.findIndex((t) => t.match());
  const activeIndex = sheetOpen || isMenuRouteActive ? 4 : tabIndex;

  return (
    <>
      {/* Bottom Sheet Overlay */}
      {sheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#0F4C3A]/25 backdrop-blur-sm flex items-end animate-page-enter"
          onClick={() => setSheetOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full rounded-t-[26px] bg-white/95 backdrop-blur-2xl border-t border-[#0F4C3A]/10 p-5 pb-28 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-sm font-bold text-[#1D1D1F]">
                  Jelajahi KaryaKita
                </p>
                <p className="text-[11px] text-[#5F6662]">
                  Pilih halaman tujuan Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="p-2 rounded-full bg-black/[0.05] text-[#1D1D1F] apple-press"
                aria-label="Tutup menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MORE_SHEET_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => setSheetOpen(false)}
                    className={`${item.featured ? "col-span-2" : ""} p-3.5 rounded-2xl border flex items-start gap-2.5 apple-press transition ${
                      active
                        ? "bg-[#E8F5EF] border-[#0F4C3A]/30 text-[#0F4C3A]"
                        : "bg-[#F8FAF9] border-[#0F4C3A]/10 text-[#1D1D1F]"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-white border border-[#0F4C3A]/10 flex items-center justify-center shrink-0 text-[#0F4C3A]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{item.label}</p>
                      <p className="text-[10px] text-[#5F6662] truncate">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Apple Frosted Pill Tab Bar */}
      <nav
        aria-label="Navigasi Ponsel"
        className="lg:hidden fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-md rounded-full bg-[#EAF2EE]/[0.92] backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_8px_30px_rgba(15,76,58,0.10)] p-1.5"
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
                onClick={() => setSheetOpen(false)}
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
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-expanded={sheetOpen}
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
