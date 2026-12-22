"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, RotateCcw, X } from "lucide-react";
import {
  CONCIERGE_MAX_HISTORY,
  CONCIERGE_MAX_MESSAGE_LENGTH,
  buildConciergeWhatsAppUrl,
  composeConciergeHistoryContent,
  finalizeConciergeAssistantText,
  getConciergeWelcome,
  sanitizeConciergePath,
  splitConciergeFollowUp,
  stripStreamingFollowUp,
  type ConciergeFollowUp,
  type ConciergeMessage,
  type ConciergePageKind,
} from "@/lib/concierge-context";

// ─────────────────────────────────────────────────────────────────────────────
// Konstanta & hook kecil
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = "kk-concierge-session-v1";

/** Bar ringkasan /harga (HP) sedang tampil? Tombol Concierge naik hanya saat bar itu terlihat. */
function usePricingBarVisible(enabled: boolean) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let observed: Element | null = null;
    const attrObserver = new MutationObserver(() => {
      setVisible(observed?.getAttribute("data-visible") === "true");
    });
    const attach = () => {
      const bar = document.querySelector("[data-kk-pricing-bar]");
      if (bar === observed) return;
      attrObserver.disconnect();
      observed = bar;
      setVisible(bar?.getAttribute("data-visible") === "true");
      if (bar) attrObserver.observe(bar, { attributes: true, attributeFilter: ["data-visible"] });
    };
    attach();
    // Bar dirender setelah kalkulator dimuat (Suspense) — pantau kemunculannya.
    const treeObserver = new MutationObserver(attach);
    treeObserver.observe(document.body, { childList: true, subtree: true });
    return () => {
      attrObserver.disconnect();
      treeObserver.disconnect();
      setVisible(false);
    };
  }, [enabled]);
  return enabled && visible;
}
const MAX_STORED_MESSAGES = 40;

/** Rute mandiri (checkout / status / monitor) — samakan dengan Navbar. */
const STANDALONE_PREFIXES = ["/order", "/daftar", "/pay", "/status", "/monitor"];

function isStandalone(pathname: string | null): boolean {
  if (!pathname) return false;
  return STANDALONE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

const MOBILE_QUERY = "(max-width: 767px)";
function subscribeMobile(cb: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  );
}

/** Mengikuti visualViewport agar bottom sheet aman saat keyboard virtual terbuka. */
function useKeyboardViewport(active: boolean): { height: number; top: number } | null {
  const [box, setBox] = useState<{ height: number; top: number } | null>(null);

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      const keyboardOpen = window.innerHeight - vv.height > 120;
      setBox(keyboardOpen ? { height: Math.round(vv.height), top: Math.round(vv.offsetTop) } : null);
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    update();
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      setBox(null);
    };
  }, [active]);

  return box;
}

// ─────────────────────────────────────────────────────────────────────────────
// Ikon KaryaKita AI (aset PNG, dengan fallback SVG presisi)
// ─────────────────────────────────────────────────────────────────────────────

function ConciergeMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path
          d="M64 20 H192 C216.3 20 236 39.7 236 64 V152 C236 176.3 216.3 196 192 196 H118 L74 232 C68.5 236.4 60.4 232.5 60.4 225.5 V196 H64 C39.7 196 20 176.3 20 152 V64 C20 39.7 39.7 20 64 20 Z"
          fill="#0F4C3A"
        />
        <path d="M72 64 H97 V94 L72 120 Z" fill="#FFFFFF" />
        <path d="M138 64 H172 L86 160 H72 V133 Z" fill="#FFFFFF" />
        <path d="M133 122 L117 140 L138 160 H172 Z" fill="#FFFFFF" />
        <circle cx="207" cy="50" r="12" fill="#B45309" />
      </svg>
    );
  }

  return (
    <Image
      src="/images/karyakita-ai-icon.png"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 select-none ${className}`}
      onError={() => setFailed(true)}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tipe pesan & penyimpanan sesi
// ─────────────────────────────────────────────────────────────────────────────

interface UiMessage extends ConciergeMessage {
  id: string;
  error?: boolean;
  /** Pertanyaan lanjutan + opsi jawaban dari asisten (ditampilkan terpisah dari isi jawaban). */
  followUp?: ConciergeFollowUp | null;
}

function readStoredFollowUp(raw: unknown): ConciergeFollowUp | null {
  if (!raw || typeof raw !== "object") return null;
  const { question, options } = raw as { question?: unknown; options?: unknown };
  if (typeof question !== "string" || !question.trim()) return null;
  const opts = Array.isArray(options)
    ? options.filter((o): o is string => typeof o === "string" && o.trim().length > 0).slice(0, 4)
    : [];
  return { question: question.slice(0, 160), options: opts.map((o) => o.slice(0, 48)) };
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadStoredMessages(): UiMessage[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr: unknown = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(
        (item): item is { role: "user" | "assistant"; content: string } =>
          !!item &&
          typeof item === "object" &&
          (item as { role?: unknown }).role !== undefined &&
          ((item as { role: string }).role === "user" ||
            (item as { role: string }).role === "assistant") &&
          typeof (item as { content?: unknown }).content === "string" &&
          (item as { content: string }).content.length > 0
      )
      .slice(-MAX_STORED_MESSAGES)
      .map((m) => ({
        id: makeId(),
        role: m.role,
        content: m.content.slice(0, 4000),
        followUp: m.role === "assistant" ? readStoredFollowUp((m as { followUp?: unknown }).followUp) : null,
      }));
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Markdown ringan (bold, list, tautan internal/eksternal, baris baru)
// ─────────────────────────────────────────────────────────────────────────────

const INLINE_PATTERN = /\*\*([^*]+)\*\*|\*([^*\n]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function renderInline(text: string, keyPrefix: string, onNavigate?: () => void): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  INLINE_PATTERN.lastIndex = 0;

  const pushPlain = (plain: string, key: string) => {
    const parts = plain.split("\n");
    parts.forEach((part, idx) => {
      if (part) nodes.push(<React.Fragment key={`${key}-t${idx}`}>{part}</React.Fragment>);
      if (idx < parts.length - 1) nodes.push(<br key={`${key}-br${idx}`} />);
    });
  };

  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      pushPlain(text.slice(lastIndex, match.index), `${keyPrefix}-p${i}`);
    }
    const [full, bold, italic, label, href] = match;
    if (bold !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b${i}`} className="font-semibold text-[#1D1D1F]">
          {bold}
        </strong>
      );
    } else if (italic !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i${i}`} className="italic">
          {italic}
        </em>
      );
    } else if (label !== undefined && href !== undefined) {
      const isInternal = href.startsWith("/");
      const isSafeHttp = /^https?:\/\//i.test(href);
      if (isInternal) {
        nodes.push(
          <Link
            key={`${keyPrefix}-l${i}`}
            href={href}
            onClick={onNavigate}
            className="font-semibold text-[#0F4C3A] underline decoration-[#0F4C3A]/30 underline-offset-2 hover:decoration-[#0F4C3A]"
          >
            {label}
          </Link>
        );
      } else if (isSafeHttp) {
        nodes.push(
          <a
            key={`${keyPrefix}-l${i}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0F4C3A] underline decoration-[#0F4C3A]/30 underline-offset-2 hover:decoration-[#0F4C3A]"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(<React.Fragment key={`${keyPrefix}-x${i}`}>{label}</React.Fragment>);
      }
    } else {
      nodes.push(<React.Fragment key={`${keyPrefix}-r${i}`}>{full}</React.Fragment>);
    }
    lastIndex = match.index + full.length;
    i += 1;
  }

  if (lastIndex < text.length) {
    pushPlain(text.slice(lastIndex), `${keyPrefix}-end`);
  }
  return nodes;
}

