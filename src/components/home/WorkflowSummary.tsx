import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOME_CONTAINER, HOME_HEADING, HOME_LINK_ARROW, HOME_SECTION_Y, HOME_TEXT_LINK } from "@/components/home/homeStyles";

const STEPS: { title: string; text: ReactNode }[] = [
  {
    title: "Konsultasi & Konsep",
    text: "Susun kebutuhan lewat Studio Konsep Web atau diskusi singkat di WhatsApp.",
  },
  {
    title: "Akad & Pembayaran Awal",
    text: "Kesepakatan ruang lingkup transparan dan DP 50% (atau biaya setup sewa).",
  },
  {
    title: "Pengerjaan Bertahap",
    text: (
      <>
        Pantau progres lewat <em>staging preview</em> dengan kuota revisi yang terukur.
      </>
    ),
  },
  {
    title: "Serah Terima & Garansi",
    text: "Pelunasan, penyerahan akses penuh, dan aktivasi Garansi Teknis 1 Tahun.",
  },
];

export function WorkflowSummary() {
  return (
    <section aria-labelledby="home-workflow-title" className={`bg-white ${HOME_SECTION_Y}`}>
      <div className={HOME_CONTAINER}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
          <h2 id="home-workflow-title" className={`${HOME_HEADING} max-w-xl`}>
            Alur kerja yang jelas dari hari pertama.
          </h2>
          <Link href="/cara-kerja" prefetch={true} className={`${HOME_TEXT_LINK} shrink-0 self-start md:self-auto`}>
            Lihat panduan lengkap
            <ArrowRight className={HOME_LINK_ARROW} aria-hidden="true" />
          </Link>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-[#0F4C3A]/15 pt-5">
              <p aria-hidden="true" className="font-display text-[15px] font-bold text-[#B45309] tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-display text-[19px] font-bold leading-snug text-[#0F172A]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#475569] text-pretty">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
