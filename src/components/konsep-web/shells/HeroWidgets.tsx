"use client";

// Kartu interaktif di hero, satu jenis per bidang usaha. Semua hasilnya simulasi pratinjau.

import React, { useState } from "react";
import { ArrowRight, MessageCircle, Search } from "lucide-react";
import type { HeroWidgetId } from "@/data/webConceptPresets";
import { dm } from "../shared";
import type { ShellBase } from "./previewKit";
import { Photo } from "./previewScenes";

/** `target`: seksi tujuan; tanpa target berarti membuka WhatsApp. */
export type HeroAction = (target?: "catalog" | "form") => void;

interface WidgetProps {
  base: ShellBase;
  d: boolean;
  /** Ruang penuh selebar hero (tata letak tengah / foto). */
  wide: boolean;
  /** Kelas permukaan kartu: padat di atas foto, mengikuti gaya di tempat lain. */
  surface: string;
  onAction: HeroAction;
}

export const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

const juta = (n: number) =>
  n >= 1000 ? `Rp${(n / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M` : `Rp${n.toLocaleString("id-ID")} Jt`;

export function HeroWidget({
  id,
  overPhoto,
  ...rest
}: Omit<WidgetProps, "surface"> & { id: HeroWidgetId; overPhoto: boolean }) {
  const props: WidgetProps = { ...rest, surface: overPhoto ? "kw-solid" : "kw-surface" };
  switch (id) {
    case "app":
      return <AppPreview {...props} />;
    case "statistik":
      return <StatsBox {...props} />;
    case "janji":
      return <Booking {...props} />;
    case "cari":
      return <PropertySearch {...props} />;
    case "simulasi":
      return <TargetSimulator {...props} />;
    case "batch":
      return <BatchSchedule {...props} />;
    case "servis":
      return <ServiceTabs {...props} />;
    case "kampanye":
      return <Campaign {...props} />;
  }
}

function Card({ surface, className = "", children }: { surface: string; className?: string; children: React.ReactNode }) {
  return <div className={`${surface} kw-text kw-card border kw-border text-left ${className}`}>{children}</div>;
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`kw-btn border px-3 h-9 text-xs font-semibold tabular-nums cursor-pointer ${on ? "kw-primary border-transparent" : "kw-border"}`}
    >
      {children}
    </button>
  );
}

function Select({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className="block text-xs font-semibold mb-1">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="kw-input kw-btn w-full h-10 px-3 text-[13px] outline-none cursor-pointer"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function RangeField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3 text-xs font-semibold">
        {label} <span className="tabular-nums text-sm">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1.5 cursor-pointer"
      />
    </label>
  );
}

function SubmitButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="kw-primary kw-btn w-full h-11 px-4 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
    >
      {children}
    </button>
  );
}

