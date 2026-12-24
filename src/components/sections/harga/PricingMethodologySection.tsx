import React from "react";
import { Check, Clock3, Cpu, ReceiptText, ShieldCheck } from "lucide-react";

/**
 * Transparansi Landasan Harga: dasar penyusunan harga yang aman dibuka ke publik.
 * Sengaja tanpa angka HPP maupun persentase margin internal studio.
 */
const TOOLS = [
  "Claude Code",
  "Gemini Pro",
  "Google AI Studio",
  "Vercel",
  "Neon PostgreSQL",
  "Canva Pro",
  "Google Workspace",
];

const INCLUDED = [
  "Setup deployment Vercel & SSL",
  "Konfigurasi awal database Neon",
  "Lisensi alat produksi studio",
  "Domain Hostinger tahun pertama (Rp750.000) untuk Corporate Website, Custom Web App, dan Fast-Track Dashboard",
];

const AT_COST = [
  "Domain baru untuk Landing Page (opsional Rp750.000)",
  "Upgrade server/database dedicated skala besar",
  "Kuota API AI pemakaian tinggi milik klien",
  "Lisensi font/foto stok berbayar atas permintaan khusus",
  "Transport & akomodasi pelatihan AI Academy di luar Bogor–Jabodetabek",
];

const AKAD = [
  { term: "Kepemilikan Penuh", detail: "Istishna' / Ijarah bi al-'Amal, DP 50% lalu pelunasan setelah disetujui" },
  { term: "Sewa Terkelola", detail: "Ijarah: setup sekali, lalu sewa bulanan atau tahunan" },
  { term: "Pembayaran", detail: "Transfer BSI 7350300672 atau QRIS resmi (0% biaya admin)" },
];

const CARD =
  "rounded-3xl bg-[#F8FAF9]/90 backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_1px_2px_rgba(15,46,36,0.04),0_10px_30px_rgba(15,46,36,0.06)] p-5 sm:p-6 min-w-0";

function CardHead({ Icon, title }: { Icon: typeof Cpu; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#EEF5F2] border border-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center">
        <Icon className="w-5 h-5" strokeWidth={1.75} />
      </span>
      <h3 className="font-display text-[15px] sm:text-base font-semibold tracking-tight text-[#1D1D1F] leading-snug">
        {title}
      </h3>
    </div>
  );
}

export function PricingMethodologySection() {
  return (
    <section aria-labelledby="landasan-harga-title" data-pricing-methodology className="space-y-5">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F4C3A]">Transparansi Harga</p>
        <h2
          id="landasan-harga-title"
          className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1D1D1F] mt-1.5 leading-tight text-balance"
        >
          Transparansi Landasan Harga KaryaKita
        </h2>
        <p className="text-[14px] text-[#4A5550] leading-relaxed mt-2 text-pretty">
          Setiap nominal disusun secara jujur berdasarkan perangkat kerja legal, infrastruktur cloud, dan jaminan
          purnajual — tanpa biaya tersembunyi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        <article data-landasan-card="perangkat" className={CARD}>
          <CardHead Icon={Cpu} title="Infrastruktur & Perangkat Legal (0% Bajakan)" />
          <p className="text-[13.5px] leading-relaxed text-[#4A5550] mt-3">
            Seluruh proyek dikerjakan dengan ekosistem resmi berlisensi agar aset Anda aman, cepat, dan siap
            dikembangkan jangka panjang.
          </p>
          <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Perangkat resmi yang dipakai">
            {TOOLS.map((tool) => (
              <li
                key={tool}
                className="px-2.5 py-1 rounded-full bg-white border border-[#0F4C3A]/10 text-[12px] font-medium text-[#0F4C3A]"
              >
                {tool}
              </li>
            ))}
          </ul>
        </article>

        <article data-landasan-card="jam-rekayasa" className={CARD}>
          <CardHead Icon={Clock3} title="Jam Rekayasa Tim & Keberlanjutan Aset" />
          <p className="text-[13.5px] leading-relaxed text-[#4A5550] mt-3">
            Harga mencakup waktu riset, arsitektur sistem, dan pengujian lintas perangkat (mobile &amp; desktop),
            serta perawatan infrastruktur kerja tim agar kualitas pengerjaan selalu konsisten dari proyek ke proyek.
          </p>
        </article>

        <article data-landasan-card="garansi" className={CARD}>
          <CardHead Icon={ShieldCheck} title="Garansi Teknis 1 Tahun & Akad Syariah" />
          <p className="text-[13.5px] leading-relaxed text-[#4A5550] mt-3">
            Seluruh paket WebTech (Kepemilikan Penuh) serta Assist &amp; Data disertai Garansi Teknis 1 Tahun dengan
            respons maksimal 1×24 jam kerja. Akadnya jelas (<em>Istishna&apos;</em> / <em>Ijarah</em>), tanpa bunga
            maupun biaya tersembunyi.
          </p>
          <dl className="mt-4 divide-y divide-[#0F4C3A]/10 rounded-2xl bg-white border border-[#0F4C3A]/10 text-[13px]">
            {AKAD.map(({ term, detail }) => (
              <div key={term} className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-3">
                <dt className="font-semibold text-[#1D1D1F] sm:w-40 sm:shrink-0">{term}</dt>
                <dd className="text-[#4A5550] leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#B45309]/10 text-[#B45309] text-[11px] font-semibold">
              Respons maks. 1×24 jam kerja
            </span>
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#0F4C3A]/[0.08] text-[#0F4C3A] text-[11px] font-semibold">
              Tanpa bunga
            </span>
          </div>
        </article>

        <article data-landasan-card="rincian" className={CARD}>
          <CardHead Icon={ReceiptText} title="Sudah Termasuk vs Ditagihkan Terpisah" />
          <div className="mt-3.5 grid grid-cols-1 gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0F4C3A]">Sudah termasuk dalam paket</p>
              <ul className="mt-2 space-y-1.5">
                {INCLUDED.map((item) => (
                  <li key={item} className="flex gap-2 text-[13px] leading-relaxed text-[#3A4540]">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0F4C3A]" strokeWidth={2} aria-hidden="true" />
                    <span className="tabular-nums">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-3.5 border-t border-[#0F4C3A]/10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#B45309]">
                Ditagihkan terpisah sesuai pemakaian (at-cost)
              </p>
              <ul className="mt-2 space-y-1.5">
                {AT_COST.map((item) => (
                  <li key={item} className="flex gap-2 text-[13px] leading-relaxed text-[#3A4540]">
                    <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
                    <span className="tabular-nums">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