function renderMarkdown(content: string, onNavigate?: () => void): React.ReactNode[] {
  const lines = content.split(/\r?\n/);
  const out: React.ReactNode[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let key = 0;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join("\n");
    out.push(
      <p key={`p-${key++}`} className="[&:not(:first-child)]:mt-1.5">
        {renderInline(text, `p${key}`, onNavigate)}
      </p>
    );
    paragraph = [];
  };

  const flushList = () => {
    if (!list || !list.items.length) {
      list = null;
      return;
    }
    const items = list.items.map((item, idx) => (
      <li key={`li-${idx}`} className="pl-0.5">
        {renderInline(item, `l${key}-${idx}`, onNavigate)}
      </li>
    ));
    if (list.ordered) {
      out.push(
        <ol key={`ol-${key++}`} className="list-decimal pl-5 space-y-1 [&:not(:first-child)]:mt-1.5">
          {items}
        </ol>
      );
    } else {
      out.push(
        <ul key={`ul-${key++}`} className="list-disc pl-5 space-y-1 marker:text-[#0F4C3A]/60 [&:not(:first-child)]:mt-1.5">
          {items}
        </ul>
      );
    }
    list = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }
    const ulMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
    const olMatch = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      flushParagraph();
      if (list && !list.ordered) list.items.push(ulMatch[1]);
      else {
        flushList();
        list = { ordered: false, items: [ulMatch[1]] };
      }
      continue;
    }
    if (olMatch) {
      flushParagraph();
      if (list && list.ordered) list.items.push(olMatch[1]);
      else {
        flushList();
        list = { ordered: true, items: [olMatch[1]] };
      }
      continue;
    }
    flushList();
    paragraph.push(trimmed);
  }
  flushParagraph();
  flushList();
  return out;
}

/** Ambil tautan internal dari teks balasan untuk dijadikan action card. */
function extractInternalLinks(content: string): { label: string; href: string }[] {
  const seen = new Set<string>();
  const links: { label: string; href: string }[] = [];
  const re = /\[([^\]]+)\]\((\/[^)\s]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    const href = m[2];
    if (seen.has(href)) continue;
    seen.add(href);
    links.push({ label: m[1].trim(), href });
    if (links.length >= 3) break;
  }
  return links;
}

// ─────────────────────────────────────────────────────────────────────────────
// Event SSE dari /api/chat
// ─────────────────────────────────────────────────────────────────────────────

type ChatSseEvent =
  | { type: "delta"; text: string }
  | { type: "replace"; text: string }
  | { type: "done"; model?: string }
  | { type: "fallback"; reason: "no-key" | "unavailable" }
  | { type: "error"; message: string };

// ─────────────────────────────────────────────────────────────────────────────
// Komponen utama
// ─────────────────────────────────────────────────────────────────────────────

