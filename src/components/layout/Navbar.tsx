"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

const DESKTOP_NAV_ITEMS: { label: string; href: string; xlOnly?: boolean }[] = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/layanan" },
  { label: "Harga", href: "/harga" },
  { label: "Rancang Web", href: "/konsep-web", xlOnly: true },
  { label: "Portofolio", href: "/portofolio" },
  { label: "Cara Kerja", href: "/cara-kerja" },
  { label: "Forum", href: "/forum" },
  { label: "FAQ", href: "/faq" },
  { label: "Tentang", href: "/tentang" },
];

const STANDALONE_PREFIXES = ["/order", "/daftar", "/pay", "/status", "/monitor"];

export function isStandaloneRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return STANDALONE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function Navbar() {
  const pathname = usePathname();

  if (isStandaloneRoute(pathname)) {
    return null;
  }

  const handleReplaySplash = () => {
    window.dispatchEvent(new Event("kk:replay-splash"));
  };

  return (
    <header className="sticky top-0 z-40 w-full h-[70px] glass-nav transition-all">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Brand */}
        <Link href="/" prefetch={true} className="min-w-0 shrink">
          <BrandLogo variant="light" size={38} roundedClass="rounded-[11px]" />
        </Link>

        {/* Center: Desktop Segmented Pill Nav (8 routes) */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-[#0F4C3A]/[0.06] border border-[#0F4C3A]/[0.08]"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`${item.xlOnly ? "hidden xl:inline" : ""} px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap apple-press ${
                  isActive
                    ? "bg-white text-[#0F4C3A] shadow-sm"
                    : "text-[#5F6662] hover:text-[#1D1D1F]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Splash & Konsultasi */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReplaySplash}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-xs font-semibold text-[#0F4C3A] bg-[#E8F5EF] hover:bg-[#D5ECE2] border border-[#0F4C3A]/10 transition apple-press cursor-pointer"
            title="Putar ulang animasi pembuka"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Splash</span>
          </button>

          <Link
            href="/kontak"
            prefetch={true}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs font-bold text-white btn-emerald-grad transition apple-press whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#FCD34D]" />
            <span>Konsultasi</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
