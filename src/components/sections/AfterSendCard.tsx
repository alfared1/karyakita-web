import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, FileSignature, Landmark } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { OFFICIAL_BANK } from "@/config/official-payment";

const STEPS = [
  {
    icon: Clock,
    title: "Admin membalas via WhatsApp",
    text: "Senin–Sabtu, 09.00–20.00 WIB. Pesan di luar jam ini dibalas di jam kerja berikutnya.",
  },
  {
    icon: FileSignature,
    title: "Kesepakatan tertulis",
    text: "Rincian hasil kerja, jadwal selesai, dan total biaya kami kirim tertulis sebelum proyek dimulai.",
  },
  {
    icon: Landmark,
    title: "DP 50% ke rekening resmi",
    text: "Proyek dimulai setelah uang muka 50% ditransfer dan bukti transfer dikonfirmasi.",
  },
];

/** Kartu "Langkah Setelah Mengirim Pesan" untuk /kontak. */
export function AfterSendCard() {
  return (
    <section aria-labelledby="after-send-title" className="glass-card rounded-[26px] p-5 sm:p-6">
      <h2 id="after-send-title" className="font-display text-base font-bold text-[#1D1D1F]">
        Langkah Setelah Mengirim Pesan
      </h2>

      <ol className="mt-4 space-y-3.5">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="flex items-start gap-3">
              <span className="relative w-8 h-8 rounded-xl bg-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0F4C3A] text-white text-[9px] font-bold tabular-nums flex items-center justify-center">
                  {i + 1}
                </span>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1D1D1F]">{step.title}</p>
                <p className="text-xs text-[#5F6662] leading-relaxed mt-0.5">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 rounded-2xl bg-white/85 border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-[#5F6662]">Rekening resmi {OFFICIAL_BANK.bankName}</p>
          <p className="font-display text-xl font-bold text-[#1D1D1F] tabular-nums tracking-wide mt-0.5">
            {OFFICIAL_BANK.accountNo}
          </p>
          <p className="text-[11px] text-[#5F6662] mt-0.5">a.n. {OFFICIAL_BANK.accountHolder}</p>
        </div>
        <CopyButton
          value={OFFICIAL_BANK.accountNo}
          label="Salin Nomor Rekening"
          successMessage="Nomor rekening berhasil disalin!"
          className="bg-[#0F4C3A]/[0.07] hover:bg-[#0F4C3A]/[0.12] text-[#0F4C3A]"
        />
      </div>

      <Link
        href="/cara-kerja"
        prefetch={true}
        className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-[#0F4C3A] hover:underline"
      >
        Lihat panduan lengkap pemesanan &amp; pembayaran
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </section>
  );
}
