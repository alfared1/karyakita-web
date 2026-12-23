"use client";

import { useState } from "react";
import { HOME_SWATCHES } from "@/components/home/homeStyles";

/** Pemilih warna mini: klik swatch → kartu website contoh langsung berganti warna. */
export function ColorPreviewCard() {
  const [swatch, setSwatch] = useState(HOME_SWATCHES[0]);

  return (
    <div
      data-home-color={swatch.id}
      className="kk-badge-surface rounded-3xl p-4 sm:p-6"
    >
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_-16px_rgba(15,76,58,0.18)]">
        <div className="flex items-center justify-between px-5 py-3.5">
          <span className="font-display text-[14px] font-bold transition-colors duration-300" style={{ color: swatch.main }}>
            Klinik Anda
          </span>
          <span aria-hidden="true" className="flex gap-3">
            {[26, 20, 30].map((w) => (
              <span key={w} className="h-1.5 rounded-full bg-[#1D1D1F]/10" style={{ width: w }} />
            ))}
          </span>
        </div>
        <div className="px-5 py-7 transition-colors duration-300" style={{ backgroundColor: swatch.soft }}>
          <p className="max-w-[17ch] font-display text-[22px] font-bold leading-tight text-[#0F172A]">
            Periksa tanpa antre, daftar dari rumah.
          </p>
          <span
            className="mt-4 inline-block rounded-full px-4 py-2 text-[12px] font-semibold text-white transition-colors duration-300"
            style={{ backgroundColor: swatch.main }}
          >
            Buat janji temu
          </span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-[#1D1D1F]/[0.08] px-2 py-4 text-center">
          {["Dokter umum", "Gigi", "Laboratorium"].map((label) => (
            <span key={label} className="px-1 text-[12px] font-medium text-[#475569]">
              <span
                aria-hidden="true"
                className="mx-auto mb-2 block h-1.5 w-6 rounded-full transition-colors duration-300"
                style={{ backgroundColor: swatch.main }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Coba warna brand" className="mt-4 grid grid-cols-3 gap-2">
        {HOME_SWATCHES.map((s) => {
          const active = swatch.id === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSwatch(s)}
              className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/50 ${
                active ? "bg-white text-[#0F172A] shadow-sm ring-1 ring-[#0F4C3A]/30" : "bg-white/55 text-[#475569] hover:bg-white/80"
              }`}
            >
              <span className="h-4 w-4 rounded-full border border-white shadow-[0_0_0_1px_rgba(15,23,42,0.08)]" style={{ backgroundColor: s.main }} />
              {s.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
