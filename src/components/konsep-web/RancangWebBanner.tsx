import React from "react";
import Link from "next/link";
import { ArrowRight, LayoutTemplate } from "lucide-react";

/** Tautan halus ke /konsep-web untuk /harga (WebTech) dan /layanan. */
export function RancangWebBanner({ title, description }: { title: string; description: string }) {
  return (
    <Link
      href="/konsep-web"
      prefetch={true}
      className="group flex items-center gap-3 sm:gap-4 rounded-2xl bg-white/85 hover:bg-white border border-[#0F4C3A]/15 px-4 py-3.5 shadow-sm transition apple-press"
    >
      <span className="w-10 h-10 rounded-xl bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
        <LayoutTemplate className="w-5 h-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#1D1D1F]">{title}</span>
        <span className="block text-xs text-[#5F6662] leading-relaxed">{description}</span>
      </span>
      <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0 min-h-[38px] px-4 rounded-full btn-emerald-grad text-white text-xs font-semibold">
        Rancang Web
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
      <ArrowRight className="sm:hidden w-4 h-4 text-[#0F4C3A] shrink-0" />
    </Link>
  );
}
