import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FREE_PROMPTS, VIDEO_MODULES } from "@/data/academy";
import { formatRupiahShort, managedRentalPackages } from "@/data/pricing";
import { HOME_CONTAINER, HOME_HEADING, HOME_LINK_ARROW, HOME_SECTION_Y, HOME_TEXT_LINK } from "@/components/home/homeStyles";

const RENTAL_FROM = formatRupiahShort(Math.min(...managedRentalPackages.map((p) => p.monthlyIdr)));

const CARD = "flex flex-col overflow-hidden rounded-3xl border border-[#0F4C3A]/[0.08] bg-white";

const SMALL_CARDS = [
  { name: "KaryaKita Design", text: "Identitas merek, logo vektor bersih, pedoman brand, dan desain UI/UX." },
  { name: "KaryaKita Assist & Data", text: "Analisis data, pitch deck investor, SOP bisnis, dan studi kelayakan." },
  {
    name: "KaryaKita Media & Affiliate",
    text: "Video promosi performa tinggi (Hook–Story–Offer) dan jaringan affiliate tanpa stok.",
  },
];

function WebTechArt() {
  return (
    <div aria-hidden="true" className="relative mt-8 h-80 overflow-hidden bg-[#EEF5F2]">
      <div className="absolute inset-x-5 top-8 h-full overflow-hidden rounded-t-2xl border border-[#0F4C3A]/10 bg-white sm:left-8 sm:right-24 md:right-8 lg:right-24">
        <div className="flex items-center gap-1.5 border-b border-[#0F4C3A]/[0.08] px-4 py-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2 w-2 rounded-full bg-[#CFE0D8]" />
          ))}
          <span className="ml-3 h-4 w-40 rounded-full bg-[#F1F5F3]" />
        </div>
        <div className="flex h-full">
          <div className="w-14 space-y-3 border-r border-[#0F4C3A]/[0.08] p-3.5">
            <span className="block h-5 w-5 rounded-md bg-[#0F4C3A]" />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="block h-1.5 rounded-full bg-[#0F4C3A]/15" />
            ))}
          </div>
          <div className="flex-1 p-4">
            <p className="font-display text-[13px] font-bold text-[#1D1D1F]">Kunjungan website</p>
            <svg viewBox="0 0 320 110" preserveAspectRatio="none" className="mt-4 h-44 w-full">
              {[34, 48, 42, 60, 54, 72, 66, 90].map((h, i) => (
                <rect key={i} x={i * 41} y={110 - h} width="26" height={h} rx="4" fill="#0F4C3A" fillOpacity={i === 7 ? 1 : 0.16} />
              ))}
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-6 right-8 hidden h-64 w-32 overflow-hidden rounded-[22px] border-[5px] border-[#1D1D1F] bg-white sm:block md:hidden lg:block">
        <div className="bg-[#0F4C3A] px-3 pb-4 pt-5">
          <p className="font-display text-[12px] font-bold leading-tight text-white">Buka toko daring dalam hitungan hari.</p>
          <span className="mt-2.5 block h-4 w-14 rounded-full bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-2 p-2.5">
          {["#EEF5F2", "#FAEEDF", "#FAEEDF", "#EEF5F2"].map((c, i) => (
            <span key={i} className="h-12 rounded-lg" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AcademyArt() {
  return (
    <div aria-hidden="true" className="relative mt-8 h-80 overflow-hidden bg-[#EEF5F2]">
      <div className="absolute inset-x-5 top-8 rounded-2xl border border-[#0F4C3A]/10 bg-white p-4 sm:left-8 sm:right-8 sm:p-5 lg:right-32">
        <p className="text-[12px] font-semibold text-[#5F6662]">Kurikulum workshop</p>
        <ul className="mt-1.5 divide-y divide-[#0F4C3A]/[0.08]">
          {VIDEO_MODULES.map((m) => (
            <li key={m.id} className="flex items-baseline justify-between gap-4 py-2.5 text-[13px] last:hidden lg:last:flex">
              <span className="truncate font-medium text-[#1D1D1F]">{m.title.replace(/^Modul \d+ — /, "")}</span>
              <span className="shrink-0 text-[12px] text-[#5F6662] tabular-nums">{m.minutes} mnt</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -bottom-3 right-5 w-60 rounded-2xl bg-[#0F4C3A] p-4 pb-7 text-white sm:right-8">
        <p className="text-[12px] font-semibold text-[#FCD34D]">Prompt Pack</p>
        <p className="mt-1.5 font-display text-[15px] font-bold leading-snug">{FREE_PROMPTS[0].title}</p>
        <p className="mt-2 text-[12px] text-white/80">Peran · Tugas · Konteks · Format</p>
      </div>
    </div>
  );
}

export function ServicesBento() {
  return (
    <section aria-labelledby="home-services-title" className={`bg-[#F8FAF9] ${HOME_SECTION_Y}`}>
      <div className={HOME_CONTAINER}>
        <h2 id="home-services-title" className={`${HOME_HEADING} max-w-2xl`}>
          Satu studio, lima keahlian terintegrasi.
        </h2>

        <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2 md:gap-5">
          <article className={CARD}>
            <div className="px-6 pt-7 sm:px-8 sm:pt-9">
              <h3 className="font-display text-[24px] font-bold text-[#1D1D1F] sm:text-[28px]">KaryaKita WebTech</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] xl:text-[14.5px]">
                Landing page konversi, corporate website, hingga dashboard internal. Tersedia skema Kepemilikan Penuh dan
                Sewa Terkelola mulai {RENTAL_FROM}/bln.
              </p>
              <Link href="/harga" prefetch={true} className={`${HOME_TEXT_LINK} mt-3`}>
                Lihat paket &amp; harga
                <ArrowRight className={HOME_LINK_ARROW} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-auto">
              <WebTechArt />
            </div>
          </article>

          <article className={CARD}>
            <div className="px-6 pt-7 sm:px-8 sm:pt-9">
              <h3 className="font-display text-[24px] font-bold text-[#1D1D1F] sm:text-[28px]">KaryaKita AI Academy</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] xl:text-[14.5px]">
                Workshop praktik AI sekali bayar akses sepuasnya, sesi privat eksekutif{" "}
                <span className="whitespace-nowrap">1-on-1</span>, hingga pelatihan In-House
                Corporate.
              </p>
              <Link href="/ai-academy" prefetch={true} className={`${HOME_TEXT_LINK} mt-3`}>
                Jelajahi AI Academy
                <ArrowRight className={HOME_LINK_ARROW} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-auto">
              <AcademyArt />
            </div>
          </article>
        </div>

        <div className="mt-4 grid gap-4 md:mt-5 md:grid-cols-3 md:gap-5">
          {SMALL_CARDS.map((c) => (
            <article key={c.name} className={`${CARD} p-6 sm:p-8`}>
              <h3 className="font-display text-[19px] font-bold leading-snug text-[#1D1D1F]">{c.name}</h3>
              <p className="mb-4 mt-2.5 text-[15px] leading-relaxed text-[#4B5563] text-pretty">{c.text}</p>
              <Link href="/harga" prefetch={true} aria-label={`Lihat harga ${c.name}`} className={`${HOME_TEXT_LINK} mt-auto self-start`}>
                Lihat harga
                <ArrowRight className={HOME_LINK_ARROW} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
