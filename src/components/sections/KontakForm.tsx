"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, MessageCircle, Send } from "lucide-react";
import { contacts } from "@/config/contacts";
import { servicesCatalog } from "@/data/services";
import { useToast } from "@/components/ui/ToastProvider";

const SERVICE_OPTIONS = [
  ...servicesCatalog.map((s) => ({ value: s.id, label: s.name })),
  { value: "bundle", label: "Ecosystem Bundling" },
];

export function KontakForm() {
  const searchParams = useSearchParams();
  const rawService = (searchParams.get("service") ?? "").toLowerCase();
  // Alias dari tombol /harga: "Bundling" → bundle, "Enterprise" → Penawaran Kustom (B2B & Institusi).
  const SERVICE_ALIASES: Record<string, string> = { bundling: "bundle", enterprise: "kustom" };
  const serviceParam = SERVICE_ALIASES[rawService] ?? rawService;
  const packageParam = searchParams.get("package") ?? "";
  const notesParam = (searchParams.get("notes") ?? "").slice(0, 2000);
  const { showToast } = useToast();

  const initialService = SERVICE_OPTIONS.some((o) => o.value === serviceParam)
    ? serviceParam
    : "webtech";

  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [service, setService] = useState(initialService);
  const [notes, setNotes] = useState(() =>
    notesParam
      ? notesParam
      : packageParam
      ? `Halo Tim KaryaKita, saya tertarik memesan paket "${packageParam}". Mohon informasi alur diskusi dan jadwal terdekat.`
      : ""
  );
  const [shakeField, setShakeField] = useState<string | null>(null);

  const triggerShake = (field: string, message: string) => {
    setShakeField(field);
    showToast(message, "error");
    setTimeout(() => setShakeField(null), 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanWa = whatsapp.trim();
    const cleanNotes = notes.trim();

    if (cleanName.length < 2) {
      triggerShake("name", "Mohon isi nama lengkap atau nama usaha Anda.");
      return;
    }

    if (cleanWa.length < 9) {
      triggerShake("whatsapp", "Mohon masukkan nomor WhatsApp aktif Anda.");
      return;
    }

    if (cleanNotes.length < 5) {
      triggerShake(
        "notes",
        "Mohon tuliskan singkat kebutuhan atau tujuan proyek Anda."
      );
      return;
    }

    const selectedLabel =
      SERVICE_OPTIONS.find((opt) => opt.value === service)?.label ?? service;

    const lines = [
      "Assalamu'alaikum Tim KaryaKita AI & Venture Studio,",
      "",
      `Nama / Usaha: ${cleanName}`,
      `Nomor WA: ${cleanWa}`,
      `Layanan Diminati: ${selectedLabel}`,
      packageParam ? `Paket Pilihan: ${packageParam}` : null,
      `Catatan Kebutuhan: ${cleanNotes}`,
      "",
      "Mohon jadwalkan diskusi awal gratis. Terima kasih.",
    ].filter((line): line is string => line !== null);

    const waUrl = `https://wa.me/${
      contacts.whatsappB2BNumber
    }?text=${encodeURIComponent(lines.join("\n"))}`;

    showToast("Membuka WhatsApp resmi KaryaKita...", "success");
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="glass-card rounded-[28px] p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1D1D1F]">
            Formulir Konsultasi Cepat
          </h2>
          <p className="text-xs text-[#5F6662] mt-0.5">
            Pesan otomatis terformat rapi dan langsung terhubung ke WhatsApp tim
            KaryaKita.
          </p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full bg-[#0F4C3A]/10 text-[#0F4C3A] text-[11px] font-semibold">
          Respon Cepat
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="kontak-name"
              className="block text-xs font-semibold text-[#1D1D1F] mb-1.5"
            >
              Nama Lengkap / Usaha
            </label>
            <input
              id="kontak-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ahmad / Kopi Bogor"
              className={`w-full min-h-[44px] px-3.5 rounded-2xl bg-white/85 border text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                shakeField === "name"
                  ? "border-red-500 animate-shake"
                  : "border-[#0F4C3A]/15"
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="kontak-wa"
              className="block text-xs font-semibold text-[#1D1D1F] mb-1.5"
            >
              Nomor WhatsApp Aktif
            </label>
            <input
              id="kontak-wa"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="08xx-xxxx-xxxx"
              className={`w-full min-h-[44px] px-3.5 rounded-2xl bg-white/85 border text-sm text-[#1D1D1F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                shakeField === "whatsapp"
                  ? "border-red-500 animate-shake"
                  : "border-[#0F4C3A]/15"
              }`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="kontak-service"
            className="block text-xs font-semibold text-[#1D1D1F] mb-1.5"
          >
            Layanan yang Diminati
          </label>
          <select
            id="kontak-service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white/85 border border-[#0F4C3A]/15 text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30"
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="kontak-notes"
            className="block text-xs font-semibold text-[#1D1D1F] mb-1.5"
          >
            Catatan / Kebutuhan Singkat
          </label>
          <textarea
            id="kontak-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ceritakan target peluncuran, fitur utama, atau referensi yang diinginkan..."
            className={`w-full p-3.5 rounded-2xl bg-white/85 border text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
              shakeField === "notes"
                ? "border-red-500 animate-shake"
                : "border-[#0F4C3A]/15"
            }`}
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-full btn-emerald-grad text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 apple-press cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          Kirim via WhatsApp Sekarang
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Shortcut ke Jalur Order & Academy */}
      <div className="mt-5 pt-4 border-t border-[#0F4C3A]/10 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <span className="text-[#5F6662]">Ingin jalur cepat lainnya?</span>
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/daftar/ai-academy"
            prefetch={true}
            className="font-semibold text-[#0F4C3A] hover:underline inline-flex items-center gap-1"
          >
            Daftar AI Academy Batch 1
            <ArrowRight className="w-3 h-3" />
          </Link>
          <Link
            href="/order"
            prefetch={true}
            className="font-semibold text-[#0F4C3A] hover:underline inline-flex items-center gap-1"
          >
            Buat Order B2B
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
