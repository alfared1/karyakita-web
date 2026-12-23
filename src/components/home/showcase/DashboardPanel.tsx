import { Boxes, LayoutGrid, ReceiptText, UsersRound, Wallet } from "lucide-react";

const MENU = [
  { label: "Ringkasan", icon: LayoutGrid, active: true },
  { label: "Pesanan", icon: ReceiptText },
  { label: "Stok", icon: Boxes },
  { label: "Pelanggan", icon: UsersRound },
  { label: "Keuangan", icon: Wallet },
];

const ORDERS = [
  { name: "Katering rapat, 40 porsi", total: "Rp1,4 Jt", status: "Diproses", tone: "bg-[#B45309]/10 text-[#92400E]" },
  { name: "Seragam kerja, 25 pcs", total: "Rp3,2 Jt", status: "Dikirim", tone: "bg-[#EEF5F2] text-[#0F4C3A]" },
  { name: "Paket hampers, 12 box", total: "Rp1,8 Jt", status: "Selesai", tone: "bg-[#0F4C3A] text-white" },
];

/** Omzet harian contoh (juta rupiah) selama sebulan. */
const TREND = [2.9, 3.5, 3.8, 3.6, 4.1, 4.8, 5.0, 4.8, 5.2, 5.9, 6.1, 6.6];
const W = 600;
const H = 160;
const MAX = 7;

const POINTS = TREND.map((v, i) => [
  Math.round((i / (TREND.length - 1)) * W),
  Math.round(H - (v / MAX) * H),
]);
/** Kurva Catmull-Rom: melewati setiap titik data tanpa gelombang tambahan. */
const LINE = POINTS.slice(1).reduce((d, [x, y], i) => {
  const [x1, y1] = POINTS[i];
  const [x0, y0] = POINTS[i - 1] ?? POINTS[i];
  const [x3, y3] = POINTS[i + 2] ?? [x, y];
  const c = [x1 + (x - x0) / 6, y1 + (y - y0) / 6, x - (x3 - x1) / 6, y - (y3 - y1) / 6].map(Math.round);
  return `${d} C${c[0]},${c[1]} ${c[2]},${c[3]} ${x},${y}`;
}, `M${POINTS[0].join(",")}`);

const CARD = "rounded-2xl border border-[#0F4C3A]/[0.09] bg-white p-3.5 sm:p-5";

export function DashboardPanel() {
  return (
    <div className="flex flex-1 text-left">
      <aside aria-hidden="true" className="hidden w-48 shrink-0 border-r border-[#0F4C3A]/[0.08] p-4 md:block">
        <p className="px-3 pb-4 pt-1 font-display text-[15px] font-bold text-[#0F172A]">Usaha Anda</p>
        <ul className="space-y-1">
          {MENU.map(({ label, icon: Icon, active }) => (
            <li
              key={label}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] ${
                active ? "bg-[#EEF5F2] font-semibold text-[#0F4C3A]" : "font-medium text-[#475569]"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.8} />
              {label}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-3 bg-[#F8FAF9] p-3 sm:gap-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className={CARD}>
            <p className="text-[12px] font-medium text-[#475569] sm:text-[13px]">Omzet Bulan Ini</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <p className="font-display text-[21px] font-bold text-[#0F172A] tabular-nums sm:text-[30px]">Rp148,5 Jt</p>
              <p className="text-[12px] font-semibold text-[#0F4C3A] tabular-nums sm:text-[13px]">+18,4%</p>
            </div>
          </div>
          <div className={CARD}>
            <p className="text-[12px] font-medium text-[#475569] sm:text-[13px]">Pesanan Aktif</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <p className="font-display text-[21px] font-bold text-[#0F172A] tabular-nums sm:text-[30px]">24</p>
              <p className="text-[12px] text-[#475569] sm:text-[13px]">6 perlu dikirim</p>
            </div>
          </div>
        </div>

        <div className="grid flex-1 gap-3 sm:gap-4 lg:grid-cols-5">
          <div className={`${CARD} flex flex-col lg:col-span-3`}>
            <p className="text-[13px] font-semibold text-[#0F172A]">Tren omzet</p>
            <div className="relative mt-4 min-h-[120px] flex-1 sm:min-h-[180px]">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                role="img"
                aria-label="Grafik contoh: omzet naik bertahap sepanjang bulan"
                className="absolute inset-0 h-full w-full overflow-visible"
              >
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="#0F4C3A" strokeOpacity="0.08" vectorEffect="non-scaling-stroke" />
                ))}
                <path d={`${LINE} L${W},${H} L0,${H} Z`} fill="#0F4C3A" fillOpacity="0.07" />
                <path d={LINE} fill="none" stroke="#0F4C3A" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <span
                aria-hidden="true"
                className="absolute right-0 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-white bg-[#0F4C3A]"
                style={{ top: `${(POINTS[POINTS.length - 1][1] / H) * 100}%` }}
              />
            </div>
            <div aria-hidden="true" className="mt-2.5 flex justify-between text-[11px] text-[#475569]">
              <span>Minggu 1</span>
              <span>Minggu 2</span>
              <span>Minggu 3</span>
              <span>Minggu 4</span>
            </div>
          </div>

          <div className={`${CARD} lg:col-span-2`}>
            <p className="text-[13px] font-semibold text-[#0F172A]">Pesanan terbaru</p>
            <ul className="mt-1.5 divide-y divide-[#0F4C3A]/[0.08]">
              {ORDERS.map((o) => (
                <li key={o.name} className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium leading-snug text-[#0F172A]">{o.name}</p>
                    <p className="mt-0.5 text-[12px] text-[#475569] tabular-nums">{o.total}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${o.tone}`}>{o.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
