"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, KeyRound, LogOut, MessageCircle, BadgeCheck } from "lucide-react";
import { AccessGate } from "@/components/academy/AccessModal";
import { PaymentModal } from "@/components/academy/PaymentModal";
import { PromptLibrary } from "@/components/academy/PromptLibrary";
import { VideoLibrary } from "@/components/academy/VideoLibrary";
import { INITIAL_MATERIALS, fetchMaterials, type MaterialsState } from "@/components/academy/academyTypes";
import { useToast } from "@/components/ui/ToastProvider";
import {
  ACADEMY_ADMIN_HOURS,
  ACADEMY_PROGRAMS,
  ACADEMY_SEATS,
  ACADEMY_WORKSHOP_ORIGINAL,
  ACADEMY_WORKSHOP_PRICE_LABEL,
  academyHelpWaUrl,
  formatMinutes,
  type AcademyProgram,
} from "@/data/academy";

const SUB_LINKS = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "program", label: "Program" },
  { id: "prompt", label: "Perpustakaan Prompt" },
  { id: "video", label: "Video Webinar" },
] as const;

const SECTION_SCROLL = "scroll-mt-[136px] md:scroll-mt-[124px]";

const ACCESS_STEPS = [
  { title: "Isi data peserta", body: "Nama, email, dan nomor WhatsApp." },
  { title: `Bayar ${ACADEMY_WORKSHOP_PRICE_LABEL}`, body: "Transfer BSI atau QRIS, 0% biaya admin." },
  { title: "Kirim bukti ke WhatsApp", body: "Cukup satu tombol, pesan terisi otomatis." },
  { title: "Terima kode akses", body: "Buka semua video & prompt sepuasnya." },
];

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#B45309]">{eyebrow}</p>
      <h2 className="mt-1.5 font-display text-[28px] sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">{title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-[#5F6662]">{body}</p>
    </div>
  );
}

