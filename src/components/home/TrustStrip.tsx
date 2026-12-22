import { HOME_CONTAINER } from "@/components/home/homeStyles";

const PILLARS = [
  { title: "Garansi Teknis 1 Tahun", text: "Khusus layanan WebTech serta Assist & Data" },
  { title: "5 Layanan Terintegrasi", text: "Design, WebTech, Data, Media, dan AI Academy" },
  { title: "Kepemilikan Penuh & Sewa Terkelola", text: "Fleksibel mengikuti skala dan ritme usaha" },
  { title: "Transparan & Berbasis Akad Syariah", text: "DP 50% · Hak milik aset jelas sejak awal" },
];

export function TrustStrip() {
  return (
    <section aria-label="Jaminan KaryaKita" className="border-y border-black/5 bg-white py-12 md:py-16">
      <ul className={`${HOME_CONTAINER} grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-10`}>
        {PILLARS.map((p) => (
          <li key={p.title}>
            <h2 className="font-display text-[15px] font-bold leading-snug text-[#0F4C3A] text-balance sm:text-[17px]">{p.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#4B5563] text-balance sm:text-[14px]">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
