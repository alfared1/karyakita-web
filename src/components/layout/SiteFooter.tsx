"use client";

import React from "react";
import Link from "next/link";
import { useSitePathname } from "@/lib/useSitePathname";
import {
  ArrowUpRight,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { isStandaloneRoute } from "@/components/layout/Navbar";
import { contacts, OFFICIAL_WA } from "@/config/contacts";

const PRIMARY_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/layanan" },
  { label: "Daftar Harga", href: "/harga" },
  { label: "Portofolio", href: "/portofolio" },
  { label: "Cara Kerja", href: "/cara-kerja" },
];

const SECONDARY_LINKS = [
  { label: "Artikel & Press Release", href: "/artikel" },
  { label: "Forum Diskusi", href: "/forum" },
  { label: "FAQ", href: "/faq" },
  { label: "Tentang Kami", href: "/tentang" },
  { label: "AI Academy", href: "/ai-academy" },
  { label: "Hubungi Kami", href: "/kontak" },
];

export function SiteFooter() {
  const pathname = useSitePathname();

  if (isStandaloneRoute(pathname)) {
    return null;
  }

  return (
    // pb-28 di bawah lg: ruang untuk navbar kapsul mengambang (lg:hidden).
    <footer className="mt-10 border-t border-white/15 footer-emerald-radial text-white pb-28 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-0 lg:pb-10">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-8">
          {/* Brand & Commitment */}
          <div className="col-span-2 lg:col-span-4 space-y-3.5">
            <Link href="/" prefetch={true} className="inline-flex items-center">
              <BrandLogo variant="dark" size={34} roundedClass="rounded-[10px]" />
            </Link>
            <p className="text-xs text-emerald-50/85 leading-relaxed max-w-sm">
              KaryaKita AI &amp; Venture Studio — mitra transformasi digital UMKM
              dan pelatihan AI praktis dengan standar Itqan serta akad syariah
              yang transparan.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
                Zero Gharar
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold text-white">
                <HeartHandshake className="w-3.5 h-3.5 text-emerald-200" />
                Zakat Usaha 2,5%
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <p className="font-display text-xs font-bold uppercase tracking-[0.06em] text-white">
              Solusi &amp; Karya
            </p>
            <ul className="space-y-2.5 lg:space-y-2">
              {PRIMARY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={true}
                    className="text-xs text-emerald-50/80 hover:text-white transition-colors font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecosystem Navigation */}
          <div className="col-span-1 lg:col-span-3 space-y-3 min-w-0">
            <p className="font-display text-xs font-bold uppercase tracking-[0.06em] text-white">
              Komunitas &amp; Edukasi
            </p>
            <ul className="space-y-2.5 lg:space-y-2">
              {SECONDARY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={true}
                    className="text-xs text-emerald-50/80 hover:text-white transition-colors font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3 space-y-3">
            <p className="font-display text-xs font-bold uppercase tracking-[0.06em] text-white">
              Studio &amp; Kontak
            </p>
            <div className="space-y-2 text-xs text-emerald-50/85">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-200 shrink-0 mt-0.5" />
                <span>Kampus STMIK Tazkia, Bogor, Jawa Barat</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-emerald-200 shrink-0 mt-0.5" />
                <span>Senin – Sabtu, 09.00 – 20.00 WIB</span>
              </p>
              <a
                href={`https://wa.me/${contacts.whatsappB2BNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-white hover:text-emerald-200 font-semibold hover:underline pt-0.5 tabular-nums transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-200" />
                {OFFICIAL_WA.display}
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-emerald-100/75">
          <p>
            &copy; {new Date().getFullYear()} KaryaKita AI &amp; Venture Studio.
            Seluruh hak cipta dilindungi.
          </p>
          <p>
            Karya mahasiswa Sistem Informasi STMIK Tazkia · 100% Software
            Berlisensi Resmi
          </p>
        </div>
      </div>
    </footer>
  );
}
