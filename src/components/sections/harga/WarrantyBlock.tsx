import React from "react";
import { CircleSlash, ShieldCheck } from "lucide-react";

const INCLUDED = [
  "Perbaikan bug fungsional pada fitur yang disepakati",
  "Error tampilan akibat update browser standar",
  "Perbaikan error query database, rumus, atau skrip data buatan KaryaKita",
];

const EXCLUDED = [
  "Penambahan fitur atau halaman baru",
  "Perombakan desain ulang",
  "Input konten rutin",
  "Dampak serangan siber atau breaking update API pihak ketiga",
  "Biaya infrastruktur pihak ketiga (perpanjangan domain, server/database berbayar, lisensi API)",
];

export function WarrantyBlock() {
  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B45309]">
          Transparansi Klausul
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#1D1D1F] mt-1.5">
          Garansi Teknis 1 Tahun
        </h2>
        <p className="text-sm text-[#5F6662] leading-relaxed mt-2">
          Berlaku untuk seluruh paket WebTech dan Assist & Data. Batasannya kami
          tulis terbuka agar tidak ada yang samar (Zero Gharar).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 mt-6">
        <div className="rounded-2xl bg-white/85 border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center">
              <ShieldCheck className="w-4.5 h-4.5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">Termasuk Garansi</p>
              <p className="text-[11px] text-[#5F6662] tabular-nums">
                12 Bulan · Respons 1x24 Jam Kerja
              </p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-[#1D1D1F]/85 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0F4C3A] shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white/85 border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#B45309]/10 text-[#B45309] flex items-center justify-center">
              <CircleSlash className="w-4.5 h-4.5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1D1D1F]">Di Luar Garansi</p>
              <p className="text-[11px] text-[#5F6662]">Ditangani terpisah</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {EXCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-[#1D1D1F]/85 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B45309] shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-[#5F6662] leading-relaxed mt-4 pt-3 border-t border-slate-200/80 tabular-nums">
            Tersedia opsi Maintenance Retainer Tahun ke-2 mulai
            Rp300.000–Rp750.000/bulan.
          </p>
        </div>
      </div>
    </div>
  );
}
