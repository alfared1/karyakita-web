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
} from "lucide-react";
import { isStandaloneRoute } from "@/components/layout/Navbar";

const MORE_SHEET_ITEMS = [
  { label: "Layanan", href: "/layanan", icon: Briefcase, desc: "6 kapabilitas studio" },
  { label: "Cara Kerja", href: "/cara-kerja", icon: GitMerge, desc: "4 langkah akad jelas" },
  { label: "FAQ", href: "/faq", icon: HelpCircle, desc: "Tanya jawab penting" },
  { label: "Tentang", href: "/tentang", icon: Users, desc: "7 Co-Founder & liputan" },
  { label: "Kontak", href: "/kontak", icon: PhoneCall, desc: "WhatsApp & alamat" },
  { label: "AI Academy", href: "/daftar/ai-academy", icon: GraduationCap, desc: "Jadwal & tiket kelas" },
];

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

  const tabs = [
    { label: "Beranda", href: "/", icon: Home },
    { label: "Harga", href: "/harga", icon: Tag },
    { label: "Karya", href: "/portofolio", icon: FolderKanban },
    { label: "Forum", href: "/forum", icon: MessageSquare },
  ];

  const isMenuRouteActive = MORE_SHEET_ITEMS.some((m) => m.href === pathname);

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
            className="w-full rounded-t-[26px] bg-white/95 backdrop-blur-2xl border-t border-[#0F4C3A]/10 p-5 pb-8 shadow-2xl space-y-4"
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
                    className={`p-3.5 rounded-2xl border flex items-start gap-2.5 apple-press transition ${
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

      {/* Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navigasi Ponsel"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-[66px] glass-nav border-t border-b-0 border-[#0F4C3A]/10 px-2"
      >
        <div className="grid grid-cols-5 h-full max-w-md mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/" ? pathname === "/" : pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch={true}
                onClick={() => setSheetOpen(false)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition apple-press ${
                  active ? "text-[#0F4C3A]" : "text-[#5F6662]"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition apple-press ${
              sheetOpen || isMenuRouteActive ? "text-[#0F4C3A]" : "text-[#5F6662]"
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
}