const QUESTIONS: { q: string; value: string; note: string; bars: number[] }[] = [
  { q: "Penjualan minggu ini?", value: "Rp48,2 Jt", note: "Naik 12% dari minggu lalu", bars: [42, 55, 48, 70, 64, 92, 80] },
  { q: "Produk paling laku?", value: "Kopi Susu 1 L", note: "214 botol terjual, stok sisa 38", bars: [80, 62, 58, 44, 36, 30, 22] },
  { q: "Tugas yang terlambat?", value: "3 tugas", note: "Dua di gudang, satu di keuangan", bars: [12, 18, 10, 24, 30, 22, 16] },
];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function AppPreview({ d, surface, wide }: WidgetProps) {
  const [active, setActive] = useState(0);
  const { value, note, bars } = QUESTIONS[active];
  return (
    <div className="kw-glow relative">
      <Card surface={surface} className={dm(d, wide ? "relative p-6 grid grid-cols-[230px_1fr] gap-7" : "relative p-5 space-y-5", "relative p-4 space-y-4")}>
        <div>
          <p className="text-xs font-semibold">Tanya data usaha</p>
          <div className="mt-3 space-y-1.5">
            {QUESTIONS.map(({ q }, i) => (
              <button
                key={q}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`w-full kw-btn text-left px-3 h-10 text-[13px] font-medium cursor-pointer ${i === active ? "kw-primary" : "kw-bg"}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <p className={`kw-head font-bold tabular-nums ${dm(d, "text-3xl", "text-2xl")}`}>{value}</p>
          <p className="kw-muted text-[13px] mt-1">{note}</p>
          <div className={`flex items-end gap-2 mt-5 ${dm(d, "h-32", "h-24")}`} aria-hidden="true">
            {bars.map((h, i) => (
              <span
                key={DAYS[i]}
                className={`flex-1 rounded-t-[4px] transition-[height] duration-300 ${h === Math.max(...bars) ? "kw-fill" : "kw-bar"}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex gap-2 mt-2 kw-muted text-[11px] text-center">
            {DAYS.map((day) => (
              <span key={day} className="flex-1">
                {day}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

function StatsBox({ base, d, surface }: WidgetProps) {
  return (
    <Card surface={surface} className="overflow-hidden">
      <Photo scene={base.preset.heroScene} label={`Ilustrasi ${base.preset.short}`} className={dm(d, "h-60", "h-40")} />
      <dl className="grid grid-cols-3 divide-x kw-border border-t">
        {base.preset.stats.map(([value, label]) => (
          <div key={label} className={`flex flex-col-reverse justify-end kw-border ${dm(d, "p-5", "p-3")}`}>
            <dt className="kw-muted text-xs mt-1">{label}</dt>
            <dd className={`kw-head kw-primary-text font-bold tabular-nums ${dm(d, "text-2xl", "text-base")}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

const VISIT_DAYS = ["Sen 28", "Sel 29", "Rab 30", "Kam 31"];
const VISIT_HOURS = ["08.30", "10.00", "13.30", "16.00"];

function Booking({ base, surface, onAction }: WidgetProps) {
  const options = base.preset.items.map((i) => i.name);
  const [poli, setPoli] = useState(options[0]);
  const [day, setDay] = useState(VISIT_DAYS[1]);
  const [hour, setHour] = useState(VISIT_HOURS[1]);
  return (
    <Card surface={surface} className="p-5 space-y-4">
      <p className="kw-head font-bold text-lg">Buat janji periksa</p>
      <Select label="Layanan" options={options} value={poli} onChange={setPoli} />
      <div>
        <p className="text-xs font-semibold mb-1.5">Hari</p>
        <div className="grid grid-cols-4 gap-1.5">
          {VISIT_DAYS.map((v) => (
            <Chip key={v} on={v === day} onClick={() => setDay(v)}>
              {v}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold mb-1.5">Jam</p>
        <div className="grid grid-cols-4 gap-1.5">
          {VISIT_HOURS.map((v) => (
            <Chip key={v} on={v === hour} onClick={() => setHour(v)}>
              {v}
            </Chip>
          ))}
        </div>
      </div>
      <SubmitButton onClick={() => onAction()}>
        <MessageCircle className="w-4 h-4" /> Pesan {day}, {hour}
      </SubmitButton>
    </Card>
  );
}

function PropertySearch({ base, d, wide, surface, onAction }: WidgetProps) {
  const [type, setType] = useState("Semua tipe");
  const [price, setPrice] = useState("Semua harga");
  const [rooms, setRooms] = useState("Bebas");
  return (
    <Card surface={surface} className={`p-4 ${dm(d, wide ? "grid grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end" : "space-y-3", "space-y-3")}`}>
      <Select label="Tipe" options={["Semua tipe", ...Array.from(new Set(base.preset.items.map((i) => i.category)))]} value={type} onChange={setType} />
      <Select label="Kisaran harga" options={["Semua harga", "Di bawah Rp700 Jt", "Rp700 Jt – Rp1 M", "Di atas Rp1 M"]} value={price} onChange={setPrice} />
      <Select label="Kamar tidur" options={["Bebas", "2 kamar", "3 kamar", "4 kamar"]} value={rooms} onChange={setRooms} />
      <button
        type="button"
        onClick={() => onAction("catalog")}
        className={`kw-primary kw-btn h-10 px-5 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${dm(d, wide ? "" : "w-full", "w-full")}`}
      >
        <Search className="w-4 h-4" /> Cari Unit
      </button>
    </Card>
  );
}

/** Pembagian sederhana target ÷ bulan; tanpa janji bunga atau imbal hasil. */
function TargetSimulator({ surface, onAction }: WidgetProps) {
  const [target, setTarget] = useState(60);
  const [months, setMonths] = useState(12);
  return (
    <Card surface={surface} className="p-6 space-y-5">
      <p className="kw-head font-bold text-lg">Simulasi dana cadangan usaha</p>
      <RangeField label="Target dana" value={target} display={juta(target)} min={10} max={300} step={10} onChange={setTarget} />
      <RangeField label="Jangka waktu" value={months} display={`${months} bulan`} min={3} max={36} step={3} onChange={setMonths} />
      <div className="kw-soft kw-card p-4">
        <p className="kw-muted text-xs">Sisihkan setiap bulan</p>
        <p className="kw-head kw-primary-text font-extrabold text-3xl tabular-nums mt-1">{rupiah((target * 1_000_000) / months)}</p>
        <p className="kw-muted text-xs mt-1.5">Perhitungan sederhana tanpa bunga atau imbal hasil.</p>
      </div>
      <SubmitButton onClick={() => onAction()}>Bahas dengan Akuntan</SubmitButton>
    </Card>
  );
}

function BatchSchedule({ base, surface, onAction }: WidgetProps) {
  const [active, setActive] = useState(0);
  return (
    <Card surface={surface} className="p-5">
      <p className="kw-head font-bold text-lg">Jadwal batch terdekat</p>
      <div className="mt-3 space-y-2">
        {(base.preset.schedule ?? []).map(([date, name], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`w-full kw-btn border flex items-center gap-4 px-4 py-3 text-left cursor-pointer ${i === active ? "kw-primary border-transparent" : "kw-border"}`}
          >
            <span className="text-xs font-semibold tabular-nums w-[84px] shrink-0">{date}</span>
            <span className="text-[13px] font-semibold leading-snug">{name}</span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <SubmitButton onClick={() => onAction("form")}>
          Daftar batch ini <ArrowRight className="w-4 h-4" />
        </SubmitButton>
      </div>
    </Card>
  );
}

const RATE_PER_KG = 4500;

function ServiceTabs({ base, surface, onAction }: WidgetProps) {
  const [tab, setTab] = useState<"servis" | "ongkir">("servis");
  const services = base.preset.items.map((i) => i.name);
  const [service, setService] = useState(services[0]);
  const [hour, setHour] = useState(VISIT_HOURS[0]);
  const [city, setCity] = useState("Bandung");
  const [weight, setWeight] = useState(25);
  return (
    <Card surface={surface} className="p-5">
      <div className="grid grid-cols-2 gap-1.5">
        <Chip on={tab === "servis"} onClick={() => setTab("servis")}>
          Booking Servis
        </Chip>
        <Chip on={tab === "ongkir"} onClick={() => setTab("ongkir")}>
          Cek Ongkir
        </Chip>
      </div>
      <div className="mt-4 space-y-4">
        {tab === "servis" ? (
          <>
            <Select label="Layanan" options={services} value={service} onChange={setService} />
            <div>
              <p className="text-xs font-semibold mb-1.5">Jam datang besok</p>
              <div className="grid grid-cols-4 gap-1.5">
                {VISIT_HOURS.map((v) => (
                  <Chip key={v} on={v === hour} onClick={() => setHour(v)}>
                    {v}
                  </Chip>
                ))}
              </div>
            </div>
            <SubmitButton onClick={() => onAction()}>Pesan jam {hour}</SubmitButton>
          </>
        ) : (
          <>
            <Select label="Kota tujuan" options={["Bandung", "Semarang", "Yogyakarta", "Surabaya"]} value={city} onChange={setCity} />
            <RangeField label="Berat barang" value={weight} display={`${weight} kg`} min={5} max={200} step={5} onChange={setWeight} />
            <div className="flex items-baseline justify-between gap-3 border-t kw-border pt-3">
              <span className="kw-muted text-xs">Perkiraan ke {city}</span>
              <span className="kw-head kw-primary-text font-bold text-xl tabular-nums">{rupiah(weight * RATE_PER_KG)}</span>
            </div>
            <SubmitButton onClick={() => onAction()}>Kirim barang</SubmitButton>
          </>
        )}
      </div>
    </Card>
  );
}

const DONATION = ["Rp50.000", "Rp100.000", "Rp250.000"];

function Campaign({ base, d, surface, onAction }: WidgetProps) {
  const campaign = base.preset.items[0];
  const pct = campaign.pct ?? 60;
  const [amount, setAmount] = useState(DONATION[1]);
  return (
    <Card surface={surface} className="overflow-hidden">
      <Photo scene={campaign.scene ?? base.preset.heroScene} label={campaign.name} className={dm(d, "h-44", "h-36")} />
      <div className="p-5">
        <p className="kw-head font-bold text-lg leading-snug">{campaign.name}</p>
        <div className="h-2.5 rounded-full mt-4 overflow-hidden kw-bar" role="img" aria-label={`Tersalurkan ${pct} persen`}>
          <div className="h-full rounded-full kw-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="flex justify-between gap-3 text-xs mt-2 tabular-nums">
          <span className="font-semibold">Terkumpul {pct}%</span>
          <span className="kw-muted">{campaign.price}</span>
        </p>
        <div className="grid grid-cols-3 gap-1.5 mt-4 mb-3">
          {DONATION.map((v) => (
            <Chip key={v} on={v === amount} onClick={() => setAmount(v)}>
              {v}
            </Chip>
          ))}
        </div>
        <SubmitButton onClick={() => onAction("form")}>Donasi {amount}</SubmitButton>
      </div>
    </Card>
  );
}
