"use client";

import React, { useState } from "react";
import { Play, Lock, Clock, FileDown, Award, CheckCircle2, ExternalLink, KeyRound } from "lucide-react";
import { toEmbed, type MaterialsState } from "@/components/academy/academyTypes";
import { INTRO_VIDEO, academyCertificateWaUrl, formatMinutes } from "@/data/academy";

function Player({ url, title, emptyText }: { url: string | null; title: string; emptyText: string }) {
  const target = toEmbed(url);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#0B2A21]">
      {target?.kind === "iframe" ? (
        <iframe
          src={target.src}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : target?.kind === "video" ? (
        <video src={target.src} controls preload="metadata" className="absolute inset-0 h-full w-full bg-black" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
            <Play className="w-6 h-6 translate-x-0.5" />
          </span>
          {target?.kind === "link" ? (
            <a
              href={target.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#0F4C3A]"
            >
              Buka Rekaman <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <p className="max-w-xs text-[13px] leading-relaxed text-white/75">{emptyText}</p>
          )}
        </div>
      )}
    </div>
  );
}

function ModuleThumb({ index, duration, locked }: { index: number; duration: string; locked: boolean }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F4C3A] via-[#0D3F31] to-[#072C21]">
      <span aria-hidden="true" className="absolute -right-3 -bottom-6 font-display text-[88px] font-bold leading-none text-white/[0.07] tabular-nums">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="absolute left-3 top-3 rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums backdrop-blur">
        {duration}
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/25 text-white">
          {locked ? <Lock className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-px" />}
        </span>
      </span>
    </div>
  );
}

export function VideoLibrary({
  materials,
  onRegister,
  onAccess,
}: {
  materials: MaterialsState;
  onRegister: () => void;
  onAccess: () => void;
}) {
  const active = materials.status === "active";
  const modules = materials.videos;
  const intro = materials.intro;
  const totalMinutes = modules.reduce((s, v) => s + v.minutes, 0);
  const [current, setCurrent] = useState<string | null>(null);
  const currentModule = modules.find((v) => v.id === current) ?? modules[0] ?? null;
  const currentPdf = currentModule?.pdfUrl ?? materials.modulePdfUrl;

  return (
    <div className="space-y-6">
      {/* Cuplikan gratis */}
      <article className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5 rounded-3xl border border-[#0F4C3A]/10 bg-white p-4 sm:p-5">
        <Player
          url={intro?.url ?? null}
          title={intro?.title ?? INTRO_VIDEO.title}
          emptyText="Video cuplikan segera tayang. Sementara itu, lihat silabus lengkap di samping."
        />
        <div className="min-w-0 lg:py-1">
          <span className="inline-flex items-center rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#0F4C3A]">
            GRATIS · CUPLIKAN & SILABUS
          </span>
          <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#1D1D1F]">{intro?.title ?? INTRO_VIDEO.title}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#5F6662]">{intro?.description || INTRO_VIDEO.summary}</p>
          <ul className="mt-3 space-y-1.5">
            {INTRO_VIDEO.syllabus.map((s) => (
              <li key={s} className="flex gap-2 text-[13px] text-[#3A403D]">
                <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0 text-[#0F4C3A]" />
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-[#5F6662] tabular-nums">
            Total rekaman workshop: {formatMinutes(totalMinutes)} dalam {modules.length} modul.
          </p>
        </div>
      </article>

      {modules.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-[#0F4C3A]/15 p-8 text-center text-[13px] text-[#5F6662]">
          Modul rekaman segera tersedia.
        </p>
      ) : active && currentModule ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-5" data-video-unlocked>
          <div className="min-w-0 space-y-3">
            <Player
              url={currentModule.url}
              title={currentModule.title}
              emptyText="Rekaman modul ini sedang diunggah admin dan akan muncul di sini tanpa perlu kode baru."
            />
            <div>
              <h3 className="text-[17px] font-bold text-[#1D1D1F]">{currentModule.title}</h3>
              <p className="mt-0.5 text-[13px] text-[#5F6662] tabular-nums">
                {currentModule.durationLabel}
                {currentModule.description ? ` · ${currentModule.description}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPdf ? (
                <a
                  href={currentPdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C3A] px-4 h-10 text-[13px] font-semibold text-white hover:bg-[#0B3D2E] apple-press"
                >
                  <FileDown className="w-4 h-4" /> Unduh Modul PDF
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-4 h-10 text-[13px] font-semibold text-[#5F6662]">
                  <FileDown className="w-4 h-4" /> Modul PDF segera tersedia
                </span>
              )}
              <a
                href={academyCertificateWaUrl(materials.participant?.name ?? "", materials.participant?.email ?? "")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F4C3A]/20 bg-white px-4 h-10 text-[13px] font-semibold text-[#0F4C3A] hover:bg-[#E8F5EF] apple-press"
              >
                <Award className="w-4 h-4" /> Klaim E-Sertifikat
              </a>
            </div>
          </div>
          <ol className="space-y-2">
            {modules.map((v, i) => {
              const on = v.id === currentModule.id;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setCurrent(v.id)}
                    aria-current={on ? "true" : undefined}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                      on ? "border-[#0F4C3A]/40 bg-[#E8F5EF]" : "border-[#0F4C3A]/10 bg-white hover:border-[#0F4C3A]/25"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${
                        on ? "bg-[#0F4C3A] text-white" : "bg-[#0F4C3A]/[0.07] text-[#0F4C3A]"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold leading-snug text-[#1D1D1F]">{v.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[12px] text-[#5F6662] tabular-nums">
                        <Clock className="w-3 h-3" /> {v.durationLabel}
                        {!v.url && <span className="ml-1 text-[#B45309]">· segera diunggah</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((v, i) => (
            <article key={v.id} data-video-card={v.id} className="flex flex-col rounded-3xl border border-[#0F4C3A]/10 bg-white p-3">
              {v.locked ? (
                <ModuleThumb index={i} duration={v.durationLabel} locked />
              ) : (
                <Player url={v.url} title={v.title} emptyText="Cuplikan segera tayang." />
              )}
              <div className="flex flex-1 flex-col px-1 pt-3">
                {v.locked ? (
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#1D1D1F]/[0.06] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#3A403D]">
                    <Lock className="w-3 h-3" /> TERKUNCI
                  </span>
                ) : (
                  <span className="inline-flex w-fit items-center rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#0F4C3A]">
                    GRATIS
                  </span>
                )}
                <h3 className="mt-2 text-[14px] font-bold leading-snug text-[#1D1D1F]">{v.title}</h3>
                <p className="mt-1 flex-1 text-[12px] leading-relaxed text-[#5F6662]">{v.description}</p>
                {v.locked && (
                  <button
                    type="button"
                    onClick={onRegister}
                    className="mt-3 h-9 rounded-full bg-[#0F4C3A] text-[13px] font-semibold text-white hover:bg-[#0B3D2E] apple-press"
                  >
                    Buka Akses Rekaman
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {!active && (
        <p className="text-center text-[13px] text-[#5F6662]">
          Sudah daftar & menerima kode?{" "}
          <button type="button" onClick={onAccess} className="inline-flex items-center gap-1 font-semibold text-[#0F4C3A] underline underline-offset-2">
            <KeyRound className="w-3.5 h-3.5" /> Masuk Akses
          </button>
        </p>
      )}
    </div>
  );
}
