import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  ExternalLink,
  HeartHandshake,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";
import { teamFounders } from "@/data/team";

export const metadata: Metadata = {
  title: "Tentang Kami | KaryaKita AI & Venture Studio",
  description:
    "Mengenal 7 co-founder KaryaKita AI & Venture Studio dari Program Studi Sistem Informasi STMIK Tazkia Bogor, visi Itqan, serta liputan DetikZone.",
};

const DETIKZONE_URL =
  "https://detikzone.id/2026/12/08/mahasiswa-stmik-tazkia-bangun-karyakita-ai-venture-studio-untuk-transformasi-digital-umkm/";

export default function TentangPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <Users className="w-3.5 h-3.5" />
            Venture Studio Mahasiswa · STMIK Tazkia
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Dibangun atas Nilai Amanah, Itqan, &amp; Kebermanfaatan
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            KaryaKita AI &amp; Venture Studio lahir dari kolaborasi 7 mahasiswa
            Program Studi Sistem Informasi angkatan 2026 STMIK Tazkia Bogor
            untuk menghadirkan solusi teknologi dan kecerdasan buatan yang
            terjangkau bagi UMKM Indonesia.
          </p>
        </header>

        {/* 2-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 Columns: Visi, Prinsip, DetikZone */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-card rounded-[26px] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#1D1D1F]">
                    Visi &amp; Prinsip Kerja Studio
                  </h2>
                  <p className="text-xs text-[#5F6662]">
                    Kualitas profesional berlandaskan etika bisnis syariah
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-[#1D1D1F]/85 leading-relaxed">
                <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5">
                  <p className="font-bold text-[#0F4C3A]">
                    1. Itqan (Presisi &amp; Terstruktur)
                  </p>
                  <p className="text-[#5F6662] mt-1">
                    Setiap website, desain, dan analisis dikerjakan dengan
                    standar arsitektur bersih, SLA jelas, dan pengujian nyata.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5">
                  <p className="font-bold text-[#0F4C3A]">
                    2. Zero Gharar &amp; Zero Piracy
                  </p>
                  <p className="text-[#5F6662] mt-1">
                    Akad Ijarah transparan sejak awal tanpa biaya tersembunyi,
                    bebas bunga keterlambatan, dan 100% software resmi.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5 flex items-start gap-2.5">
                  <HeartHandshake className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#0F4C3A]">
                      3. Zakat Usaha 2,5% &amp; Wakaf Digital
                    </p>
                    <p className="text-[#5F6662] mt-1">
                      Setiap pendapatan bersih disisihkan untuk zakat usaha
                      serta pemberdayaan literasi digital UMKM lokal.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* DetikZone Media Highlight */}
            <a
              href={DETIKZONE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block glass-card glass-card-hover rounded-[26px] p-6 group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F4C3A] text-white text-[10px] font-bold tracking-wide">
                  <Newspaper className="w-3 h-3" />
                  LIPUTAN MEDIA · DETIKZONE
                </span>
                <ExternalLink className="w-4 h-4 text-[#0F4C3A] group-hover:translate-x-0.5 transition-transform" />
              </div>

              <h3 className="font-display text-base font-bold text-[#1D1D1F] mt-3 leading-snug group-hover:text-[#0F4C3A] transition-colors">
                Mahasiswa STMIK Tazkia Bangun KaryaKita AI &amp; Venture Studio
                untuk Transformasi Digital UMKM
              </h3>
              <p className="text-xs text-[#5F6662] mt-2 leading-relaxed">
                Sorotan media atas inisiatif tujuh mahasiswa Sistem Informasi
                STMIK Tazkia dalam memadukan kecerdasan buatan dan teknologi web
                bagi pemberdayaan pelaku usaha lokal.
              </p>

              <p className="text-xs font-semibold text-[#0F4C3A] mt-4 inline-flex items-center gap-1.5">
                Baca Artikel Lengkap
                <ArrowRight className="w-3.5 h-3.5" />
              </p>
            </a>

            <div className="glass-card rounded-[24px] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1D1D1F]">
                  Siap Berkolaborasi dengan Tim Kami?
                </p>
                <p className="text-xs text-[#5F6662] mt-0.5">
                  Diskusikan kebutuhan bisnis atau institusi Anda sekarang.
                </p>
              </div>
              <Link
                href="/kontak"
                prefetch={true}
                className="shrink-0 min-h-[42px] px-4 rounded-full btn-emerald-grad text-white text-xs font-semibold inline-flex items-center gap-1.5 apple-press"
              >
                Kontak
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right 7 Columns: 7 Co-Founders */}
          <div className="lg:col-span-7 glass-card rounded-[26px] p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
                  7 Co-Founder KaryaKita Studio
                </h2>
                <p className="text-xs text-[#5F6662] mt-0.5">
                  Tim lintas disiplin di bidang rekayasa web, desain, data,
                  media, keuangan syariah, dan edukasi AI.
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0F4C3A]/10 text-[#0F4C3A] text-xs font-semibold tabular-nums">
                <Award className="w-3.5 h-3.5" />7 Inti Tim
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {teamFounders.map((member) => (
                <article
                  key={member.id}
                  className="rounded-[22px] bg-white/80 border border-[#0F4C3A]/12 p-4 flex flex-col justify-between gap-3 hover:border-[#0F4C3A]/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-[#0F4C3A]/10 border border-[#0F4C3A]/15 shrink-0">
                      <Image
                        src={member.avatarPath}
                        alt={member.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#1D1D1F] truncate">
                        {member.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#0F4C3A] leading-snug mt-0.5">
                        {member.role}
                      </p>
                      <p className="text-[10px] text-[#5F6662] mt-0.5">
                        {member.focusArea}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#5F6662] leading-relaxed">
                    {member.shortBio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-full bg-[#0F4C3A]/8 text-[#0F4C3A] text-[10px] font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
