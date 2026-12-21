import React from "react";
import { HandCoins, ListChecks, MonitorCheck, ReceiptText } from "lucide-react";

/** Lapis 2 transparansi harga: cara KaryaKita menyusun estimasi (statis, tanpa rincian biaya internal). */
const PRINCIPLES = [
  {
    Icon: ListChecks,
    title: "Berbasis Ruang Lingkup",
    body: "Total dihitung dari sub-paket yang benar-benar Anda pilih, masing-masing dengan hasil kerja dan SLA tertulis, bukan paket pukul rata.",
  },
  {
    Icon: MonitorCheck,
    title: "Standar Desain & Performa Produksi",
    body: "Setiap proyek melewati tahap desain, pengerjaan, dan pengujian sebelum diserahkan; paket WebTech dibangun mobile-first, responsif, dan teroptimasi kecepatan.",
  },
  {
    Icon: ReceiptText,
    title: "Tanpa Biaya Tersembunyi",
    body: "Biaya pengerjaan studio dipisahkan tegas dari biaya layanan pihak ketiga (perpanjangan domain, server berbayar, kuota API) sejak kesepakatan awal.",
  },
  {
    Icon: HandCoins,
    title: "Skema Pembayaran Aman & Bertahap",
    body: "Diawali kesepakatan ruang lingkup tertulis, DP 50% untuk memulai pengerjaan, dan pelunasan setelah hasil diuji dan disetujui bersama.",
    badge: "Akad Ijarah bi al-'Amal",
  },
];

export function PricingMethodologySection() {
  return (
    <section aria-labelledby="landasan-harga-title" data-pricing-methodology className="space-y-5">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F4C3A]">Transparansi Harga</p>
        <h2
          id="landasan-harga-title"
          className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1D1D1F] mt-1.5 leading-tight"
        >
          Bagaimana KaryaKita Menghitung Estimasi
        </h2>
        <p className="text-[14px] text-[#4A5550] leading-relaxed mt-2">
          Setiap angka berasal dari daftar harga resmi yang sama untuk semua klien, lengkap dengan ruang lingkup yang
          bisa Anda periksa sebelum memutuskan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        {PRINCIPLES.map(({ Icon, title, body, badge }) => (
          <article
            key={title}
            className="rounded-3xl bg-[#F8FAF9]/90 backdrop-blur-xl border border-[#0F4C3A]/10 shadow-[0_1px_2px_rgba(15,46,36,0.04),0_10px_30px_rgba(15,46,36,0.06)] p-5 sm:p-6 flex gap-4"
          >
            <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#EEF5F2] border border-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center">
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#1D1D1F]">{title}</h3>
              <p className="text-[13.5px] leading-relaxed text-[#4A5550] mt-1">{body}</p>
              {badge && (
                <span className="inline-flex mt-2.5 px-2.5 py-0.5 rounded-full bg-[#B45309]/10 text-[#B45309] text-[11px] font-semibold">
                  {badge}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