function ProgramCard({ program, onPay }: { program: AcademyProgram; onPay: () => void }) {
  const ctaClass = `mt-6 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold apple-press transition ${
    program.featured
      ? "bg-[#0F4C3A] text-white hover:bg-[#0B3D2E]"
      : "border border-[#0F4C3A]/20 bg-white text-[#0F4C3A] hover:bg-[#E8F5EF]"
  }`;
  return (
    <article
      data-program={program.id}
      className={`flex h-full flex-col rounded-3xl p-6 ${
        program.featured
          ? "bg-white ring-2 ring-[#0F4C3A] shadow-[0_18px_40px_rgba(15,76,58,0.12)]"
          : "bg-white border border-[#0F4C3A]/10"
      }`}
    >
      <div className="min-h-[26px]">
        {program.badge && (
          <span className="inline-flex rounded-full bg-[#B45309] px-2.5 py-1 text-[10px] font-bold tracking-[0.06em] text-white tabular-nums">
            {program.badge}
          </span>
        )}
      </div>
      <h3 className="mt-3 text-[18px] font-bold leading-snug text-[#1D1D1F]">{program.name}</h3>
      <p className="mt-1 text-[13px] text-[#5F6662]">{program.summary}</p>
      <div className="mt-4 tabular-nums">
        {program.originalPrice && (
          <span className="mr-2 text-[15px] text-[#9AA39F] line-through">{program.originalPrice}</span>
        )}
        <span className="font-display text-[32px] font-bold tracking-tight text-[#0F4C3A]">{program.price}</span>
        <p className="text-[12px] text-[#5F6662]">{program.period}</p>
      </div>
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#0F4C3A]/[0.08] pt-5">
        {program.features.map((f) => (
          <li key={f} className="flex gap-2 text-[13px] leading-snug text-[#3A403D]">
            <Check className="mt-px w-4 h-4 shrink-0 text-[#0F4C3A]" />
            {f}
          </li>
        ))}
      </ul>
      {program.cta.kind === "payment" ? (
        <button type="button" onClick={onPay} className={ctaClass} data-cta="payment">
          {program.cta.label} <ArrowRight className="w-4 h-4" />
        </button>
      ) : program.cta.external ? (
        <a href={program.cta.href} target="_blank" rel="noopener noreferrer" className={ctaClass}>
          {program.cta.label} <ArrowRight className="w-4 h-4" />
        </a>
      ) : (
        <Link href={program.cta.href} className={ctaClass}>
          {program.cta.label} <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </article>
  );
}

export function AcademyClient({ qrisAvailable }: { qrisAvailable: boolean }) {
  const { showToast } = useToast();
  const [materials, setMaterials] = useState<MaterialsState>(INITIAL_MATERIALS);
  const [payOpen, setPayOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("ringkasan");

  const reload = useCallback(() => {
    fetchMaterials().then(setMaterials);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchMaterials().then((m) => {
      if (alive) setMaterials(m);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Sorot tautan sub-navigasi sesuai seksi yang sedang terlihat.
  useEffect(() => {
    const els = SUB_LINKS.map((l) => document.getElementById(l.id)).filter((e): e is HTMLElement => Boolean(e));
    const io = new IntersectionObserver(
      (records) => {
        const hit = records
          .filter((r) => r.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActiveSection(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const isActive = materials.status === "active";
  const moduleCount = materials.videos.length;
  const totalMinutes = materials.videos.reduce((s, v) => s + v.minutes, 0);
  const freeCount = materials.prompts.filter((p) => p.free).length;
  const lockedCount = materials.prompts.length - freeCount;
  const openPay = () => {
    setAccessOpen(false);
    setPayOpen(true);
  };
  const openAccess = () => {
    setPayOpen(false);
    setAccessOpen(true);
  };

  const logout = async () => {
    await fetch("/api/academy/logout", { method: "POST" }).catch(() => {});
    showToast("Anda sudah keluar dari akses peserta.");
    reload();
  };

  return (
    <>
      {/* Sticky Sub-Navigasi Bertingkat */}
      <div className="sticky top-16 z-30 border-b border-[#0F4C3A]/10 bg-white/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-12 items-center gap-3">
            <a href="#ringkasan" className="shrink-0 whitespace-nowrap text-sm font-semibold text-[#0F4C3A]">
              <span className="hidden sm:inline">KaryaKita </span>AI Academy
            </a>
            <nav aria-label="Navigasi AI Academy" className="hidden md:flex flex-1 justify-center gap-1">
              {SUB_LINKS.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  aria-current={activeSection === l.id ? "true" : undefined}
                  className={`rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    activeSection === l.id ? "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]" : "text-[#5F6662] hover:text-[#1D1D1F]"
                  }`}
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-2">
              {isActive ? (
                <span
                  data-access-badge
                  className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EF] px-2.5 h-7 text-[12px] font-semibold text-[#0F4C3A]"
                >
                  <BadgeCheck className="w-3.5 h-3.5" /> Akses Aktif ✓
                </span>
              ) : (
                <button
                  type="button"
                  onClick={openAccess}
                  data-access-login
                  className="rounded-full px-3 h-7 text-[12px] font-semibold text-[#0F4C3A] hover:bg-[#0F4C3A]/[0.06] whitespace-nowrap"
                >
                  Masuk Akses
                </button>
              )}
              <button
                type="button"
                onClick={openPay}
                className="rounded-full bg-[#0F4C3A] px-3.5 h-7 text-[12px] font-semibold text-white hover:bg-[#0B3D2E] whitespace-nowrap apple-press"
              >
                Daftar Batch 1
              </button>
            </div>
          </div>
          <nav aria-label="Navigasi AI Academy" className="md:hidden -mx-4 flex gap-1 overflow-x-auto px-4 pb-2 soft-scroll">
            {SUB_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                aria-current={activeSection === l.id ? "true" : undefined}
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap ${
                  activeSection === l.id ? "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]" : "text-[#5F6662]"
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-24 md:pb-16 space-y-20 sm:space-y-24">
        {/* Hero / Ringkasan */}
        <section id="ringkasan" aria-labelledby="academy-hero-title" className={`${SECTION_SCROLL} pt-10 sm:pt-16`}>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-10 items-center">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-[#B45309]/10 px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#B45309] tabular-nums">
                BATCH 1 · KUOTA {ACADEMY_SEATS} KURSI
              </span>
              <h1
                id="academy-hero-title"
                className="mt-4 font-display text-[34px] leading-[1.08] sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#1D1D1F]"
              >
                Kuasai AI Praktis untuk Kerja, Bisnis & Kuliah
              </h1>
              <p className="mt-4 max-w-xl text-[16px] sm:text-[17px] leading-relaxed text-[#5F6662]">
                Belajar memakai AI langsung dari contoh nyata — membalas chat pelanggan, membuat konten promosi, sampai
                merangkum materi kuliah. Cukup sekali bayar, rekaman video & Prompt Pack bisa Anda buka kapan saja.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={openPay}
                  data-hero-pay
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0F4C3A] px-6 text-[15px] font-semibold text-white shadow-md hover:bg-[#0B3D2E] apple-press tabular-nums"
                >
                  Daftar Workshop ({ACADEMY_WORKSHOP_PRICE_LABEL}) <ArrowRight className="w-4 h-4" />
                </button>
                {isActive ? (
                  <a
                    href="#video"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#0F4C3A]/20 bg-white px-6 text-[15px] font-semibold text-[#0F4C3A] hover:bg-[#E8F5EF] apple-press"
                  >
                    Lanjut Belajar <ArrowRight className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={openAccess}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#0F4C3A]/20 bg-white px-6 text-[15px] font-semibold text-[#0F4C3A] hover:bg-[#E8F5EF] apple-press"
                  >
                    <KeyRound className="w-4 h-4" /> Sudah Daftar? Buka Akses
                  </button>
                )}
              </div>
              {isActive && materials.participant && (
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#5F6662]">
                  <span>
                    Masuk sebagai <strong className="text-[#1D1D1F]">{materials.participant.name}</strong>
                  </span>
                  <button type="button" onClick={logout} className="inline-flex items-center gap-1 font-semibold text-[#0F4C3A] underline underline-offset-2">
                    <LogOut className="w-3.5 h-3.5" /> Keluar
                  </button>
                </p>
              )}
            </div>

            <aside
              aria-label="Ringkasan Workshop Batch 1"
              className="rounded-3xl border border-[#0F4C3A]/10 bg-white/90 p-6 shadow-[0_18px_40px_rgba(15,76,58,0.08)] backdrop-blur"
            >
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]">Workshop Publik Batch 1</p>
              <p className="mt-2 tabular-nums">
                <span className="mr-2 text-[16px] text-[#9AA39F] line-through">{ACADEMY_WORKSHOP_ORIGINAL}</span>
                <span className="font-display text-[40px] font-bold tracking-tight text-[#0F4C3A]">{ACADEMY_WORKSHOP_PRICE_LABEL}</span>
              </p>
              <p className="text-[13px] text-[#5F6662]">Sekali bayar · akses sepuasnya · tanpa langganan bulanan</p>
              <dl className="mt-5 grid grid-cols-2 gap-3 tabular-nums">
                {[
                  ["2,5 jam", "Sesi live praktik"],
                  [`${moduleCount} modul`, `Rekaman ${formatMinutes(totalMinutes)}`],
                  [`${materials.prompts.length} prompt`, "Prompt Pack siap pakai"],
                  ["Resmi", "E-Sertifikat peserta"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-[#F8FAF9] p-3">
                    <dt className="sr-only">{l}</dt>
                    <dd>
                      <span className="block text-[17px] font-bold text-[#1D1D1F]">{v}</span>
                      <span className="block text-[12px] text-[#5F6662]">{l}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          {/* 4 langkah singkat */}
          <ol className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ACCESS_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-2xl border border-[#0F4C3A]/10 bg-white/70 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F4C3A] text-[12px] font-bold text-white tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-[#1D1D1F] tabular-nums">{s.title}</span>
                  <span className="block text-[12px] leading-snug text-[#5F6662]">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Program */}
        <section id="program" aria-labelledby="academy-program-title" className={SECTION_SCROLL}>
          <div id="academy-program-title">
            <SectionHeading
              eyebrow="3 Program Resmi"
              title="Pilih cara belajar yang paling cocok"
              body="Semua program dibayar sekali di awal — tidak ada biaya langganan bulanan."
            />
          </div>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {ACADEMY_PROGRAMS.map((p) => (
              <ProgramCard key={p.id} program={p} onPay={openPay} />
            ))}
          </div>
        </section>

        {/* Prompt */}
        <section id="prompt" aria-labelledby="academy-prompt-title" className={SECTION_SCROLL}>
          <div id="academy-prompt-title" className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Perpustakaan Prompt Pack"
              title="Prompt siap pakai, tinggal salin"
              body={`Coba ${freeCount} prompt gratis sekarang. ${lockedCount} prompt utama lainnya terbuka untuk peserta workshop.`}
            />
            {isActive && (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E8F5EF] px-3 py-1.5 text-[12px] font-semibold text-[#0F4C3A]">
                <CheckCircle2 className="w-4 h-4" /> Semua prompt terbuka
              </span>
            )}
          </div>
          <div className="mt-7">
            <PromptLibrary materials={materials} onUnlock={openPay} />
          </div>
        </section>

        {/* Video */}
        <section id="video" aria-labelledby="academy-video-title" className={SECTION_SCROLL}>
          <div id="academy-video-title">
            <SectionHeading
              eyebrow="Video Rekaman Webinar"
              title="Ulangi materi kapan saja"
              body={`${moduleCount} modul rekaman workshop, total ${formatMinutes(totalMinutes)}. Cuplikan & silabus bisa dilihat semua pengunjung.`}
            />
          </div>
          <div className="mt-7">
            <VideoLibrary materials={materials} onRegister={openPay} onAccess={openAccess} />
          </div>
        </section>

        {/* Penutup */}
        <section aria-label="Bantuan pendaftaran" className="rounded-3xl bg-[#0F4C3A] px-6 py-10 sm:px-10 text-white">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Masih ragu atau ada pertanyaan?</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                Admin AI Academy siap membantu lewat WhatsApp, {ACADEMY_ADMIN_HOURS}.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={openPay}
                className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-[#0F4C3A] apple-press"
              >
                Daftar Batch 1
              </button>
              <a
                href={academyHelpWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-white/30 px-5 text-[14px] font-semibold text-white hover:bg-white/10 apple-press"
              >
                <MessageCircle className="w-4 h-4 text-[#FCD34D]" /> Tanya Admin
              </a>
            </div>
          </div>
        </section>
      </div>

      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} qrisAvailable={qrisAvailable} onOpenAccess={openAccess} />
      <Suspense fallback={null}>
        <AccessGate
          manualOpen={accessOpen}
          onClose={() => setAccessOpen(false)}
          onVerified={() => {
            setAccessOpen(false);
            reload();
          }}
          onRegister={openPay}
        />
      </Suspense>
    </>
  );
}
