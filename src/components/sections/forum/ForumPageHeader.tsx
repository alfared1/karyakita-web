import React from "react";
import { MessageSquareText } from "lucide-react";

/** Kepala halaman /forum (dipakai halaman & loading.tsx agar tidak bergeser). */
export function ForumPageHeader() {
  return (
    <header className="max-w-2xl space-y-2.5">
      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
        <MessageSquareText className="w-3.5 h-3.5" />
        Forum Diskusi &amp; Konsultasi Publik
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
        Ruang Tanya Jawab KaryaKita
      </h1>
      <p className="text-sm text-[#5F6662] leading-relaxed">
        Ajukan pertanyaan teknis, minta estimasi sistem, atau pelajari diskusi bisnis lain yang telah dijawab
        langsung oleh tim KaryaKita.
      </p>
    </header>
  );
}
