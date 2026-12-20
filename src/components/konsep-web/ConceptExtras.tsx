"use client";

import React, { useId, useRef } from "react";
import { ExternalLink, Globe, Link2, NotebookPen, Plus, X } from "lucide-react";
import {
  CONCEPT_NOTES_MAX,
  MAX_REFERENCES,
  REFERENCE_NOTE_MAX,
  REFERENCE_URL_MAX,
  filledReferences,
  normalizeReferenceUrl,
  safeReferenceHref,
  type ConceptReference,
  type WebConceptState,
} from "@/lib/web-concept/recommendation";

const fieldClass =
  "w-full min-h-[44px] rounded-xl bg-white border border-slate-200 px-3.5 text-sm text-[#1D1D1F] placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15";

// ── Website referensi (Langkah 2) ────────────────────────────────────────────

export function ReferencesField({
  references,
  onChange,
}: {
  references: ConceptReference[];
  onChange: (next: ConceptReference[]) => void;
}) {
  const uid = useId();
  const update = (index: number, patch: Partial<ConceptReference>) =>
    onChange(references.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-2.5" data-kw-references>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">Website Referensi (Opsional)</p>
        <p className="text-[11px] text-[#5F6662] leading-relaxed mt-1">
          Punya contoh website yang Anda suka? Tempel linknya di sini agar tim KaryaKita langsung menangkap selera tampilan Anda.
        </p>
      </div>

      <ul className="space-y-2">
        {references.map((ref, i) => {
          const urlId = `${uid}-url-${i}`;
          const noteId = `${uid}-note-${i}`;
          return (
            <li key={i} className="rounded-2xl bg-white/70 border border-slate-200/80 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1D1D1F] tabular-nums">
                  <Globe className="w-3.5 h-3.5 text-[#0F4C3A]" /> Referensi {i + 1}
                </span>
                {i > 0 && (
                  <button
                    type="button"
                    aria-label={`Hapus referensi ${i + 1}`}
                    onClick={() => onChange(references.filter((_, j) => j !== i))}
                    className="w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-[#5F6662] hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <label htmlFor={urlId} className="sr-only">
                Alamat website referensi {i + 1}
              </label>
              <input
                id={urlId}
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                maxLength={REFERENCE_URL_MAX}
                value={ref.url}
                onChange={(e) => update(i, { url: e.target.value })}
                onBlur={(e) => update(i, { url: normalizeReferenceUrl(e.target.value) })}
                placeholder="contoh: https://websitefavorit.com"
                className={fieldClass}
              />
              <label htmlFor={noteId} className="block text-[11px] font-semibold text-[#5F6662]">
                Bagian yang Disukai (Opsional)
              </label>
              <input
                id={noteId}
                type="text"
                maxLength={REFERENCE_NOTE_MAX}
                value={ref.note}
                onChange={(e) => update(i, { note: e.target.value })}
                placeholder="misal: tata letak katalog, warna, atau menu atas"
                className={fieldClass}
              />
            </li>
          );
        })}
      </ul>

      {references.length < MAX_REFERENCES && (
        <button
          type="button"
          onClick={() => onChange([...references, { url: "", note: "" }])}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-[#0F4C3A]/[0.06] hover:bg-[#0F4C3A]/10 text-[#0F4C3A] text-xs font-semibold apple-press cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah Referensi
          <span className="text-[#0F4C3A]/60 tabular-nums">
            ({references.length}/{MAX_REFERENCES})
          </span>
        </button>
      )}
    </div>
  );
}

// ── Deskripsi konsep detail (Langkah 3) ──────────────────────────────────────

const QUICK_PROMPTS: [string, string][] = [
  ["Fitur khusus wajib ada", "Fitur khusus yang wajib ada: "],
  ["Target waktu tayang", "Target waktu tayang: "],
  ["Jumlah produk/halaman", "Perkiraan jumlah produk/halaman: "],
  ["Catatan warna/gaya", "Catatan warna/gaya (yang disukai/dihindari): "],
];

export function ConceptNotesField({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);

  const addPrompt = (line: string) => {
    const prefix = value.trim() ? `${value.replace(/\s+$/, "")}\n` : "";
    const next = `${prefix}• ${line}`;
    if (next.length > CONCEPT_NOTES_MAX) return;
    onChange(next);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.length, next.length);
    });
  };

  return (
    <div className="space-y-2" data-kw-notes>
      <label htmlFor={id} className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F4C3A]/80">
        Ceritakan Detail Konsep Website Anda (Opsional)
      </label>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map(([label, line]) => (
          <button
            key={label}
            type="button"
            onClick={() => addPrompt(line)}
            className="min-h-[32px] px-3 rounded-full bg-white border border-slate-200/80 hover:border-[#0F4C3A]/30 text-[11px] font-semibold text-[#0F4C3A] apple-press cursor-pointer"
          >
            + {label}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id={id}
        value={value}
        maxLength={CONCEPT_NOTES_MAX}
        onChange={(e) => onChange(e.target.value.slice(0, CONCEPT_NOTES_MAX))}
        placeholder="Ceritakan detail yang Anda bayangkan: misalnya fitur khusus yang wajib ada, cara pelanggan memesan, warna/nuansa yang dihindari, perkiraan jumlah produk/halaman, atau target waktu tayang..."
        className="w-full min-h-[120px] resize-y rounded-2xl bg-white border border-slate-200 px-3.5 py-3 text-sm leading-relaxed text-[#1D1D1F] placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C3A]/40 focus:ring-2 focus:ring-[#0F4C3A]/15"
      />
      <p className="text-right text-[11px] text-[#5F6662] tabular-nums">
        {value.length.toLocaleString("id-ID")} / {CONCEPT_NOTES_MAX.toLocaleString("id-ID")} karakter
      </p>
    </div>
  );
}

// ── Rekap di Langkah 4 ───────────────────────────────────────────────────────

export function ConceptExtrasRecap({ state, modules }: { state: WebConceptState; modules: string[] }) {
  const references = filledReferences(state);
  const notes = state.conceptNotes.trim();
  const isApp = state.archetypeId === "webapp";

  return (
    <div className="space-y-3">
      <details className="group rounded-2xl bg-white border border-slate-200/80 p-3.5" data-kw-recap-modules>
        <summary className="flex items-center justify-between gap-2 cursor-pointer list-none text-xs font-semibold text-[#1D1D1F]">
          <span>{isApp ? "Modul Dashboard Aktif" : "Modul Aktif"}</span>
          <span className="text-[11px] font-medium text-[#5F6662] tabular-nums">
            {modules.length} modul · <span className="group-open:hidden">lihat</span>
            <span className="hidden group-open:inline">tutup</span>
          </span>
        </summary>
        {modules.length ? (
          <ol className="mt-2.5 space-y-1 text-[11px] text-[#5F6662] leading-snug list-decimal pl-4 tabular-nums">
            {modules.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-[11px] text-[#B45309]">Belum ada modul aktif. Aktifkan modul di langkah 3.</p>
        )}
      </details>

      {references.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5" data-kw-recap-references>
          <p className="text-xs font-semibold text-[#1D1D1F] flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-[#0F4C3A]" /> Website Referensi
          </p>
          <ul className="mt-2 space-y-2">
            {references.map((r, i) => {
              const href = safeReferenceHref(r.url);
              return (
                <li key={`${r.url}-${i}`} className="text-[11px] leading-snug min-w-0">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0F4C3A] hover:underline break-all"
                    >
                      {r.url}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="font-semibold text-[#1D1D1F] break-all">{r.url}</span>
                  )}
                  {r.note && <span className="block text-[#5F6662] mt-0.5">Disukai: {r.note}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {notes && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5" data-kw-recap-notes>
          <p className="text-xs font-semibold text-[#1D1D1F] flex items-center gap-1.5">
            <NotebookPen className="w-3.5 h-3.5 text-[#0F4C3A]" /> Deskripsi Konsep Detail
          </p>
          <p className="mt-2 text-[11px] text-[#5F6662] leading-relaxed whitespace-pre-wrap break-words max-h-40 overflow-y-auto soft-scroll">
            {notes}
          </p>
        </div>
      )}
    </div>
  );
}
