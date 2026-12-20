import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { contacts, OFFICIAL_WA } from "@/config/contacts";
import { KontakForm } from "@/components/sections/KontakForm";
import { AfterSendCard } from "@/components/sections/AfterSendCard";

export const metadata: Metadata = {
  title: "Hubungi & Konsultasi | KaryaKita AI & Venture Studio",
  description:
    "Jadwalkan konsultasi gratis atau pesan layanan digital & AI Academy bersama tim KaryaKita di STMIK Tazkia Bogor maupun via WhatsApp Bisnis.",
};

export default function KontakPage() {
  const waHref = `https://wa.me/${contacts.whatsappB2BNumber}`;

  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <MessageCircle className="w-3.5 h-3.5" />
            Konsultasi Awal Gratis 15–30 Menit
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Mulai Diskusi Proyek Bersama Kami
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Isi ringkas kebutuhan Anda di samping agar tim kami langsung
            memahami konteks sebelum membalas via WhatsApp Bisnis resmi.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 Columns: Direct Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-card rounded-[26px] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#1D1D1F]">
                Informasi Kontak Resmi
              </h2>

              <div className="space-y-3 text-xs">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-3 rounded-2xl bg-[#0F4C3A] text-white p-4 transition hover:bg-[#0B3B2D] apple-press"
                >
                  <div className="flex items-start gap-3">
                    <MessageCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        WhatsApp Bisnis Resmi (B2B &amp; Academy)
                      </p>
                      <p className="text-white/85 font-mono mt-0.5 tabular-nums">
                        {OFFICIAL_WA.display}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
                </a>

                <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-4 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1D1D1F]">
                      Basis Operasional Studio
                    </p>
                    <p className="text-[#5F6662] mt-0.5 leading-relaxed">
                      Kampus STMIK Tazkia, Jl. Ir. H. Djuanda No. 78, Sentul /
                      Dramaga, Bogor, Jawa Barat. Melayani klien remote seluruh
                      Indonesia.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-4 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1D1D1F]">
                      Jam Operasional &amp; Respon
                    </p>
                    <p className="text-[#5F6662] mt-0.5 leading-relaxed">
                      Senin – Sabtu, 09.00 – 20.00 WIB (fleksibel di luar jam
                      perkuliahan inti).
                    </p>
                  </div>
                </div>

                <Link
                  href="/forum"
                  prefetch={true}
                  className="rounded-2xl bg-white/80 hover:bg-white border border-[#0F4C3A]/12 p-4 flex items-center justify-between gap-3 transition apple-press"
                >
                  <div className="flex items-start gap-3">
                    <MessageSquareText className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#1D1D1F]">
                        Forum Tanya Jawab Publik
                      </p>
                      <p className="text-[#5F6662] mt-0.5">
                        Ajukan pertanyaan teknis terbuka bersama tim KaryaKita
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                </Link>
              </div>
            </div>

            <div className="glass-card rounded-[22px] p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#5F6662] leading-relaxed">
                Seluruh pemesanan paket dikelola melalui akad Ijarah tertulis
                dan verifikasi resmi admin sebelum transfer dilakukan.
              </p>
            </div>
          </div>

          {/* Right 7 Columns: Form */}
          <div className="lg:col-span-7 space-y-4">
            <Suspense
              fallback={
                <div className="glass-card rounded-[28px] h-[440px] animate-pulse" />
              }
            >
              <KontakForm />
            </Suspense>
            <AfterSendCard />
          </div>
        </div>
      </div>
    </main>
  );
}
