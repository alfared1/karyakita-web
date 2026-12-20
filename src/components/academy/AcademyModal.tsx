"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface AcademyModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  labelId: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Modal bersih gaya Apple: lembar bawah di ponsel, kartu tengah di desktop. */
export function AcademyModal({ open, onClose, title, subtitle, labelId, children, footer }: AcademyModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("input, button:not([data-modal-close]), a[href]");
      first?.focus({ preventScroll: true });
    }, 30);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#0F2E24]/30 backdrop-blur-sm sm:p-4 animate-page-enter"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        onClick={(e) => e.stopPropagation()}
        className="kk-modal-in flex w-full sm:max-w-lg max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-[#0F4C3A]/10"
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[#0F4C3A]/[0.08]">
          <div className="min-w-0">
            <h2 id={labelId} className="font-display text-lg font-bold tracking-tight text-[#1D1D1F]">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-[13px] text-[#5F6662]">{subtitle}</p>}
          </div>
          <button
            type="button"
            data-modal-close
            onClick={onClose}
            aria-label="Tutup"
            className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.05] text-[#1D1D1F] hover:bg-black/[0.08] apple-press"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5">{children}</div>
        {footer && <div className="border-t border-[#0F4C3A]/[0.08] px-5 sm:px-6 py-4 bg-[#F8FAF9]">{footer}</div>}
      </div>
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export const inputClass =
  "w-full h-11 rounded-xl border border-[#0F4C3A]/15 bg-white px-3.5 text-[15px] text-[#1D1D1F] placeholder:text-[#9AA39F] outline-none focus:border-[#0F4C3A]/50 focus:ring-4 focus:ring-[#0F4C3A]/10 transition";
