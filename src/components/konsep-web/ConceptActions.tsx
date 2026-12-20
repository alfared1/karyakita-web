"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Copy, MessageCircle } from "lucide-react";
import { contacts } from "@/config/contacts";
import { useToast } from "@/components/ui/ToastProvider";
import {
  buildConceptBrief,
  conceptKontakHref,
  conceptWhatsappText,
  type WebConceptState,
  type WebRecommendation,
} from "@/lib/web-concept/recommendation";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      // Beberapa browser menahan janji clipboard tanpa batas; beri tenggat lalu pakai cara lama.
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 1500)),
      ]);
      return true;
    }
  } catch {
    // jatuh ke cara lama di bawah
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function ConceptActions({
  state,
  rec,
  layout = "stack",
}: {
  state: WebConceptState;
  rec: WebRecommendation;
  /** stack: tombol penuh bertumpuk (langkah 4); row: satu baris ringkas (bawah pratinjau). */
  layout?: "stack" | "row";
}) {
  const { showToast } = useToast();
  const waHref = `https://wa.me/${contacts.whatsappB2BNumber}?text=${encodeURIComponent(
    conceptWhatsappText(state, rec)
  )}`;

  const handleCopy = async () => {
    const ok = await copyText(buildConceptBrief(state, rec));
    showToast(ok ? "Konsep berhasil disalin!" : "Gagal menyalin. Coba lagi.", ok ? "success" : "error");
  };

  const row = layout === "row";
  const base = `min-h-[44px] rounded-full px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 apple-press cursor-pointer ${
    row ? "" : "w-full"
  }`;

  return (
    <div className={row ? "flex flex-wrap gap-2" : "grid gap-2"}>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} btn-emerald-grad text-white ${row ? "flex-1 min-w-[180px]" : ""}`}
      >
        <MessageCircle className="w-4 h-4" />
        Kirim Konsep ke WhatsApp
      </a>
      <Link
        href={conceptKontakHref(state, rec)}
        prefetch={false}
        className={`${base} bg-white hover:bg-white/90 border border-[#0F4C3A]/20 text-[#0F4C3A] ${row ? "flex-1 min-w-[160px]" : ""}`}
      >
        Lanjut ke Form Konsultasi
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
      <button
        type="button"
        onClick={handleCopy}
        className={`${base} bg-[#0F4C3A]/[0.06] hover:bg-[#0F4C3A]/10 text-[#0F4C3A] ${row ? "" : ""}`}
      >
        <Copy className="w-3.5 h-3.5" />
        Salin Ringkasan Konsep
      </button>
    </div>
  );
}
