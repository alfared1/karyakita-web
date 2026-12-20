"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { copyText } from "@/lib/clipboard";

/** Tombol salin dengan notifikasi toast. */
export function CopyButton({
  value,
  label,
  successMessage,
  className = "",
}: {
  value: string;
  label: string;
  successMessage: string;
  className?: string;
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyText(value);
    showToast(ok ? successMessage : "Gagal menyalin. Silakan salin manual.", ok ? "success" : "error");
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? "Tersalin" : label}
    </button>
  );
}
