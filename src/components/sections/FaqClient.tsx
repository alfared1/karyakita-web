"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  MessageSquareText,
  Search,
} from "lucide-react";
import { faqCategories, faqData, type FaqCategory } from "@/data/faq";

export function FaqClient() {
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | FaqCategory
  >("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(faqData[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqData.filter((item) => {
      const matchCat =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Category Pills + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 soft-scroll">
          {faqCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 min-h-[40px] px-4 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${
                  active
                    ? "btn-emerald-grad text-white"
                    : "bg-white/75 hover:bg-white text-[#1D1D1F] border border-[#0F4C3A]/15"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#5F6662] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pertanyaan..."
            aria-label="Cari pertanyaan FAQ"
            className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-white/80 border border-[#0F4C3A]/15 text-xs text-[#1D1D1F] placeholder:text-[#5F6662] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30"
          />
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="glass-card rounded-[24px] p-8 text-center">
            <p className="text-sm font-semibold text-[#1D1D1F]">
              Tidak ditemukan pertanyaan yang cocok.
            </p>
            <p className="text-xs text-[#5F6662] mt-1">
              Coba kata kunci lain atau tanyakan langsung melalui Forum Diskusi /
              WhatsApp tim kami.
            </p>
          </div>
        ) : (
          filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="glass-card rounded-[22px] overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/40 transition"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#0F4C3A]">
                      {item.category}
                    </span>
                    <h2 className="font-display text-sm sm:text-base font-semibold text-[#1D1D1F] mt-0.5">
                      {item.question}
                    </h2>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? "rotate-180 bg-[#0F4C3A] text-white"
                        : "bg-[#0F4C3A]/8 text-[#0F4C3A]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#5F6662] leading-relaxed border-t border-[#0F4C3A]/8">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer CTA */}
      <div className="glass-card rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display text-sm font-bold text-[#1D1D1F]">
            Masih ada pertanyaan spesifik mengenai proyek Anda?
          </p>
          <p className="text-xs text-[#5F6662] mt-0.5">
            Tanyakan di forum diskusi komunitas atau jadwalkan konsultasi gratis
            15 menit bersama tim kami.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/forum"
            prefetch={true}
            className="min-h-[42px] px-4 rounded-full bg-white hover:bg-[#0F4C3A]/5 border border-[#0F4C3A]/20 text-[#0F4C3A] text-xs font-semibold flex items-center gap-1.5 transition apple-press"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            Buka Forum
          </Link>
          <Link
            href="/kontak"
            prefetch={true}
            className="min-h-[42px] px-5 rounded-full btn-emerald-grad text-white text-xs font-semibold flex items-center gap-1.5 apple-press"
          >
            Hubungi Kami
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
