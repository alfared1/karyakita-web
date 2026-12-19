"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function GlassModal({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: GlassModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#0F4C3A]/25 backdrop-blur-md animate-page-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} rounded-[26px] bg-white/95 backdrop-blur-xl border border-[#0F4C3A]/15 shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || subtitle) && (
          <div className="px-6 pt-5 pb-4 border-b border-[#0F4C3A]/10 flex items-start justify-between gap-4">
            <div>
              {title && (
                <h3 className="font-display text-lg font-bold text-[#1D1D1F]">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-[#5F6662] mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] transition apple-press"
              aria-label="Tutup modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="p-6 max-h-[82vh] overflow-y-auto soft-scroll">
          {children}
        </div>
      </div>
    </div>
  );
}
