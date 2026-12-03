"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Save,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { DEFAULT_ACADEMY_SETTINGS, AcademySettings } from "@/config/academy";

interface AdminAcademySettingsCardProps {
  cfoPin: string;
}

export function AdminAcademySettingsCard({
  cfoPin,
}: AdminAcademySettingsCardProps) {
  const [form, setForm] = useState<AcademySettings>(DEFAULT_ACADEMY_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/academy-settings", {
      headers: { "x-cfo-pin": cfoPin },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (active && ok && json.settings) {
          setForm(json.settings);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cfoPin]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/academy-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cfo-pin": cfoPin,
        },
        body: JSON.stringify({
          ...form,
          pin: cfoPin,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan tautan AI Academy.");
      }

      if (json.settings) setForm(json.settings);
      setFeedback({
        ok: true,
        message:
          json.message ||
          "Tautan Grup WhatsApp & kelas berhasil disimpan dan langsung aktif di /status/terima-kasih!",
      });
    } catch (err: unknown) {
      setFeedback({
        ok: false,
        message:
          err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#CFE0D8] p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5EBE8] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#FCD34D]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1F2937]">
              Pengaturan Link Grup WA &amp; Akses Kelas AI Academy
            </h2>
            <p className="text-xs text-[#4B5563]">
              Ubah link Grup WhatsApp, Google Meet, Prompt Pack, dan Jadwal secara real-time tanpa edit kode. Otomatis tampil di halaman{" "}
              <code className="font-mono bg-[#F8FAF9] px-1 py-0.5 rounded border">
                /status/terima-kasih
              </code>{" "}
              &amp;{" "}
              <code className="font-mono bg-[#F8FAF9] px-1 py-0.5 rounded border">
                /status/[orderCode]
              </code>
              .
            </p>
          </div>
        </div>

        <Link
          href="/status/terima-kasih"
          target="_blank"
          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EEF5F2] text-[#0F4C3A] border border-[#CFE0D8] hover:bg-[#D8EAE2] inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
        >
          <span>Lihat Halaman Terima Kasih</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="py-10 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#0F4C3A]" />
          <span>Memuat pengaturan tautan kelas...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#1F2937] mb-1 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link Grup WhatsApp Peserta AI Academy *</span>
            </label>
            <input
              type="url"
              required
              value={form.waGroupLink}
              onChange={(e) => setForm({ ...form, waGroupLink: e.target.value })}
              placeholder="https://chat.whatsapp.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1F2937] mb-1">
                Link Google Meet / Zoom Live Kelas *
              </label>
              <input
                type="url"
                required
                value={form.zoomLink}
                onChange={(e) => setForm({ ...form, zoomLink: e.target.value })}
                placeholder="https://meet.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F2937] mb-1">
                Link PDF Template Prompt Pack *
              </label>
              <input
                type="url"
                required
                value={form.promptPackUrl}
                onChange={(e) =>
                  setForm({ ...form, promptPackUrl: e.target.value })
                }
                placeholder="https://karyakita-ai.vercel.app/resources/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#1F2937] mb-1">
              Label Jadwal Workshop Live *
            </label>
            <input
              type="text"
              required
              value={form.scheduleLabel}
              onChange={(e) =>
                setForm({ ...form, scheduleLabel: e.target.value })
              }
              placeholder="Sabtu, 6 Desember 2026 · 09.30 – 12.00 WIB"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE0D8] bg-[#F8FAF9] text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]"
            />
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl border flex items-center gap-2 ${
                feedback.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-red-50 border-red-200 text-red-900"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F4C3A] hover:bg-[#1A6B52] disabled:opacity-50 text-white font-bold flex items-center gap-2 shadow-sm transition"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Pengaturan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Tautan AI Academy</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