export function KaryaKitaConcierge() {
  const pathname = usePathname();
  const currentPath = sanitizeConciergePath(pathname ?? "/");
  const welcome = getConciergeWelcome(currentPath);
  const kind: ConciergePageKind = welcome.kind;

  const isMobile = useIsMobile();
  const panelId = useId();

  // Rute mandiri (checkout/status/monitor) tidak pernah menampilkan concierge.
  const standalone = isStandalone(pathname);
  const [openState, setOpenState] = useState(false);
  // State turunan: panel otomatis tertutup saat berpindah ke rute mandiri, tanpa effect.
  const open = openState && !standalone;
  const setOpen = useCallback(
    (next: boolean | ((v: boolean) => boolean)) =>
      setOpenState((prev) => (typeof next === "function" ? next(prev && !standalone) : next)),
    [standalone]
  );

  const [messages, setMessages] = useState<UiMessage[]>(() => {
    if (typeof window === "undefined") return [];
    return loadStoredMessages();
  });
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");

  const triggerRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const keyboardBox = useKeyboardViewport(open && isMobile);
  // Blok penanda pertanyaan lanjutan tidak pernah tampil selama streaming.
  const visibleStreamingText = stripStreamingFollowUp(streamingText);
  const isThinking = isStreaming && visibleStreamingText.length === 0;

  const hiddenOnMobile = kind === "konsep-web";
  const pricingBarVisible = usePricingBarVisible(kind === "harga");

  // ── Simpan riwayat ke sessionStorage (bertahan antar halaman) ──────────────
  useEffect(() => {
    try {
      const persisted = messages
        .filter((m) => !m.error)
        .slice(-MAX_STORED_MESSAGES)
        .map(({ role, content, followUp }) => (followUp ? { role, content, followUp } : { role, content }));
      if (persisted.length) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      /* storage penuh / diblokir — abaikan */
    }
  }, [messages]);

  // ── Fokus awal ke input saat panel dibuka ──────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [open]);

  // ── Escape menutup; klik di luar (desktop) menutup ─────────────────────────
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (isMobile) return;
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, isMobile, setOpen]);

  // ── Kunci scroll halaman saat sheet mobile terbuka ─────────────────────────
  useEffect(() => {
    if (!open || !isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, isMobile]);

  // ── Kembalikan fokus ke tombol pemicu saat ditutup ─────────────────────────
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (wasOpenRef.current && !open) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    wasOpenRef.current = open;
  }, [open]);

  // ── Scroll otomatis ke pesan terbaru ───────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, messages, streamingText, isThinking]);

  // ── Bersihkan saat unmount ─────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const closePanel = useCallback(() => setOpen(false), [setOpen]);

  const resetChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setStreamingText("");
    setIsStreaming(false);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* abaikan */
    }
  }, []);

  // ── Kirim pesan & streaming ────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, CONCIERGE_MAX_MESSAGE_LENGTH);
      if (!text || isStreaming) return;

      const userMsg: UiMessage = { id: makeId(), role: "user", content: text };
      const historyForApi = [
        ...messages
          .filter((m) => !m.error)
          .map(({ role, content, followUp }) => ({
            role,
            content: role === "assistant" ? composeConciergeHistoryContent(content, followUp) : content,
          })),
        { role: "user" as const, content: text },
      ].slice(-CONCIERGE_MAX_HISTORY);

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      setIsStreaming(true);
      setStreamingText("");

      const controller = new AbortController();
      abortRef.current = controller;

      let acc = "";
      let notice: string | null = null;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: historyForApi, currentPath }),
          signal: controller.signal,
        });

        const contentType = res.headers.get("content-type") || "";

        if (!res.ok || !contentType.includes("text/event-stream") || !res.body) {
          let polite = "Maaf, asisten sedang tidak dapat dihubungi. Silakan coba lagi sebentar lagi.";
          try {
            const data = (await res.json()) as { error?: string };
            if (data?.error) polite = data.error;
          } catch {
            /* bukan JSON */
          }
          notice = polite;
        } else {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          const handleEvent = (ev: ChatSseEvent) => {
            if (ev.type === "delta" && ev.text) {
              acc += ev.text;
              setStreamingText(acc);
            } else if (ev.type === "replace") {
              // Server memundurkan teks ke kalimat utuh sebelum model lain melanjutkan.
              acc = ev.text;
              setStreamingText(acc);
            } else if (ev.type === "error") {
              notice = ev.message || "Koneksi terputus sebelum jawaban selesai. Silakan coba lagi.";
            }
          };

          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let idx: number;
            while ((idx = buffer.indexOf("\n\n")) !== -1) {
              const frame = buffer.slice(0, idx);
              buffer = buffer.slice(idx + 2);
              for (const line of frame.split("\n")) {
                if (!line.startsWith("data:")) continue;
                const payload = line.slice(5).trim();
                if (!payload) continue;
                try {
                  handleEvent(JSON.parse(payload) as ChatSseEvent);
                } catch {
                  /* abaikan frame rusak */
                }
              }
            }
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return; // dihentikan sengaja (reset / unmount)
        }
        if (!acc) {
          notice =
            "Koneksi ke asisten terputus. Periksa jaringan Anda lalu coba lagi, atau lanjut ke tim via WhatsApp.";
        }
      } finally {
        abortRef.current = null;
      }

      // Pisahkan pertanyaan lanjutan, lalu rapikan tautan / teks tebal yang menggantung.
      const split = splitConciergeFollowUp(acc);
      let finalText = finalizeConciergeAssistantText(split.body);
      let followUp = split.followUp;
      if (!finalText && followUp) {
        finalText = followUp.question;
        followUp = null;
      }
      setMessages((prev) => {
        const next = [...prev];
        if (finalText) {
          next.push({ id: makeId(), role: "assistant", content: finalText, followUp });
        }
        if (notice) {
          next.push({ id: makeId(), role: "assistant", content: notice, error: true });
        }
        if (!finalText && !notice) {
          next.push({
            id: makeId(),
            role: "assistant",
            content: "Maaf, belum ada jawaban yang diterima. Silakan coba lagi.",
            error: true,
          });
        }
        return next;
      });
      setStreamingText("");
      setIsStreaming(false);
    },
    [messages, isStreaming, currentPath]
  );

  // ── Swipe-down sederhana pada drag handle mobile ───────────────────────────
  const dragStartY = useRef<number | null>(null);
  const onHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartY.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onHandlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current !== null && e.clientY - dragStartY.current > 90) {
      setOpen(false);
    }
    dragStartY.current = null;
  };

  if (standalone) return null;

  const waUrl = buildConciergeWhatsAppUrl(
    messages.filter((m) => !m.error),
    currentPath
  );
  const hasUserMessage = messages.some((m) => m.role === "user");
  const lastAssistantId = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant" && !messages[i].error) return messages[i].id;
    }
    return null;
  })();

  // Posisi trigger: selaras dengan navbar ponsel (bottom-3) & bar ringkasan /harga.
  const triggerPosition =
    pricingBarVisible
      ? "right-3 bottom-[160px] md:right-6 md:bottom-6"
      : "right-3 bottom-[78px] md:right-6 md:bottom-6";
  const triggerVisibility = open
    ? "hidden md:inline-flex"
    : hiddenOnMobile
      ? "hidden md:inline-flex"
      : "inline-flex";

  // ── Isi panel (dipakai desktop & mobile) ───────────────────────────────────
  const panelContent = (
    <>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-3 md:pt-3 md:pb-3 shrink-0 border-b border-[#0F4C3A]/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <ConciergeMark size={32} />
          <div className="min-w-0">
            <p className="font-display text-[15px] font-bold tracking-tight text-[#1D1D1F] leading-tight truncate">
              Asisten KaryaKita
            </p>
            <p className="text-[11px] font-medium text-[#5F6662] leading-tight truncate">
              Concierge Studio • Siap membantu
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={resetChat}
            aria-label="Reset chat"
            title="Reset chat"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0F4C3A]/80 hover:bg-[#0F4C3A]/[0.07] hover:text-[#0F4C3A] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            <RotateCcw className="w-[17px] h-[17px]" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={closePanel}
            aria-label="Tutup Asisten KaryaKita"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F]/70 hover:bg-black/[0.05] hover:text-[#1D1D1F] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Daftar percakapan */}
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Percakapan dengan Asisten KaryaKita"
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain soft-scroll px-4 py-4 space-y-3"
      >
        {messages.length === 0 && !isStreaming ? (
          /* State sambutan sadar-halaman + quick prompt chips */
          <div className="flex flex-col gap-3 kk-concierge-fade">
            <div className="flex items-start gap-2.5">
              <ConciergeMark size={26} className="mt-0.5" />
              <p className="text-[14px] leading-relaxed text-[#1D1D1F] pt-0.5">
                {welcome.greeting}
              </p>
            </div>
            <div className="flex flex-col gap-2 pl-[36px]">
              {welcome.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendMessage(chip)}
                  className="text-left rounded-2xl bg-white/80 hover:bg-white border border-[#0F4C3A]/10 hover:border-[#0F4C3A]/20 px-3.5 py-2.5 text-[13px] font-medium leading-snug text-[#0F4C3A] shadow-[0_1px_2px_rgba(15,76,58,0.04)] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[86%] rounded-2xl rounded-br-md bg-[#0F4C3A] text-white px-3.5 py-2.5 text-[14px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] shadow-[0_4px_14px_rgba(15,76,58,0.16)]">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const isLastAssistant = msg.id === lastAssistantId && !isStreaming;

            return (
              <div key={msg.id} className="flex flex-col gap-1.5">
                <div className="flex items-start gap-2.5">
                  <ConciergeMark size={26} className="mt-0.5" />
                  <div
                    className={`min-w-0 max-w-[86%] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[14px] leading-relaxed [overflow-wrap:anywhere] ${
                      msg.error
                        ? "bg-[#B45309]/[0.08] border border-[#B45309]/20 text-[#7A3B07]"
                        : "bg-[#EEF5F2]/80 border border-[#0F4C3A]/10 text-[#1D1D1F]"
                    }`}
                  >
                    {renderMarkdown(msg.content, isMobile ? closePanel : undefined)}
                    {msg.followUp?.question && !msg.error && (
                      <p
                        data-concierge-followup=""
                        className="mt-2.5 pt-2.5 border-t border-[#0F4C3A]/10 font-semibold text-[#0F4C3A]"
                      >
                        {msg.followUp.question}
                      </p>
                    )}
                  </div>
                </div>

                {isLastAssistant && !!msg.followUp?.options.length && (
                  <div
                    role="group"
                    aria-label="Pilihan jawaban cepat"
                    className="flex flex-col items-start gap-1.5 pl-[36px] kk-concierge-fade"
                  >
                    {msg.followUp.options.map((option) =>
                      /whatsapp/i.test(option) ? (
                        <a
                          key={option}
                          data-concierge-option=""
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-left rounded-2xl bg-[#0F4C3A] hover:bg-[#0C3F30] px-3.5 py-2 text-[13px] font-semibold leading-snug text-white transition-colors apple-press"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                          {option}
                        </a>
                      ) : (
                        <button
                          key={option}
                          data-concierge-option=""
                          type="button"
                          onClick={() => void sendMessage(option)}
                          className="text-left rounded-2xl bg-white/80 hover:bg-white border border-[#0F4C3A]/15 hover:border-[#0F4C3A]/30 px-3.5 py-2 text-[13px] font-medium leading-snug text-[#0F4C3A] shadow-[0_1px_2px_rgba(15,76,58,0.04)] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                        >
                          {option}
                        </button>
                      )
                    )}
                  </div>
                )}

                {isLastAssistant && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-[36px] kk-concierge-fade">
                    {extractInternalLinks(msg.content).map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={isMobile ? closePanel : undefined}
                        className="inline-flex items-center h-8 px-3 rounded-full bg-white hover:bg-white/90 border border-[#0F4C3A]/15 text-[12px] font-semibold text-[#0F4C3A] transition-colors apple-press"
                      >
                        {link.label}
                      </Link>
                    ))}
                    {hasUserMessage && !msg.followUp?.options.some((o) => /whatsapp/i.test(o)) && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#0F4C3A]/[0.06] hover:bg-[#0F4C3A]/[0.12] text-[12px] font-semibold text-[#0F4C3A] transition-colors apple-press"
                        aria-label="Lanjut ke Tim KaryaKita via WhatsApp dengan ringkasan percakapan"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} />
                        Lanjut ke Tim via WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Indikator berpikir: avatar mini + 3 bar gelombang minimalis */}
        {isThinking && (
          <div className="flex items-start gap-2.5" role="status" aria-label="Asisten sedang menyiapkan jawaban">
            <ConciergeMark size={26} className="mt-0.5" />
            <div className="inline-flex items-center gap-[3px] h-[38px] px-3.5 rounded-2xl rounded-bl-md bg-[#EEF5F2]/80 border border-[#0F4C3A]/10">
              <span className="kk-concierge-bar block w-[3px] h-3.5 rounded-full bg-[#0F4C3A]" />
              <span className="kk-concierge-bar block w-[3px] h-3.5 rounded-full bg-[#0F4C3A]" />
              <span className="kk-concierge-bar block w-[3px] h-3.5 rounded-full bg-[#0F4C3A]" />
            </div>
          </div>
        )}

        {/* Balasan yang sedang mengalir */}
        {isStreaming && visibleStreamingText.length > 0 && (
          <div className="flex items-start gap-2.5">
            <ConciergeMark size={26} className="mt-0.5" />
            <div className="min-w-0 max-w-[86%] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[14px] leading-relaxed [overflow-wrap:anywhere] bg-[#EEF5F2]/80 border border-[#0F4C3A]/10 text-[#1D1D1F]">
              {renderMarkdown(visibleStreamingText, isMobile ? closePanel : undefined)}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="shrink-0 border-t border-[#0F4C3A]/10 bg-white/55 px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] md:pb-3"
      >
        <div className="flex items-end gap-2 rounded-[22px] bg-white border border-[#0F4C3A]/12 focus-within:border-[#0F4C3A]/35 focus-within:ring-2 focus-within:ring-[#0F4C3A]/10 px-3 py-1.5 transition-shadow">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 92)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            rows={1}
            maxLength={CONCIERGE_MAX_MESSAGE_LENGTH}
            placeholder="Tulis pertanyaan Anda…"
            aria-label="Tulis pesan untuk Asisten KaryaKita"
            className="flex-1 min-w-0 resize-none bg-transparent outline-none text-[14px] leading-6 text-[#1D1D1F] placeholder:text-[#5F6662]/70 py-1.5 max-h-[92px] soft-scroll"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            aria-label="Kirim pesan"
            className="shrink-0 mb-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0F4C3A] text-white hover:bg-[#0C3F30] disabled:opacity-35 disabled:cursor-not-allowed transition-all apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
          >
            <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>
        </div>
        <div className="flex items-center justify-between px-1.5 pt-1.5 min-h-[18px]">
          <span className="text-[10.5px] text-[#5F6662]">
            Enter untuk kirim • Shift+Enter baris baru
          </span>
          {input.length >= 320 && (
            <span className="text-[10.5px] text-[#5F6662] tabular-nums">
              {input.length}/{CONCIERGE_MAX_MESSAGE_LENGTH}
            </span>
          )}
        </div>
      </form>
    </>
  );

  return (
    <>
      {/* Floating trigger — frosted glass pill */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        aria-label={open ? "Tutup Asisten KaryaKita" : "Tanya KaryaKita — buka Asisten KaryaKita"}
        className={`fixed z-[58] ${triggerPosition} ${triggerVisibility} items-center gap-2 h-12 pl-2 pr-4 rounded-full bg-[#F8FAF9]/90 backdrop-blur-xl border border-[#0F4C3A]/15 shadow-[0_8px_28px_rgba(15,76,58,0.14),0_1px_2px_rgba(15,76,58,0.06)] text-[13.5px] font-semibold tracking-tight text-[#0F4C3A] hover:bg-white transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30`}
      >
        <ConciergeMark size={32} />
        <span className="whitespace-nowrap">Tanya KaryaKita</span>
      </button>

      {open && isMobile && (
        <>
          <div
            aria-hidden="true"
            onClick={closePanel}
            className="md:hidden fixed inset-0 z-[79] bg-[#0F2E24]/25 kk-concierge-fade"
          />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Asisten KaryaKita"
            className="md:hidden fixed inset-x-0 bottom-0 z-[80] flex flex-col rounded-t-3xl border-t border-[#0F4C3A]/12 bg-[#F8FAF9]/95 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_-12px_44px_rgba(15,76,58,0.18)] overflow-hidden kk-concierge-sheet"
            style={
              keyboardBox
                ? { height: keyboardBox.height, top: keyboardBox.top, bottom: "auto" }
                : { height: "82dvh" }
            }
          >
            {/* Drag handle minimalis */}
            <div
              role="presentation"
              onPointerDown={onHandlePointerDown}
              onPointerUp={onHandlePointerUp}
              className="shrink-0 flex justify-center pt-2.5 pb-1.5 touch-none cursor-grab active:cursor-grabbing"
            >
              <span className="h-1 w-10 rounded-full bg-[#0F4C3A]/20" />
            </div>
            {panelContent}
          </div>
        </>
      )}

      {open && !isMobile && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label="Asisten KaryaKita"
          className="hidden md:flex fixed right-6 bottom-[86px] z-[80] w-[380px] h-[540px] max-h-[80vh] flex-col rounded-3xl overflow-hidden bg-[#F8FAF9]/92 backdrop-blur-2xl backdrop-saturate-150 border border-[#0F4C3A]/12 shadow-[0_24px_60px_rgba(15,76,58,0.18),0_2px_8px_rgba(15,76,58,0.06)] kk-concierge-pop"
        >
          {panelContent}
        </div>
      )}
    </>
  );
}
