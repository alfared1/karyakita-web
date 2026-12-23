"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, MapPin, MessageCircle, Plus } from "lucide-react";
import { HOME_SWATCHES } from "@/components/home/homeStyles";

const MODULES = [
  { id: "katalog", label: "Katalog produk" },
  { id: "form", label: "Formulir pesan" },
  { id: "lokasi", label: "Peta lokasi" },
  { id: "wa", label: "Tombol WhatsApp" },
] as const;

type ModuleId = (typeof MODULES)[number]["id"];

export function StudioPanel() {
  const [swatch, setSwatch] = useState(HOME_SWATCHES[0]);
  const [modules, setModules] = useState<ModuleId[]>(["katalog", "wa"]);
  const has = (id: ModuleId) => modules.includes(id);
  const toggle = (id: ModuleId) =>
    setModules((cur) => (cur.includes(id) ? cur.filter((m) => m !== id) : [...cur, id]));

  return (
    <div className="grid flex-1 text-left md:grid-cols-[328px_1fr]" data-home-studio={swatch.id}>
      <div className="flex flex-col p-4 sm:p-6">
        <p className="text-[13px] font-semibold text-[#0F172A]">Warna brand</p>
        <div role="group" aria-label="Pilih warna brand contoh" className="mt-2.5 flex gap-2">
          {HOME_SWATCHES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={swatch.id === s.id}
              onClick={() => setSwatch(s)}
              className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/50 ${
                swatch.id === s.id ? "border-[#0F4C3A] text-[#0F172A]" : "border-[#0F4C3A]/[0.12] text-[#475569] hover:border-[#0F4C3A]/30"
              }`}
            >
              <span className="h-4 w-4 rounded-full" style={{ backgroundColor: s.main }} />
              {s.name}
            </button>
          ))}
        </div>

        <p className="mt-6 text-[13px] font-semibold text-[#0F172A]">Fitur website</p>
        <div role="group" aria-label="Pilih fitur website contoh" className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-1">
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={has(m.id)}
              onClick={() => toggle(m.id)}
              className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-1.5 rounded-xl px-3 text-left text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/50 sm:text-[13px] ${
                has(m.id) ? "bg-[#EEF5F2] text-[#0F4C3A]" : "bg-[#F8FAF9] text-[#475569] hover:bg-[#EEF5F2]/70"
              }`}
            >
              {m.label}
              {has(m.id) ? (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        <Link
          href="/konsep-web"
          prefetch={true}
          className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0F4C3A] px-5 text-[14px] font-semibold text-white hover:bg-[#0C3F30] apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/50 focus-visible:ring-offset-2 md:mt-auto"
        >
          Lanjutkan di Studio
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Pratinjau: tinggi tetap supaya bingkai tidak bergeser ketika fitur dinyalakan atau dimatikan. */}
      <div className="border-t border-[#0F4C3A]/[0.08] bg-[#EEF5F2] p-3 sm:p-6 md:border-l md:border-t-0">
        <div className="relative flex h-[372px] flex-col overflow-hidden rounded-2xl bg-white md:h-full md:min-h-[420px]">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-display text-[13px] font-bold transition-colors duration-300" style={{ color: swatch.main }}>
              Nama Usaha
            </span>
            <span aria-hidden="true" className="flex gap-3">
              {[24, 30, 22].map((w) => (
                <span key={w} className="h-1.5 rounded-full bg-[#1D1D1F]/10" style={{ width: w }} />
              ))}
            </span>
          </div>
          <div className="px-4 py-5 transition-colors duration-300 sm:px-6 sm:py-7" style={{ backgroundColor: swatch.main }}>
            <p className="max-w-[16ch] font-display text-[19px] font-bold leading-tight text-white sm:text-[24px]">
              Kue rumahan, dipanggang setiap pagi.
            </p>
            <span className="mt-3.5 inline-block rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold" style={{ color: swatch.main }}>
              Pesan sekarang
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 p-4 sm:px-6">
            {has("katalog") && (
              <div className="kk-fade-in grid grid-cols-3 gap-2.5">
                {["Roti sobek", "Bolu pandan", "Kue kering"].map((name) => (
                  <div key={name}>
                    <div className="flex h-12 items-end justify-center rounded-lg transition-colors duration-300 sm:h-14" style={{ backgroundColor: swatch.soft }}>
                      <span className="h-6 w-10 rounded-t-full opacity-80 transition-colors duration-300" style={{ backgroundColor: swatch.main }} />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-[#0F172A] sm:text-[12px]">{name}</p>
                  </div>
                ))}
              </div>
            )}
            {(has("form") || has("lokasi")) && (
              <div className="grid grid-cols-2 gap-2.5">
                {has("form") && (
                  <div className="kk-fade-in rounded-lg border border-[#1D1D1F]/10 p-2.5">
                    <p className="text-[11px] font-semibold text-[#0F172A]">Pesan kue</p>
                    <span className="mt-2 block h-3 rounded bg-[#1D1D1F]/[0.06]" />
                    <span className="mt-1.5 block h-3 rounded transition-colors duration-300" style={{ backgroundColor: swatch.main }} />
                  </div>
                )}
                {has("lokasi") && (
                  <div
                    className="kk-fade-in flex min-h-[70px] flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition-colors duration-300"
                    style={{ backgroundColor: swatch.soft, color: swatch.main }}
                  >
                    <MapPin className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    Lokasi toko
                  </div>
                )}
              </div>
            )}
          </div>

          {has("wa") && (
            <span
              className="kk-fade-in absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold text-white transition-colors duration-300"
              style={{ backgroundColor: swatch.main }}
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Chat WhatsApp
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
