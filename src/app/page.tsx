import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  MapPin,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { HashRedirector } from "@/components/layout/HashRedirector";

export default function HomePage() {
  return (
    <main className="min-h-[calc(100vh-88px)] flex items-center py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <HashRedirector />

      <div className="max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 6 Columns: Positioning & CTAs */}
          <div className="lg:col-span-6 space-y-5 animate-page-enter">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
              Venture Studio · AI Academy · UMKM Digital
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1D1D1F] leading-[1.12]">
              Solusi Digital{" "}
              <span className="text-[#0F4C3A]">Berkah &amp; AI</span> untuk
              Bisnis yang Berkembang.
            </h1>

            <p className="text-sm sm:text-base text-[#5F6662] leading-relaxed max-w-xl">
              KaryaKita menghadirkan desain merek, rekayasa website Next.js,
              analisis data, produksi video konten, serta pelatihan{" "}
              <strong className="font-semibold text-[#1D1D1F]">
                AI Academy
              </strong>{" "}
              yang transparan dan berlandaskan prinsip syariah.
            </p>

            {/* Primary & Secondary CTAs — HP: tombol utama selebar penuh, dua tombol sekunder berdampingan */}
            <div className="grid grid-cols-2 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center">
              <Link
                href="/layanan"
                prefetch={true}
                className="col-span-2 min-h-[50px] sm:min-h-[46px] px-6 rounded-full btn-emerald-grad text-white text-[15px] sm:text-sm font-semibold inline-flex items-center justify-center gap-2 apple-press"
              >
                Jelajahi Layanan
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/kontak"
                prefetch={true}
                className="min-h-[46px] px-5 rounded-full bg-white/85 hover:bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition apple-press"
              >
                Konsultasi Gratis
              </Link>

              <Link
                href="/harga"
                prefetch={true}
                className="min-h-[46px] px-4 rounded-full bg-[#0F4C3A]/8 hover:bg-[#0F4C3A]/12 text-[#0F4C3A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition apple-press"
              >
                Lihat Daftar Harga
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[#5F6662]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A]" />
                Zero Gharar · Akad Jelas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A]" />
                100% Software Berlisensi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A]" />
                100% Kepemilikan Klien
              </span>
            </div>
          </div>

          {/* Right 6 Columns: Layered Product Showcase + 3 Bento Mini Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="layered-stage">
              <div className="layered-front glass-card rounded-[28px] p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F4C3A] text-white text-[10px] font-bold tracking-wide">
                      PRODUK UNGGULAN · AI &amp; PWA
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D1D1F] mt-3">
                      Larisin
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5F6662] mt-1 leading-relaxed">
                      Platform PWA berbasis AI penyelamatan surplus makanan
                      untuk warung makan lokal dan mahasiswa sekitar kampus.
                    </p>
                  </div>
                </div>

                {/* Live PWA Preview */}
                <div className="mt-4 relative h-40 w-full rounded-2xl overflow-hidden border border-[#0F4C3A]/15 bg-[#0C1D16]">
                  <Image
                    src="/images/portfolio/larisin-pwa.png"
                    alt="Tampilan aplikasi PWA Larisin"
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 100vw, 540px"
                  />
                </div>

                {/* Highlight Metrics */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#5F6662]">
                      Validasi Awal
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold text-[#0F4C3A] mt-0.5 tabular-nums">
                      50 Mahasiswa Bogor
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#5F6662]">
                      Jangkauan Pickup
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold text-[#0F4C3A] mt-0.5 inline-flex items-center gap-1 tabular-nums">
                      <MapPin className="w-3.5 h-3.5" />
                      Radius &lt; 1–2 km
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#0F4C3A]/10 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {["Next.js PWA", "PostGIS", "Dynamic Pricing AI"].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-[#0F4C3A]/8 text-[#0F4C3A] text-[10px] font-semibold"
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="https://larisin-id.vercel.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 rounded-full bg-white hover:bg-[#0F4C3A]/5 border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold inline-flex items-center gap-1.5 transition apple-press"
                    >
                      Live Demo
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <Link
                      href="/portofolio"
                      prefetch={true}
                      className="min-h-[38px] px-4 rounded-full btn-emerald-grad text-white text-xs font-semibold inline-flex items-center gap-1.5 apple-press"
                    >
                      Lihat Karya
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Clickable Mini Bento Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/cara-kerja"
                prefetch={true}
                className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between apple-press"
              >
                <div className="flex items-center justify-between">
                  <Layers className="w-4 h-4 text-[#0F4C3A]" />
                  <ArrowRight className="w-3.5 h-3.5 text-[#5F6662]" />
                </div>
                <div className="mt-2.5">
                  <p className="font-display text-sm font-bold text-[#1D1D1F] tabular-nums">
                    6 Langkah
                  </p>
                  <p className="text-[11px] text-[#5F6662] mt-0.5">
                    Panduan pesan & bayar
                  </p>
                </div>
              </Link>

              <Link
                href="/harga"
                prefetch={true}
                className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between apple-press"
              >
                <div className="flex items-center justify-between">
                  <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
                  <ArrowRight className="w-3.5 h-3.5 text-[#5F6662]" />
                </div>
                <div className="mt-2.5">
                  <p className="font-display text-sm font-bold text-[#1D1D1F] tabular-nums">
                    DP 50%
                  </p>
                  <p className="text-[11px] text-[#5F6662] mt-0.5">
                    Akad Ijarah amanah
                  </p>
                </div>
              </Link>

              <Link
                href="/tentang"
                prefetch={true}
                className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between apple-press"
              >
                <div className="flex items-center justify-between">
                  <Newspaper className="w-4 h-4 text-[#0F4C3A]" />
                  <ArrowRight className="w-3.5 h-3.5 text-[#5F6662]" />
                </div>
                <div className="mt-2.5">
                  <p className="font-display text-sm font-bold text-[#1D1D1F]">
                    DetikZone
                  </p>
                  <p className="text-[11px] text-[#5F6662] mt-0.5">
                    Liputan Studio &amp; Tim
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
