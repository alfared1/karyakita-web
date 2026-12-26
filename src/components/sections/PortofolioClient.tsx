"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Layers,
  MapPin,
} from "lucide-react";
import {
  portfolioData,
  type PortfolioCategory,
  type PortfolioItem,
} from "@/data/portfolio";
import { GlassModal } from "@/components/ui/GlassModal";

const PORTFOLIO_FILTERS: Array<"Semua" | PortfolioCategory> = [
  "Semua",
  "AI & PWA",
  "Web Platform",
];

export function PortofolioClient() {
  const [filter, setFilter] = useState<"Semua" | PortfolioCategory>("Semua");
  const [selectedProject, setSelectedProject] =
    useState<PortfolioItem | null>(null);

  const filteredItems = useMemo(() => {
    if (filter === "Semua") return portfolioData;
    return portfolioData.filter((item) => item.category === filter);
  }, [filter]);

  // Grid desktop/tablet mengikuti jumlah kartu agar tidak ada kartu yatim:
  // 1 = satu kartu proporsional, 2 & 4 = 2 kolom simetris, 3 = 3 kolom.
  const count = filteredItems.length;
  const gridLayout =
    count === 1
      ? "md:grid-cols-1 md:max-w-md md:mx-auto"
      : count === 3
        ? "md:grid-cols-2 md:mx-0 lg:grid-cols-3 lg:gap-6"
        : "md:grid-cols-2 md:max-w-5xl md:mx-auto lg:gap-8";

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filter Pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {PORTFOLIO_FILTERS.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              aria-pressed={active}
              className={`min-h-[44px] px-4 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${
                active
                  ? "btn-emerald-grad text-white"
                  : "bg-white/75 hover:bg-white text-[#1D1D1F] border border-[#0F4C3A]/15"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Mobile: snap carousel dengan kartu berikutnya mengintip.
          Desktop: grid 2–3 kolom. */}
      <div
        data-portfolio-grid={count}
        className={`flex md:grid ${gridLayout} overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none scroll-px-4 md:scroll-px-0 gap-4 md:gap-5 px-4 -mx-4 md:px-0 pt-1 pb-4 no-scrollbar`}
      >
        {filteredItems.map((project) => (
          <article
            key={project.id}
            data-portfolio-card={project.id}
            className="w-[84vw] max-w-[330px] shrink-0 snap-start md:w-auto md:max-w-none glass-card glass-card-hover rounded-[26px] overflow-hidden h-full flex flex-col"
          >
            <div>
              {/* Visual Header */}
              <div className="relative h-36 sm:h-48 w-full bg-[#EBF3EE] border-b border-[#0F4C3A]/10 overflow-hidden">
                {project.imagePath ? (
                  <Image
                    src={project.imagePath}
                    alt={project.imageAlt ?? project.title}
                    fill
                    className="object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                    sizes={count === 3 ? "(max-width: 768px) 84vw, (max-width: 1024px) 50vw, 33vw" : "(max-width: 768px) 84vw, 50vw"}
                  />
                ) : (
                  <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-[#0F4C3A] via-[#135E48] to-[#0A3528] text-white">
                    <div className="flex items-center justify-end">
                      <span className="inline-flex items-center gap-1 text-[10px] text-white/80">
                        <MapPin className="w-3 h-3" />
                        &lt; 2 km Radius
                      </span>
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold tracking-tight">
                        {project.title}
                      </p>
                      <p className="text-xs text-white/80 mt-1">
                        Surplus Food Rescue PWA · Next.js + PostGIS
                      </p>
                    </div>
                  </div>
                )}

                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur text-[#0F4C3A] text-[10px] font-bold shadow-sm">
                  {project.categoryBadge}
                </span>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#1D1D1F]">
                  {project.title}
                </h2>
                <p className="text-xs text-[#5F6662] mt-1 sm:mt-1.5 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {project.tagline}
                </p>

                <div className="mt-3 sm:mt-4 rounded-2xl bg-[#0F4C3A]/[0.05] border border-[#0F4C3A]/12 px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold text-[#0F4C3A]">
                    {project.metrics}
                  </p>
                </div>

                {/* Tech Stack */}
                <div className="mt-3 sm:mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full bg-white/80 border border-[#0F4C3A]/12 text-[10px] font-medium text-[#1D1D1F]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer CTAs */}
            <div className="mt-auto px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#0F4C3A]/10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="flex-1 min-h-[44px] rounded-full bg-white hover:bg-[#0F4C3A]/5 border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center gap-1.5 transition apple-press cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                Lihat Detail
              </button>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] rounded-full btn-emerald-grad text-white px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press"
              >
                Live Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Case Study Modal */}
      <GlassModal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        subtitle={
          selectedProject
            ? `${selectedProject.categoryBadge} · ${selectedProject.category}`
            : undefined
        }
      >
        {selectedProject && (
          <div className="space-y-4">
            {selectedProject.imagePath && (
              <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-[#0F4C3A]/15">
                <Image
                  src={selectedProject.imagePath}
                  alt={selectedProject.imageAlt ?? selectedProject.title}
                  fill
                  className="object-cover object-top"
                  sizes="520px"
                />
              </div>
            )}

            <p className="text-sm text-[#1D1D1F]/85 leading-relaxed">
              {selectedProject.description}
            </p>

            <div className="rounded-2xl bg-[#0F4C3A]/[0.05] border border-[#0F4C3A]/15 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5F6662]">
                Capaian & Validasi
              </p>
              <p className="text-xs font-semibold text-[#0F4C3A] mt-1">
                {selectedProject.metrics}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selectedProject.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full bg-white border border-[#0F4C3A]/15 text-xs font-medium text-[#1D1D1F]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] rounded-full btn-emerald-grad text-white px-5 text-xs font-semibold flex items-center justify-center gap-2 apple-press"
              >
                Kunjungi Live Site
                <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                href="/kontak?service=webtech"
                prefetch={true}
                onClick={() => setSelectedProject(null)}
                className="flex-1 min-h-[44px] rounded-full bg-white hover:bg-[#0F4C3A]/5 border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center gap-2 transition apple-press"
              >
                Bangun Sistem Serupa
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
