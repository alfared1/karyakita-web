"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { servicesCatalog, type ServiceCatalogItem } from "@/data/services";
import { HorizontalRail } from "@/components/ui/HorizontalRail";
import { GlassModal } from "@/components/ui/GlassModal";
import { RancangWebBanner } from "@/components/konsep-web/RancangWebBanner";

export function LayananClient() {
  const [selectedService, setSelectedService] =
    useState<ServiceCatalogItem | null>(null);

  return (
    <>
      <HorizontalRail scrollStep={360} railClassName="rail-gap-compact">
        {servicesCatalog.map((service) => (
          <article
            key={service.id}
            id={service.id}
            className={`scroll-mt-[90px] rail-item w-[82vw] max-w-[320px] sm:w-[350px] sm:max-w-none glass-card glass-card-hover rounded-[24px] p-6 flex flex-col justify-between transition-all ${
              service.isFeatured
                ? "ring-1 ring-[#0F4C3A]/30 bg-white/85"
                : ""
            }`}
          >
            <div>
              {/* Top Bar */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="relative w-12 h-12 rounded-[14px] overflow-hidden shadow-sm shrink-0 bg-[#0F4C3A]">
                  <Image
                    src={service.logoPath}
                    alt={service.logoAlt}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#0F4C3A]/8 text-[#0F4C3A] border border-[#0F4C3A]/15 tabular-nums">
                  {service.priceStart}
                </span>
              </div>

              {/* Title & Category */}
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5F6662]">
                {service.categoryLabel}
              </p>
              <h2 className="font-display text-lg font-bold text-[#1D1D1F] mt-1">
                {service.name}
              </h2>
              <p className="text-sm text-[#5F6662] mt-2 leading-relaxed">
                {service.tagline}
              </p>

              {/* Highlights */}
              <ul className="mt-4 pt-4 border-t border-[#0F4C3A]/10 space-y-2">
                {service.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#1D1D1F]/85 leading-relaxed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer CTA */}
            <div className="mt-6 pt-4 border-t border-[#0F4C3A]/10 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setSelectedService(service)}
                className="w-full min-h-[44px] rounded-full btn-emerald-grad text-white px-4 text-xs font-semibold flex items-center justify-center gap-1.5 apple-press cursor-pointer"
              >
                Tanya Layanan Ini
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <Link
                href={
                  service.id === "kustom"
                    ? "/kontak?service=kustom"
                    : `/harga?unit=${service.id}`
                }
                prefetch={true}
                className="w-full min-h-[40px] rounded-full bg-white/75 hover:bg-white border border-[#0F4C3A]/15 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center gap-1.5 transition apple-press"
              >
                Bandingkan Harga
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </HorizontalRail>

      <RancangWebBanner
        title="Rancang Web: lihat gambaran website Anda dulu"
        description="Pilih bidang usaha, gaya tampilan, dan fitur, lalu lihat prototipe live beserta estimasi paket WebTech."
      />

      {/* Detail GlassModal */}
      <GlassModal
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService?.name}
        subtitle={
          selectedService
            ? `${selectedService.categoryLabel} · ${selectedService.priceStart}`
            : undefined
        }
      >
        {selectedService && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-[12px] overflow-hidden shadow-xs shrink-0 bg-[#0F4C3A]">
                <Image
                  src={selectedService.logoPath}
                  alt={selectedService.logoAlt}
                  fill
                  className="object-cover"
                  sizes="44px"
                />
              </div>
              <p className="text-sm text-[#1D1D1F]/85 leading-relaxed">
                {selectedService.description}
              </p>
            </div>

            <div className="rounded-2xl bg-[#0F4C3A]/[0.04] border border-[#0F4C3A]/12 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F4C3A]">
                Cakupan Deliverable Utama
              </p>
              <ul className="space-y-2">
                {selectedService.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#1D1D1F]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5F6662]">
                Cocok Untuk
              </p>
              <p className="text-xs font-medium text-[#1D1D1F] mt-1">
                {selectedService.recommendedFor}
              </p>
            </div>

            {selectedService.id === "webtech" && (
              <Link
                href="/konsep-web"
                prefetch={true}
                onClick={() => setSelectedService(null)}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#0F4C3A]/[0.05] border border-[#0F4C3A]/15 px-4 py-3 text-xs font-semibold text-[#0F4C3A] apple-press"
              >
                Rancang Web: simulasikan website Anda & lihat prototipenya
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Link
                href={`/kontak?service=${selectedService.id}`}
                prefetch={true}
                onClick={() => setSelectedService(null)}
                className="flex-1 min-h-[44px] rounded-full btn-emerald-grad text-white px-5 text-xs font-semibold flex items-center justify-center gap-2 apple-press"
              >
                Diskusikan Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={
                  selectedService.id === "kustom"
                    ? "/harga"
                    : `/harga?unit=${selectedService.id}`
                }
                prefetch={true}
                onClick={() => setSelectedService(null)}
                className="min-h-[44px] rounded-full px-5 bg-white border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center justify-center transition hover:bg-[#0F4C3A]/5 apple-press"
              >
                Lihat Paket Harga
              </Link>
            </div>
          </div>
        )}
      </GlassModal>
    </>
  );
}
