"use client";

import React, { useState } from "react";
import { Copy, Lock, Unlock, Gift } from "lucide-react";
import { copyText } from "@/components/academy/AcademyModal";
import { useToast } from "@/components/ui/ToastProvider";
import type { MaterialsState } from "@/components/academy/academyTypes";
import {
  FREE_PROMPTS,
  LOCKED_PROMPTS,
  PROMPT_CATEGORIES,
  type AcademyPromptMeta,
  type PromptCategoryId,
} from "@/data/academy";

const CATEGORY_LABEL = Object.fromEntries(PROMPT_CATEGORIES.map((c) => [c.id, c.label])) as Record<string, string>;

/** Baris samaran untuk pratinjau buram — bukan isi prompt asli. */
const BLUR_LINES = ["w-11/12", "w-9/12", "w-10/12", "w-7/12", "w-11/12", "w-8/12"];

function CopyButton({ text }: { text: string }) {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(text);
        showToast(ok ? "Prompt berhasil disalin!" : "Gagal menyalin prompt. Coba salin manual.", ok ? "success" : "error");
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C3A] px-4 h-9 text-[13px] font-semibold text-white hover:bg-[#0B3D2E] apple-press"
    >
      <Copy className="w-3.5 h-3.5" /> Salin Prompt
    </button>
  );
}

function PromptCard({
  prompt,
  body,
  free,
  locked,
  onUnlock,
}: {
  prompt: AcademyPromptMeta;
  body: string | null;
  free: boolean;
  locked: boolean;
  onUnlock: () => void;
}) {
  return (
    <article
      data-prompt-card={prompt.id}
      data-locked={locked ? "true" : "false"}
      className="flex flex-col rounded-3xl border border-[#0F4C3A]/10 bg-white p-5 shadow-[0_1px_2px_rgba(15,76,58,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F6662]">
          {CATEGORY_LABEL[prompt.category]}
        </span>
        {free ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#0F4C3A]">
            <Gift className="w-3 h-3" /> GRATIS
          </span>
        ) : locked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1D1D1F]/[0.06] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#3A403D]">
            <Lock className="w-3 h-3" /> PESERTA
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#0F4C3A]">
            <Unlock className="w-3 h-3" /> TERBUKA
          </span>
        )}
      </div>
      <h3 className="mt-2 text-[16px] font-bold leading-snug text-[#1D1D1F]">{prompt.title}</h3>
      <p className="mt-1 text-[13px] leading-relaxed text-[#5F6662]">{prompt.desc}</p>

      {locked || !body ? (
        <div className="relative mt-4 flex-1 overflow-hidden rounded-2xl border border-[#0F4C3A]/[0.08] bg-[#F8FAF9]">
          <div aria-hidden="true" className="space-y-2.5 p-4 blur-[3px] select-none">
            {BLUR_LINES.map((w, i) => (
              <div key={i} className={`h-2.5 rounded-full bg-[#0F4C3A]/15 ${w}`} />
            ))}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/40 backdrop-blur-[2px] p-4 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-[#0F4C3A]/10">
              <Lock className="w-4 h-4 text-[#0F4C3A]" />
            </span>
            <button
              type="button"
              onClick={onUnlock}
              className="rounded-full bg-[#0F4C3A] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#0B3D2E] apple-press"
            >
              Daftar Workshop Rp25rb untuk Buka
            </button>
          </div>
        </div>
      ) : (
        <>
          <pre className="mt-4 max-h-72 flex-1 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-[#0F4C3A]/[0.08] bg-[#F8FAF9] p-4 font-sans text-[13px] leading-relaxed text-[#1D1D1F] soft-scroll">
            {body}
          </pre>
          <div className="mt-4">
            <CopyButton text={body} />
          </div>
        </>
      )}
    </article>
  );
}

export function PromptLibrary({ materials, onUnlock }: { materials: MaterialsState; onUnlock: () => void }) {
  const [category, setCategory] = useState<PromptCategoryId | "semua">("semua");
  const active = materials.status === "active";
  const match = (p: AcademyPromptMeta) => category === "semua" || p.category === category;
  const free = FREE_PROMPTS.filter(match);
  const locked = LOCKED_PROMPTS.filter(match);

  return (
    <div>
      <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto pb-1 soft-scroll" role="group" aria-label="Filter kategori prompt">
        {PROMPT_CATEGORIES.map((c) => {
          const on = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setCategory(c.id)}
              className={`shrink-0 rounded-full px-4 h-9 text-[13px] font-semibold transition ${
                on ? "bg-[#1D1D1F] text-white" : "bg-white text-[#3A403D] border border-[#0F4C3A]/12 hover:border-[#0F4C3A]/30"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {free.map((p) => (
          <PromptCard key={p.id} prompt={p} body={p.body ?? null} free locked={false} onUnlock={onUnlock} />
        ))}
        {locked.map((p) => (
          <PromptCard
            key={p.id}
            prompt={p}
            body={materials.promptBodies[p.id] ?? null}
            free={false}
            locked={!active}
            onUnlock={onUnlock}
          />
        ))}
      </div>
    </div>
  );
}
