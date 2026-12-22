import type { ReactNode } from "react";

const INK = "#0F4C3A";
const WOOD = "#D9B48A";
const SAGE = "#A9C8BB";

/** Ilustrasi vektor sederhana untuk katalog contoh (viewBox 0 0 120 80). */
const PRODUCTS: { name: string; price: string; art: ReactNode }[] = [
  {
    name: "Meja kerja",
    price: "Rp1,85 Jt",
    art: (
      <>
        <rect x="18" y="32" width="84" height="6" rx="2" fill={WOOD} />
        <path d="M26 38v28M94 38v28" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <rect x="66" y="38" width="28" height="13" fill={SAGE} />
        <path d="M76 44.5h8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "Kursi rapat",
    price: "Rp720 rb",
    art: (
      <>
        <rect x="45" y="14" width="30" height="25" rx="6" fill={INK} />
        <rect x="41" y="43" width="38" height="8" rx="4" fill={SAGE} />
        <path d="M60 51v11M46 67l14-6 14 6" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  {
    name: "Rak arsip",
    price: "Rp1,24 Jt",
    art: (
      <>
        <rect x="36" y="12" width="48" height="56" rx="2" fill="none" stroke={WOOD} strokeWidth="4" />
        <path d="M38 31h44M38 49h44" stroke={WOOD} strokeWidth="3" />
        <path d="M44 18v11M50 18v11M56 20v9M62 36v11M68 36v11M46 54v11M52 56v9" stroke={INK} strokeWidth="4" />
        <path d="M74 38v9M74 18v11" stroke={SAGE} strokeWidth="4" />
      </>
    ),
  },
  {
    name: "Lampu meja",
    price: "Rp385 rb",
    art: (
      <>
        <path d="M48 66h26" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M61 65L50 42l19-17" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M64 17l18 16-15 5-9-9z" fill={WOOD} />
      </>
    ),
  },
];

export function CorporatePanel() {
  return (
    <div className="flex flex-1 flex-col text-left">
      <div className="flex items-center justify-between border-b border-[#0F4C3A]/[0.08] px-4 py-3.5 sm:px-8">
        <p className="font-display text-[15px] font-bold text-[#0F4C3A]">Perusahaan Anda</p>
        <p aria-hidden="true" className="hidden gap-6 text-[13px] font-medium text-[#5F6662] sm:flex">
          <span className="text-[#1D1D1F]">Beranda</span>
          <span>Profil</span>
          <span>Katalog</span>
          <span>Proyek</span>
        </p>
        <span className="rounded-full bg-[#0F4C3A] px-3.5 py-1.5 text-[12px] font-semibold text-white">Minta penawaran</span>
      </div>

      <div className="grid items-stretch sm:grid-cols-2">
        <div className="flex flex-col justify-center px-4 py-6 sm:px-8 sm:py-8">
          <p className="font-display text-[22px] font-bold leading-tight text-[#1D1D1F] text-balance sm:text-[28px]">
            Furnitur kantor yang siap pakai sejak hari pertama.
          </p>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[#5F6662] sm:text-[14px]">
            Produksi sendiri, bisa ukuran khusus, dan dipasang oleh tim kami.
          </p>
          <p aria-hidden="true" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] font-semibold text-[#0F4C3A]">
            <span className="underline underline-offset-4">Lihat katalog</span>
            <span className="text-[#5F6662]">Profil perusahaan</span>
          </p>
        </div>
        <svg
          viewBox="0 0 480 240"
          preserveAspectRatio="xMidYMax slice"
          role="img"
          aria-label="Ilustrasi ruang kerja dengan meja, kursi, dan jendela"
          className="h-36 w-full bg-[#EEF5F2] sm:h-full sm:min-h-[210px]"
        >
          <rect y="204" width="480" height="36" fill="#DCE9E3" />
          <rect x="60" y="34" width="124" height="104" rx="4" fill="#FFFFFF" />
          <path d="M122 34v104M60 86h124" stroke="#CFE0D8" strokeWidth="4" />
          <rect x="222" y="126" width="196" height="10" rx="3" fill={WOOD} />
          <path d="M238 136v68M402 136v68" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <rect x="340" y="136" width="62" height="30" fill={SAGE} />
          <rect x="262" y="74" width="74" height="44" rx="4" fill={INK} />
          <path d="M299 118v8" stroke={INK} strokeWidth="6" />
          <path d="M376 126V94" stroke={INK} strokeWidth="3" />
          <path d="M376 104c-14-2-20-12-19-24 12 1 19 10 19 24zM376 98c1-14 9-22 20-23 1 13-7 22-20 23z" fill="#5E9480" />
          <rect x="112" y="128" width="50" height="46" rx="10" fill={INK} />
          <rect x="106" y="176" width="66" height="11" rx="5" fill={SAGE} />
          <path d="M139 187v14M116 208l23-8 23 8" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>

      <div className="flex-1 border-t border-[#0F4C3A]/[0.08] px-4 py-5 sm:px-8 sm:py-6">
        <p className="text-[13px] font-semibold text-[#1D1D1F]">Katalog produk</p>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {PRODUCTS.map((p) => (
            <li key={p.name}>
              <div className="rounded-xl bg-[#F8FAF9]">
                <svg viewBox="0 0 120 80" aria-hidden="true" className="mx-auto h-20 w-full sm:h-24">
                  {p.art}
                </svg>
              </div>
              <p className="mt-2 text-[13px] font-medium text-[#1D1D1F]">{p.name}</p>
              <p className="text-[12px] text-[#5F6662] tabular-nums">{p.price}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
