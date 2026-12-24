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
import { useSitePathname } from "@/lib/useSitePathname";
import {
  ArrowUp,
  Brain,
  Check,
  ChevronDown,
  Copy,
  History,
  Maximize2,
  MessageCircle,
  Mic,
  Minimize2,
  Pencil,
  Square,
  SquarePen,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  CONCIERGE_MAX_HISTORY,
  CONCIERGE_MAX_MESSAGE_LENGTH,
  buildConciergeWhatsAppUrl,
  composeConciergeHistoryContent,
  finalizeConciergeAssistantText,
  getConciergeMentionedPackages,
  getConciergePageLabel,
  getConciergeWelcome,
  parseStreamingAssistant,
  sanitizeConciergePath,
  splitConciergeAnalysis,
  splitConciergeFollowUp,
  type ConciergeFollowUp,
  type ConciergeMessage,
  type ConciergeMode,
  type ConciergePageKind,
} from "@/lib/concierge-context";

// ─────────────────────────────────────────────────────────────────────────────
// Konstanta & hook kecil
// ─────────────────────────────────────────────────────────────────────────────

/** Obrolan aktif di tab ini (bertahan antar halaman). */
const SESSION_KEY = "kk-concierge-session-v2";
const LEGACY_SESSION_KEY = "kk-concierge-session-v1";
/** Riwayat obrolan — hanya di browser perangkat ini, tanpa server. */
const HISTORY_KEY = "kk-concierge-history-v1";
const MAX_HISTORY_CONVERSATIONS = 20;
/** Pilihan mode jawaban terakhir. */
const MODE_KEY = "kk-concierge-mode";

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
const STANDALONE_PREFIXES = ["/order", "/daftar", "/pay", "/status", "/monitor", "/demo-dashboard"];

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

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

/**
 * Tampilkan teks streaming secara bertahap & mulus: potongan besar dari model diurai per frame,
 * mengejar target dengan cepat agar tidak pernah tertinggal jauh.
 */
function useSmoothReveal(target: string, active: boolean): string {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState("");
  const targetRef = useRef(target);
  const shownRef = useRef("");

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    if (!active || reduced) return;
    let raf = 0;
    const tick = () => {
      const t = targetRef.current;
      let s = shownRef.current;
      // Teks dimundurkan server (event replace) → potong ke panjang baru.
      if (!t.startsWith(s)) s = t.slice(0, Math.min(s.length, t.length));
      if (s.length < t.length) {
        const step = Math.max(2, Math.ceil((t.length - s.length) / 12));
        s = t.slice(0, s.length + step);
      }
      if (s !== shownRef.current) {
        shownRef.current = s;
        setShown(s);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      shownRef.current = "";
    };
  }, [active, reduced]);

  if (!active) return "";
  if (reduced) return target;
  return target.startsWith(shown) ? shown : target.slice(0, Math.min(shown.length, target.length));
}

// Web Speech API (dikte suara) — hanya tampil di browser yang mendukung.
interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
const noopSubscribe = () => () => {};
function useSpeechSupported(): boolean {
  return useSyncExternalStore(noopSubscribe, () => getSpeechRecognition() !== null, () => false);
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
  /** Ringkasan analisis (mode Analisis Mendalam). */
  analysis?: string[];
  /** Mode yang dipakai saat jawaban dibuat. */
  mode?: ConciergeMode;
}

interface StoredMessage {
  role: "user" | "assistant";
  content: string;
  followUp?: ConciergeFollowUp;
  analysis?: string[];
  mode?: ConciergeMode;
}

interface StoredConversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: StoredMessage[];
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

/** Validasi pesan dari storage (data pengunjung bisa rusak / diubah manual). */
function normalizeStoredMessages(arr: unknown): UiMessage[] {
  if (!Array.isArray(arr)) return [];
  const out: UiMessage[] = [];
  for (const item of arr.slice(-MAX_STORED_MESSAGES)) {
    if (!item || typeof item !== "object") continue;
    const m = item as Record<string, unknown>;
    if ((m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content) continue;
    const msg: UiMessage = { id: makeId(), role: m.role, content: m.content.slice(0, 4000) };
    if (m.role === "assistant") {
      msg.followUp = readStoredFollowUp(m.followUp);
      if (Array.isArray(m.analysis)) {
        const points = m.analysis.filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 5);
        if (points.length) msg.analysis = points.map((x) => x.slice(0, 140));
      }
      if (m.mode === "deep") msg.mode = "deep";
    }
    out.push(msg);
  }
  return out;
}

function toStoredMessages(messages: UiMessage[]): StoredMessage[] {
  return messages
    .filter((m) => !m.error)
    .slice(-MAX_STORED_MESSAGES)
    .map(({ role, content, followUp, analysis, mode }) => {
      const stored: StoredMessage = { role, content };
      if (followUp) stored.followUp = followUp;
      if (analysis?.length) stored.analysis = analysis;
      if (mode === "deep") stored.mode = mode;
      return stored;
    });
}

function loadSession(): { id: string; messages: UiMessage[] } {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const data = JSON.parse(raw) as { id?: unknown; messages?: unknown };
      return {
        id: typeof data.id === "string" && data.id ? data.id.slice(0, 40) : makeId(),
        messages: normalizeStoredMessages(data.messages),
      };
    }
    // Migrasi dari format lama (array pesan saja).
    const legacy = window.sessionStorage.getItem(LEGACY_SESSION_KEY);
    if (legacy) {
      window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
      return { id: makeId(), messages: normalizeStoredMessages(JSON.parse(legacy)) };
    }
  } catch {
    /* storage diblokir / rusak */
  }
  return { id: makeId(), messages: [] };
}

function conversationTitle(messages: StoredMessage[]): string {
  const first = messages.find((m) => m.role === "user")?.content.replace(/\s+/g, " ").trim() ?? "Obrolan";
  return first.length > 70 ? `${first.slice(0, 69).trimEnd()}…` : first;
}

function readHistory(): StoredConversation[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const arr: unknown = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(
        (c): c is StoredConversation =>
          !!c &&
          typeof c === "object" &&
          typeof (c as StoredConversation).id === "string" &&
          typeof (c as StoredConversation).updatedAt === "number" &&
          Array.isArray((c as StoredConversation).messages)
      )
      .map((c) => ({
        id: c.id.slice(0, 40),
        title: typeof c.title === "string" && c.title ? c.title.slice(0, 80) : "Obrolan",
        updatedAt: c.updatedAt,
        messages: c.messages,
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_HISTORY_CONVERSATIONS);
  } catch {
    return [];
  }
}

function writeHistory(list: StoredConversation[]) {
  try {
    if (list.length) window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY_CONVERSATIONS)));
    else window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* storage penuh / diblokir — abaikan */
  }
}

/** Simpan / perbarui satu obrolan di riwayat; urutan hanya berubah bila isinya berubah. */
function upsertHistory(id: string, messages: StoredMessage[]) {
  if (!messages.some((m) => m.role === "user")) return;
  const list = readHistory();
  const existing = list.find((c) => c.id === id);
  if (existing && JSON.stringify(existing.messages) === JSON.stringify(messages)) return;
  const entry: StoredConversation = { id, title: conversationTitle(messages), updatedAt: Date.now(), messages };
  writeHistory([entry, ...list.filter((c) => c.id !== id)]);
}

function readStoredMode(): ConciergeMode {
  try {
    return window.localStorage.getItem(MODE_KEY) === "deep" ? "deep" : "fast";
  } catch {
    return "fast";
  }
}

const historyGroupLabel = (ts: number): string => {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 86_400_000;
  if (ts >= startToday) return "Hari ini";
  if (ts >= startToday - day) return "Kemarin";
  if (ts >= startToday - 6 * day) return "7 hari terakhir";
  return "Lebih lama";
};

const timeFormatter = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" });
function formatHistoryTime(ts: number): string {
  const label = historyGroupLabel(ts);
  return label === "Hari ini" || label === "Kemarin" ? timeFormatter.format(ts) : dateFormatter.format(ts);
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
        <strong key={`${keyPrefix}-b${i}`} className="font-semibold text-[#18221F]">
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
  let table: string[] = [];
  let key = 0;

  const isSeparatorRow = (cells: string[]) => cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.map((line) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim())
    );
    table = [];
    const header = rows[0];
    const cols = header.length;
    const body = rows.slice(1).filter((r) => !isSeparatorRow(r));
    const tableKey = key++;
    out.push(
      <div
        key={`tb-${tableKey}`}
        data-concierge-table=""
        className="-mx-0.5 overflow-x-auto soft-scroll rounded-xl border border-[#E2EAE6] [&:not(:first-child)]:mt-2.5"
      >
        <table className="min-w-full border-collapse text-[13px] leading-snug tabular-nums">
          <thead className="bg-[#F1F5F3]">
            <tr>
              {header.map((cell, idx) => (
                <th
                  key={`th-${idx}`}
                  scope="col"
                  className="px-3 py-2 text-left font-semibold text-[#18221F] whitespace-nowrap"
                >
                  {renderInline(cell, `th${tableKey}-${idx}`, onNavigate)}
                </th>
              ))}
            </tr>
          </thead>
          {body.length > 0 && (
            <tbody>
              {body.map((row, r) => (
                <tr key={`tr-${r}`} className="border-t border-[#E2EAE6]">
                  {Array.from({ length: cols }, (_, c) => (
                    <td key={`td-${c}`} className="px-3 py-2 align-top text-[#18221F] whitespace-nowrap">
                      {renderInline(row[c] ?? "", `td${tableKey}-${r}-${c}`, onNavigate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    );
  };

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
      flushTable();
      continue;
    }
    if (trimmed.startsWith("|")) {
      flushParagraph();
      flushList();
      table.push(trimmed);
      continue;
    }
    flushTable();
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
  flushTable();
  return out;
}

/** Teks polos untuk tombol Salin (tanpa sintaks Markdown). */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2")
    .trim();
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

const DEEP_THINKING_LABEL = "Menganalisis lebih mendalam…";
const THINKING_LABEL: Record<ConciergePageKind, string> = {
  home: "Menyiapkan rekomendasi…",
  harga: "Menghitung estimasi…",
  "konsep-web": "Merumuskan konsep…",
};

const TEXTAREA_MAX_HEIGHT = 96; // 4 baris × 24px

const MODE_OPTIONS: { value: ConciergeMode; label: string; description: string }[] = [
  { value: "fast", label: "Cepat", description: "Jawaban ringkas dalam hitungan detik." },
  {
    value: "deep",
    label: "Analisis Mendalam",
    description: "Dipikirkan lebih lama, lebih rinci, dengan ringkasan analisis.",
  },
];

function ModeIcon({ mode, className = "" }: { mode: ConciergeMode; className?: string }) {
  return mode === "deep" ? (
    <Brain className={className} strokeWidth={1.9} />
  ) : (
    <Zap className={className} strokeWidth={1.9} />
  );
}

/** Pesan galat dikte suara yang dapat ditindaklanjuti pengunjung. */
function speechErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Izin mikrofon untuk situs ini diblokir. Buka pengaturan situs (ikon di kiri bilah alamat), izinkan Mikrofon, lalu coba lagi.";
    case "no-speech":
      return "Suara tidak terdeteksi. Pastikan mikrofon yang benar aktif, lalu bicara segera setelah ikon mikrofon menyala.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.";
    case "network":
      return "Layanan dikte browser tidak terhubung. Periksa koneksi internet, lalu coba lagi.";
    case "language-not-supported":
      return "Dikte Bahasa Indonesia belum didukung di browser ini.";
    default:
      return "Dikte suara gagal. Coba lagi, atau ketik pertanyaan Anda.";
  }
}

/** Detik berjalan sejak `since` (status mode Analisis Mendalam). */
function ElapsedSeconds({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return <span className="tabular-nums">{Math.max(0, Math.round((now - since) / 1000))} dtk</span>;
}

/** Panel lipat "Lihat ringkasan analisis" di atas jawaban mode Analisis Mendalam. */
function AnalysisPanel({ points }: { points: string[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div data-concierge-analysis="" className="mb-3 rounded-xl border border-[#E2EAE6] bg-[#F8FAF9]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold text-[#4A5D57] hover:text-[#18221F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
      >
        <Brain className="h-3.5 w-3.5 shrink-0 text-[#0F4C3A]" strokeWidth={2} />
        <span className="flex-1">{open ? "Sembunyikan ringkasan analisis" : "Lihat ringkasan analisis"}</span>
        <span className="text-[11px] font-medium tabular-nums">{points.length} poin</span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2} />
      </button>
      {open && (
        <ol id={id} className="space-y-1.5 px-3 pb-3 pt-0.5 text-[13px] leading-snug text-[#18221F] kk-concierge-fade">
          {points.map((point, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
              <span>{point}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4A5D57] hover:bg-[#F1F5F3] hover:text-[#18221F] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30";

// ─────────────────────────────────────────────────────────────────────────────
// Komponen utama
// ─────────────────────────────────────────────────────────────────────────────

export function KaryaKitaConcierge() {
  const pathname = useSitePathname();
  const currentPath = sanitizeConciergePath(pathname ?? "/");
  const welcome = getConciergeWelcome(currentPath);
  const kind: ConciergePageKind = welcome.kind;
  const pageLabel = getConciergePageLabel(currentPath);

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
  // Mode Fokus (desktop): panel melebar ke tengah layar.
  const [expandedState, setExpanded] = useState(false);
  const expanded = expandedState && !isMobile;

  // Obrolan aktif: id + pesan dari sessionStorage (dibaca sekali saat mount di klien).
  const [initialSession] = useState(() =>
    typeof window === "undefined" ? { id: makeId(), messages: [] as UiMessage[] } : loadSession()
  );
  const [conversationId, setConversationId] = useState(initialSession.id);
  const [messages, setMessages] = useState<UiMessage[]>(initialSession.messages);
  const [mode, setModeState] = useState<ConciergeMode>(() =>
    typeof window === "undefined" ? "fast" : readStoredMode()
  );
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [view, setView] = useState<"chat" | "history">("chat");
  const [history, setHistory] = useState<StoredConversation[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [streamStartedAt, setStreamStartedAt] = useState(0);
  const [streamMode, setStreamMode] = useState<ConciergeMode>("fast");
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stopRequestedRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);
  const speechNoteTimerRef = useRef<number | undefined>(undefined);
  const modeMenuRef = useRef<HTMLDivElement>(null);

  const keyboardBox = useKeyboardViewport(open && isMobile);
  const speechSupported = useSpeechSupported();

  // Penanda (analisis / pertanyaan lanjutan) tidak pernah tampil mentah selama streaming.
  const streamingParsed = parseStreamingAssistant(streamingText);
  const streamingAnalysis = streamingParsed.analysis;
  const smoothText = useSmoothReveal(streamingParsed.body, isStreaming);
  const isThinking = isStreaming && smoothText.length === 0 && streamingAnalysis.length === 0;

  const hiddenOnMobile = kind === "konsep-web";
  const pricingBarVisible = usePricingBarVisible(kind === "harga");

  // ── Simpan obrolan aktif (sessionStorage) & riwayat perangkat (localStorage) ─
  useEffect(() => {
    const persisted = toStoredMessages(messages);
    try {
      if (persisted.length) {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: conversationId, messages: persisted }));
      } else {
        window.sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      /* storage penuh / diblokir — abaikan */
    }
    upsertHistory(conversationId, persisted);
  }, [messages, conversationId]);

  // ── Tinggi textarea mengikuti isi (maks. 4 baris) ──────────────────────────
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
  }, [input, open]);

  // ── Fokus awal ke input saat panel dibuka ──────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [open]);

  const closePanel = useCallback(() => {
    setOpen(false);
    setExpanded(false);
  }, [setOpen]);

  // ── Escape: keluar dari Mode Fokus dulu, lalu menutup panel ────────────────
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modeMenuOpen) setModeMenuOpen(false);
      else if (view === "history") setView("chat");
      else if (expanded) setExpanded(false);
      else closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, expanded, closePanel, modeMenuOpen, view]);

  // ── Menu mode: tutup saat klik di luar ─────────────────────────────────────
  useEffect(() => {
    if (!modeMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (modeMenuRef.current?.contains(e.target as Node)) return;
      setModeMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [modeMenuOpen]);

  // ── Kunci scroll halaman saat layar penuh (HP) atau Mode Fokus (desktop) ───
  const lockScroll = open && (isMobile || expanded);
  useEffect(() => {
    if (!lockScroll) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lockScroll]);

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
  }, [open, messages, smoothText, isThinking]);

  // ── Hentikan dikte saat panel ditutup; bersihkan saat unmount ──────────────
  useEffect(() => {
    if (open) return;
    recognitionRef.current?.abort();
  }, [open]);
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recognitionRef.current?.abort();
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(speechNoteTimerRef.current);
    };
  }, []);

  /** Ganti obrolan aktif (baru / dari riwayat). Obrolan sebelumnya tetap ada di riwayat. */
  const switchConversation = useCallback((id: string, next: UiMessage[]) => {
    abortRef.current?.abort();
    abortRef.current = null;
    recognitionRef.current?.abort();
    setConversationId(id);
    setMessages(next);
    setStreamingText("");
    setIsStreaming(false);
    setEditingId(null);
    setInput("");
    setView("chat");
    setConfirmClear(false);
    window.setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 30);
  }, []);

  const resetChat = useCallback(() => switchConversation(makeId(), []), [switchConversation]);

  const openHistory = useCallback(() => {
    setHistory(readHistory());
    setConfirmClear(false);
    setModeMenuOpen(false);
    setView((v) => (v === "history" ? "chat" : "history"));
  }, []);

  const openConversation = useCallback(
    (c: StoredConversation) => switchConversation(c.id, normalizeStoredMessages(c.messages)),
    [switchConversation]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      const next = readHistory().filter((c) => c.id !== id);
      writeHistory(next);
      setHistory(next);
      if (id === conversationId) {
        setConversationId(makeId());
        setMessages([]);
      }
    },
    [conversationId]
  );

  const clearHistory = useCallback(() => {
    writeHistory([]);
    setHistory([]);
    setConfirmClear(false);
    setConversationId(makeId());
    setMessages([]);
  }, []);

  const chooseMode = useCallback((next: ConciergeMode) => {
    setModeState(next);
    setModeMenuOpen(false);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      /* abaikan */
    }
    textareaRef.current?.focus({ preventScroll: true });
  }, []);

  const stopStreaming = useCallback(() => {
    stopRequestedRef.current = true;
    abortRef.current?.abort();
  }, []);

  // ── Kirim pesan & streaming ────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (raw: string, editFromId?: string | null) => {
      const text = raw.trim().slice(0, CONCIERGE_MAX_MESSAGE_LENGTH);
      if (!text || isStreaming) return;
      recognitionRef.current?.stop();

      // Mengedit pertanyaan: percakapan sejak pertanyaan itu diganti dengan jawaban baru.
      const editIndex = editFromId ? messages.findIndex((m) => m.id === editFromId) : -1;
      const base = editIndex >= 0 ? messages.slice(0, editIndex) : messages;

      const userMsg: UiMessage = { id: makeId(), role: "user", content: text };
      const historyForApi = [
        ...base
          .filter((m) => !m.error)
          .map(({ role, content, followUp, analysis }) => ({
            role,
            content: role === "assistant" ? composeConciergeHistoryContent(content, followUp, analysis) : content,
          })),
        { role: "user" as const, content: text },
      ].slice(-CONCIERGE_MAX_HISTORY);

      const requestMode = mode;
      setMessages([...base, userMsg]);
      setEditingId(null);
      setInput("");
      setIsStreaming(true);
      setStreamingText("");
      setStreamStartedAt(Date.now());
      setStreamMode(requestMode);
      setModeMenuOpen(false);

      const controller = new AbortController();
      abortRef.current = controller;
      stopRequestedRef.current = false;

      let acc = "";
      let notice: string | null = null;
      let stopped = false;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: historyForApi, currentPath, mode: requestMode }),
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
          // Reset / unmount → buang. Tombol Stop → simpan jawaban yang sudah tertulis.
          if (!stopRequestedRef.current) return;
          stopped = true;
        } else if (!acc) {
          notice =
            "Koneksi ke asisten terputus. Periksa jaringan Anda lalu coba lagi, atau lanjut ke tim via WhatsApp.";
        }
      } finally {
        abortRef.current = null;
        stopRequestedRef.current = false;
      }

      // Pisahkan ringkasan analisis & pertanyaan lanjutan, lalu rapikan markup yang menggantung.
      const analysisSplit = splitConciergeAnalysis(acc);
      const analysis = analysisSplit.analysis;
      const split = splitConciergeFollowUp(analysisSplit.body);
      let finalText = finalizeConciergeAssistantText(split.body);
      let followUp = stopped ? null : split.followUp;
      if (!finalText && followUp) {
        finalText = followUp.question;
        followUp = null;
      }
      setMessages((prev) => {
        const next = [...prev];
        if (finalText) {
          const reply: UiMessage = { id: makeId(), role: "assistant", content: finalText, followUp };
          if (analysis.length) reply.analysis = analysis;
          if (requestMode === "deep") reply.mode = "deep";
          next.push(reply);
        }
        if (notice) {
          next.push({ id: makeId(), role: "assistant", content: notice, error: true });
        }
        if (!finalText && !notice && !stopped) {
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
    [messages, isStreaming, currentPath, mode]
  );

  // ── Edit pertanyaan ────────────────────────────────────────────────────────
  const startEdit = useCallback((msg: UiMessage) => {
    setEditingId(msg.id);
    setInput(msg.content);
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }, 30);
  }, []);
  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setInput("");
  }, []);

  // ── Salin jawaban ──────────────────────────────────────────────────────────
  const copyMessage = useCallback(async (msg: UiMessage) => {
    const plain = [toPlainText(msg.content), msg.followUp?.question].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(plain);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = plain;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* abaikan */
      }
      ta.remove();
    }
    setCopiedId(msg.id);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
  }, []);

  // ── Dikte suara (Web Speech API) ───────────────────────────────────────────
  const toggleDictation = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }
    const Ctor = getSpeechRecognition();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "id-ID";
    rec.interimResults = true;
    rec.continuous = false;
    const base = input.trim() ? `${input.trim()} ` : "";
    let heardAnything = false;
    let failed = false;
    const showNote = (text: string) => {
      setSpeechNote(text);
      window.clearTimeout(speechNoteTimerRef.current);
      speechNoteTimerRef.current = window.setTimeout(() => setSpeechNote(null), 8000);
    };
    rec.onresult = (event) => {
      let heard = "";
      for (let i = 0; i < event.results.length; i++) heard += event.results[i][0]?.transcript ?? "";
      if (heard.trim()) heardAnything = true;
      setInput(`${base}${heard}`.slice(0, CONCIERGE_MAX_MESSAGE_LENGTH));
    };
    rec.onerror = (event) => {
      const code = (event as unknown as { error?: string })?.error ?? "unknown";
      if (code === "aborted") return; // dihentikan sengaja
      failed = true;
      console.warn("[Dikte suara] gagal:", code);
      showNote(speechErrorMessage(code));
    };
    rec.onend = () => {
      recognitionRef.current = null;
      setListening(false);
      if (!heardAnything && !failed) showNote(speechErrorMessage("no-speech"));
    };
    recognitionRef.current = rec;
    setSpeechNote(null);
    setListening(true);
    try {
      rec.start();
    } catch (err) {
      recognitionRef.current = null;
      setListening(false);
      console.warn("[Dikte suara] tidak bisa dimulai:", err);
      showNote(speechErrorMessage("start"));
    }
  }, [input]);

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
  const lastUserId = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") return messages[i].id;
    }
    return null;
  })();

  // Posisi trigger: selaras dengan navbar ponsel (bottom-3) & bar ringkasan /harga.
  const triggerPosition = pricingBarVisible
    ? "right-3 bottom-[160px] md:right-6 md:bottom-6"
    : "right-3 bottom-[78px] md:right-6 md:bottom-6";
  const triggerVisibility = open ? "hidden" : hiddenOnMobile ? "hidden md:inline-flex" : "inline-flex";

  // Kolom baca selebar nyaman; di Mode Fokus tetap terpusat.
  const column = "mx-auto w-full max-w-[680px]";

  // ── Header ─────────────────────────────────────────────────────────────────
  const header = (
    <div className="shrink-0 border-b border-[#E2EAE6] bg-white">
      <div className="flex items-center gap-2.5 px-4 h-[60px]">
        <ConciergeMark size={30} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold tracking-tight text-[#18221F] leading-tight truncate">
            KaryaKita AI Concierge
          </p>
          <span
            data-concierge-context=""
            className="mt-1 inline-flex max-w-full items-center gap-1.5 h-5 px-2 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#4A5D57] leading-none"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309]" />
            <span className="truncate">Konteks: {pageLabel}</span>
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={openHistory}
            aria-label="Riwayat obrolan"
            title="Riwayat obrolan"
            aria-pressed={view === "history"}
            className={`${iconButton} ${view === "history" ? "bg-[#E8F2EE] text-[#0F4C3A]" : ""}`}
          >
            <History className="w-[17px] h-[17px]" strokeWidth={1.9} />
          </button>
          <button type="button" onClick={resetChat} aria-label="Obrolan baru" title="Obrolan baru" className={iconButton}>
            <SquarePen className="w-[17px] h-[17px]" strokeWidth={1.9} />
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? "Perkecil ke panel samping" : "Perluas ke Mode Fokus"}
              title={expanded ? "Perkecil" : "Perluas"}
              aria-pressed={expanded}
              className={iconButton}
            >
              {expanded ? (
                <Minimize2 className="w-[17px] h-[17px]" strokeWidth={1.9} />
              ) : (
                <Maximize2 className="w-[17px] h-[17px]" strokeWidth={1.9} />
              )}
            </button>
          )}
          <button type="button" onClick={closePanel} aria-label="Tutup KaryaKita AI Concierge" className={iconButton}>
            <X className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </div>
  );

  // ── Pesan pengunjung ───────────────────────────────────────────────────────
  const renderUserMessage = (msg: UiMessage) => {
    const isEditing = editingId === msg.id;
    const isLastUser = msg.id === lastUserId;
    return (
      <div key={msg.id} data-concierge-message="user" className="group flex items-start justify-end gap-1">
        <button
          type="button"
          onClick={() => startEdit(msg)}
          disabled={isStreaming}
          aria-label="Edit pertanyaan ini"
          title="Edit & kirim ulang"
          className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4A5D57] hover:bg-[#F1F5F3] hover:text-[#18221F] transition-[opacity,background-color] cursor-pointer disabled:cursor-not-allowed disabled:opacity-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
            isLastUser ? "opacity-100 md:opacity-0" : "opacity-0 pointer-events-none md:pointer-events-auto"
          } md:group-hover:opacity-100`}
        >
          <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
        <div
          className={`max-w-[82%] rounded-2xl rounded-tr-sm bg-[#E8F2EE] px-4 py-2.5 text-[14.5px] leading-relaxed text-[#18221F] whitespace-pre-wrap [overflow-wrap:anywhere] transition-shadow ${
            isEditing ? "ring-2 ring-[#B45309]/40" : ""
          }`}
        >
          {msg.content}
        </div>
      </div>
    );
  };

  // ── Respons AI (tanpa gelembung) ───────────────────────────────────────────
  const renderAssistantMessage = (msg: UiMessage) => {
    const isLast = msg.id === lastAssistantId && !isStreaming;
    const options = msg.followUp?.options ?? [];
    const hasWaOption = options.some((o) => /whatsapp/i.test(o));
    const packages = isLast && !msg.error ? getConciergeMentionedPackages(msg.content) : [];
    const showHandoffCard = isLast && hasUserMessage && !hasWaOption && packages.length > 0;
    const showMiniWa = isLast && hasUserMessage && !hasWaOption && !showHandoffCard;
    const links = isLast ? extractInternalLinks(msg.content) : [];

    return (
      <div key={msg.id} data-concierge-message="assistant" className="group flex items-start gap-3">
        <ConciergeMark size={24} className="mt-[3px]" />
        <div className="min-w-0 flex-1">
          {!msg.error && msg.analysis && msg.analysis.length > 0 && <AnalysisPanel points={msg.analysis} />}
          {msg.error ? (
            <div
              data-concierge-text=""
              className="rounded-2xl bg-[#B45309]/[0.07] border border-[#B45309]/20 px-3.5 py-2.5 text-[14px] leading-relaxed text-[#7A3B07]"
            >
              {msg.content}
            </div>
          ) : (
            <div
              data-concierge-text=""
              className="text-[14.5px] leading-[1.7] text-[#18221F] [overflow-wrap:anywhere] [font-variant-numeric:tabular-nums]"
            >
              {renderMarkdown(msg.content, isMobile ? closePanel : undefined)}
            </div>
          )}

          {msg.followUp?.question && !msg.error && (
            <p
              data-concierge-followup=""
              className="mt-3 text-[14.5px] leading-relaxed font-semibold text-[#0F4C3A]"
            >
              {msg.followUp.question}
            </p>
          )}

          {isLast && options.length > 0 && (
            <div role="group" aria-label="Pilihan jawaban cepat" className="mt-2.5 flex flex-wrap gap-2 kk-concierge-fade">
              {options.map((option) =>
                /whatsapp/i.test(option) ? (
                  <a
                    key={option}
                    data-concierge-option=""
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] px-4 py-2 text-[13px] font-semibold leading-snug text-white transition-colors apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 focus-visible:ring-offset-2"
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
                    className="rounded-full bg-white border border-[#E2EAE6] hover:border-[#0F4C3A]/35 hover:bg-[#F1F5F3] px-4 py-2 text-left text-[13px] font-medium leading-snug text-[#0F4C3A] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                  >
                    {option}
                  </button>
                )
              )}
            </div>
          )}

          {showHandoffCard && (
            <div
              data-concierge-handoff=""
              className="mt-3.5 rounded-2xl border border-[#E2EAE6] bg-[#F8FAF9] p-4 kk-concierge-fade"
            >
              <p className="font-display text-[14px] font-bold tracking-tight text-[#18221F]">
                Siap lanjut dengan tim KaryaKita?
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#4A5D57]">
                Ringkasan kebutuhan & paket di bawah ikut terkirim otomatis.
              </p>
              <ul className="mt-3 space-y-1.5">
                {packages.slice(0, 3).map((p) => (
                  <li key={p.name} className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="min-w-0 truncate text-[#18221F]">{p.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-[#0F4C3A]">{p.priceLine}</span>
                  </li>
                ))}
              </ul>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Lanjut Konsultasi via WhatsApp dengan ringkasan percakapan"
                className="mt-3.5 inline-flex w-full items-center justify-center gap-2 h-11 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-[13.5px] font-semibold text-white transition-colors apple-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 focus-visible:ring-offset-2"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={2} />
                Lanjut Konsultasi via WhatsApp
              </a>
            </div>
          )}

          {!msg.error && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void copyMessage(msg)}
                aria-label={copiedId === msg.id ? "Jawaban tersalin" : "Salin jawaban"}
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full text-[12px] font-medium text-[#4A5D57] hover:bg-[#F1F5F3] hover:text-[#18221F] transition-[opacity,background-color,color] cursor-pointer focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
                  isLast || copiedId === msg.id ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                }`}
              >
                {copiedId === msg.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0F4C3A] kk-concierge-fade" strokeWidth={2.4} />
                    <span className="text-[#0F4C3A]">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.9} />
                    Salin
                  </>
                )}
              </button>
              {msg.mode === "deep" && (
                <span
                  data-concierge-deep-badge=""
                  className="inline-flex items-center gap-1 h-6 px-2 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#4A5D57]"
                >
                  <Brain className="w-3 h-3 text-[#0F4C3A]" strokeWidth={2} />
                  Analisis Mendalam
                </span>
              )}
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={isMobile ? closePanel : undefined}
                  className="inline-flex items-center h-8 px-3 rounded-full border border-[#E2EAE6] text-[12px] font-semibold text-[#0F4C3A] hover:bg-[#F1F5F3] transition-colors apple-press"
                >
                  {link.label}
                </Link>
              ))}
              {showMiniWa && (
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
      </div>
    );
  };

  // ── Kanvas percakapan ──────────────────────────────────────────────────────
  const conversation = (
    <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain soft-scroll bg-white">
      <div
        role="log"
        aria-live="polite"
        aria-label="Percakapan dengan KaryaKita AI Concierge"
        className={`${column} px-4 md:px-5 pt-5 pb-4 space-y-5`}
      >
        {messages.length === 0 && !isStreaming ? (
          /* Sapaan sadar-halaman + quick suggestion chips */
          <div className="flex flex-col gap-4 pt-2 kk-concierge-fade">
            <ConciergeMark size={40} />
            <div>
              <p className="font-display text-[19px] font-bold tracking-tight leading-snug text-[#18221F]">
                {welcome.greeting}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4A5D57]">
                Tanyakan paket, estimasi biaya, atau konsep web — jawaban menyesuaikan halaman {pageLabel}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Saran pertanyaan">
              {welcome.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendMessage(chip)}
                  className="rounded-full bg-white border border-[#E2EAE6] hover:border-[#0F4C3A]/35 hover:bg-[#F1F5F3] px-4 py-2 text-left text-[13px] font-medium leading-snug text-[#0F4C3A] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (msg.role === "user" ? renderUserMessage(msg) : renderAssistantMessage(msg)))
        )}

        {/* Berpikir: emblem K berdenyut + status singkat */}
        {isThinking && (
          <div className="flex items-center gap-3" role="status" aria-label="Asisten sedang menyiapkan jawaban">
            <span className="kk-concierge-live inline-flex rounded-lg">
              <ConciergeMark size={24} />
            </span>
            <span className="kk-concierge-shimmer text-[13.5px] font-medium">
              {streamMode === "deep" ? DEEP_THINKING_LABEL : THINKING_LABEL[kind]}
            </span>
            {streamMode === "deep" && streamStartedAt > 0 && (
              <span className="text-[12px] text-[#4A5D57]">
                <ElapsedSeconds since={streamStartedAt} />
              </span>
            )}
          </div>
        )}

        {/* Jawaban yang sedang mengalir (bertahap & mulus) */}
        {isStreaming && (smoothText.length > 0 || streamingAnalysis.length > 0) && (
          <div data-concierge-message="streaming" className="flex items-start gap-3">
            <span className="kk-concierge-live mt-[3px] inline-flex rounded-lg">
              <ConciergeMark size={24} />
            </span>
            <div className="min-w-0 flex-1">
              {streamingAnalysis.length > 0 && <AnalysisPanel points={streamingAnalysis} />}
              {smoothText.length > 0 ? (
                <div className="text-[14.5px] leading-[1.7] text-[#18221F] [overflow-wrap:anywhere] [font-variant-numeric:tabular-nums]">
                  {renderMarkdown(smoothText, isMobile ? closePanel : undefined)}
                </div>
              ) : (
                <span className="kk-concierge-shimmer text-[13.5px] font-medium">Menyusun jawaban…</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ── Bilah input kapsul ─────────────────────────────────────────────────────
  const composer = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void sendMessage(input, editingId);
      }}
      className="shrink-0 bg-white px-3 md:px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] md:pb-3"
    >
      <div className={column}>
        {editingId && (
          <div className="flex items-center justify-between gap-2 px-3 pb-1.5 text-[12px] kk-concierge-fade">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
              <Pencil className="w-3 h-3" strokeWidth={2.2} />
              Mengedit pertanyaan
            </span>
            <button
              type="button"
              onClick={cancelEdit}
              className="font-semibold text-[#4A5D57] hover:text-[#18221F] cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
            >
              Batal
            </button>
          </div>
        )}
        <div className="relative rounded-[28px] bg-[#F1F5F3] px-3 pt-2 pb-1.5 border border-transparent focus-within:border-[#0F4C3A]/40 focus-within:bg-white transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void sendMessage(input, editingId);
              } else if (e.key === "Escape" && editingId) {
                e.stopPropagation();
                cancelEdit();
              }
            }}
            rows={1}
            maxLength={CONCIERGE_MAX_MESSAGE_LENGTH}
            placeholder="Tanyakan paket, estimasi biaya, atau konsep web Anda…"
            aria-label="Tulis pesan untuk KaryaKita AI Concierge"
            className="block w-full resize-none bg-transparent outline-none text-[14.5px] leading-6 text-[#18221F] placeholder:text-[#4A5D57]/70 py-1 px-1 max-h-[96px] soft-scroll"
          />
          <div className="mt-1 flex items-center gap-1">
            {/* Pemilih mode jawaban */}
            <div ref={modeMenuRef} className="relative">
              <button
                type="button"
                data-concierge-mode-toggle=""
                onClick={() => setModeMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={modeMenuOpen}
                aria-label={`Mode jawaban: ${mode === "deep" ? "Analisis Mendalam" : "Cepat"}`}
                className={`inline-flex items-center gap-1.5 h-8 pl-2.5 pr-2 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
                  mode === "deep"
                    ? "bg-[#0F4C3A]/[0.08] text-[#0F4C3A] hover:bg-[#0F4C3A]/[0.12]"
                    : "text-[#4A5D57] hover:bg-black/[0.05] hover:text-[#18221F]"
                }`}
              >
                <ModeIcon mode={mode} className="w-3.5 h-3.5" />
                {mode === "deep" ? "Analisis Mendalam" : "Cepat"}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${modeMenuOpen ? "rotate-180" : ""}`}
                  strokeWidth={2}
                />
              </button>
              {modeMenuOpen && (
                <div
                  role="menu"
                  aria-label="Pilih mode jawaban"
                  className="absolute bottom-full left-0 z-10 mb-2 w-[272px] max-w-[calc(100vw-48px)] rounded-2xl border border-[#E2EAE6] bg-white p-1.5 shadow-[0_16px_40px_rgba(15,76,58,0.16)] kk-concierge-fade"
                >
                  {MODE_OPTIONS.map((option) => {
                    const active = option.value === mode;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        data-concierge-mode-option={option.value}
                        onClick={() => chooseMode(option.value)}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
                          active ? "bg-[#E8F2EE]" : "hover:bg-[#F1F5F3]"
                        }`}
                      >
                        <ModeIcon mode={option.value} className="mt-0.5 w-4 h-4 shrink-0 text-[#0F4C3A]" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold text-[#18221F]">{option.label}</span>
                          <span className="block text-[12px] leading-snug text-[#4A5D57]">{option.description}</span>
                        </span>
                        {active && <Check className="mt-0.5 w-4 h-4 shrink-0 text-[#0F4C3A]" strokeWidth={2.4} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <span className="flex-1" />
            {speechSupported && (
              <button
                type="button"
                onClick={toggleDictation}
                aria-label={listening ? "Hentikan dikte suara" : "Dikte suara"}
                aria-pressed={listening}
                title={listening ? "Hentikan dikte" : "Dikte suara"}
                className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 ${
                  listening ? "bg-[#B45309]/10 text-[#B45309]" : "text-[#4A5D57] hover:bg-black/[0.05] hover:text-[#18221F]"
                }`}
              >
                {listening && (
                  <span aria-hidden="true" className="kk-concierge-ping absolute inset-1.5 rounded-full bg-[#B45309]/25" />
                )}
                <Mic className="relative w-[18px] h-[18px]" strokeWidth={1.9} />
              </button>
            )}
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                aria-label="Hentikan jawaban"
                title="Hentikan jawaban"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F4C3A] text-white hover:bg-[#0A382A] transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
              >
                <Square className="w-3.5 h-3.5 fill-current" strokeWidth={0} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Kirim pesan"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F4C3A] text-white hover:bg-[#0A382A] disabled:opacity-35 disabled:cursor-not-allowed transition-all apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
              >
                <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>
        <p
          aria-live="polite"
          data-concierge-composer-note=""
          className={`mt-1.5 px-2 text-center text-[10.5px] leading-snug ${
            listening || speechNote ? "text-[#B45309] font-medium" : "text-[#4A5D57]"
          }`}
        >
          {listening
            ? "Mendengarkan… silakan bicara. Ketuk mikrofon lagi untuk berhenti."
            : speechNote ?? "KaryaKita AI dapat membantu estimasi awal · Keputusan final dikonfirmasi via WhatsApp Bisnis"}
          {!listening && !speechNote && input.length >= 320 && (
            <span className="ml-1.5 tabular-nums">
              ({input.length}/{CONCIERGE_MAX_MESSAGE_LENGTH})
            </span>
          )}
        </p>
      </div>
    </form>
  );

  // ── Riwayat obrolan (tersimpan di perangkat) ───────────────────────────────
  const historyGroups: { label: string; items: StoredConversation[] }[] = [];
  for (const c of history) {
    const label = historyGroupLabel(c.updatedAt);
    const group = historyGroups.find((g) => g.label === label);
    if (group) group.items.push(c);
    else historyGroups.push({ label, items: [c] });
  }

  const historyView = (
    <div data-concierge-history="" className="flex-1 min-h-0 overflow-y-auto overscroll-contain soft-scroll bg-white">
      <div className={`${column} px-4 md:px-5 pt-5 pb-6 kk-concierge-fade`}>
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-[17px] font-bold tracking-tight text-[#18221F]">Riwayat obrolan</p>
          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#0F4C3A] hover:bg-[#0A382A] text-[12.5px] font-semibold text-white transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30 focus-visible:ring-offset-2"
          >
            <SquarePen className="w-3.5 h-3.5" strokeWidth={2} />
            Obrolan baru
          </button>
        </div>
        <p className="mt-1 text-[12px] leading-snug text-[#4A5D57]">
          Tersimpan hanya di browser perangkat ini · maksimal {MAX_HISTORY_CONVERSATIONS} obrolan terakhir.
        </p>

        {history.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F1F5F3] text-[#0F4C3A]">
              <History className="w-5 h-5" strokeWidth={1.9} />
            </span>
            <p className="mt-3 text-[13.5px] font-semibold text-[#18221F]">Belum ada riwayat</p>
            <p className="mt-1 max-w-[260px] text-[12.5px] leading-relaxed text-[#4A5D57]">
              Obrolan Anda dengan KaryaKita AI Concierge akan muncul di sini.
            </p>
          </div>
        ) : (
          <>
            {historyGroups.map((group) => (
              <section key={group.label} className="mt-5">
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4A5D57]">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((c) => {
                    const active = c.id === conversationId;
                    const count = c.messages.length;
                    return (
                      <li
                        key={c.id}
                        data-concierge-history-item=""
                        className={`group flex items-center gap-1 rounded-xl transition-colors ${
                          active ? "bg-[#E8F2EE]" : "hover:bg-[#F1F5F3]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => openConversation(c)}
                          aria-current={active ? "true" : undefined}
                          className="min-w-0 flex-1 rounded-xl px-3 py-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                        >
                          <span className="block truncate text-[13.5px] font-medium text-[#18221F]">{c.title}</span>
                          <span className="mt-0.5 block text-[11.5px] text-[#4A5D57] tabular-nums">
                            {formatHistoryTime(c.updatedAt)} · {count} pesan{active ? " · sedang dibuka" : ""}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteConversation(c.id)}
                          aria-label={`Hapus obrolan: ${c.title}`}
                          title="Hapus obrolan"
                          className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4A5D57] hover:bg-white hover:text-[#B45309] transition-[opacity,color,background-color] cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.9} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <div className="mt-7 flex justify-center border-t border-[#E2EAE6] pt-4">
              {confirmClear ? (
                <div className="flex flex-wrap items-center justify-center gap-2 text-[12.5px] kk-concierge-fade">
                  <span className="text-[#18221F]">Hapus semua riwayat di perangkat ini?</span>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="h-8 px-3 rounded-full bg-[#B45309] hover:bg-[#92400E] font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/40"
                  >
                    Ya, hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-8 px-3 rounded-full border border-[#E2EAE6] font-semibold text-[#4A5D57] hover:bg-[#F1F5F3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-semibold text-[#4A5D57] hover:bg-[#F1F5F3] hover:text-[#B45309] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.9} />
                  Hapus semua riwayat
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );

  const panelContent = (
    <>
      {header}
      {view === "history" ? (
        historyView
      ) : (
        <>
          {conversation}
          {composer}
        </>
      )}
    </>
  );

  // Lebar & posisi desktop: Side Drawer kanan ↔ Mode Fokus terpusat (transisi mulus, tanpa layout shift).
  const focusWidth = "min(780px, calc(100vw - 48px))";
  const desktopStyle: React.CSSProperties = {
    height: "calc(100dvh - 24px)",
    width: expanded ? focusWidth : "min(440px, 92vw)",
    right: expanded ? `calc((100vw - ${focusWidth}) / 2)` : "12px",
  };

  return (
    <>
      {/* Floating launcher — ikon K KaryaKita + titik aktif amber */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        aria-label={open ? "Tutup KaryaKita AI Concierge" : "Tanya KaryaKita — buka KaryaKita AI Concierge"}
        className={`fixed z-[58] ${triggerPosition} ${triggerVisibility} items-center gap-2 h-12 pl-2 pr-4 rounded-full bg-white/90 backdrop-blur-xl border border-[#E2EAE6] shadow-[0_8px_28px_rgba(15,76,58,0.14),0_1px_2px_rgba(15,76,58,0.06)] text-[13.5px] font-semibold tracking-tight text-[#0F4C3A] hover:bg-white transition-colors apple-press cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A]/30`}
      >
        <span className="relative inline-flex">
          <ConciergeMark size={32} />
          <span
            aria-hidden="true"
            className="kk-concierge-ping absolute h-1 w-1 rounded-full bg-[#B45309]"
            style={{ left: 24, top: 4.5 }}
          />
        </span>
        <span className="whitespace-nowrap">Tanya KaryaKita</span>
      </button>

      {open && isMobile && (
        <div
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="KaryaKita AI Concierge"
          className="md:hidden fixed inset-x-0 z-[80] flex flex-col bg-white pt-[env(safe-area-inset-top)] overflow-hidden kk-concierge-sheet"
          style={
            keyboardBox ? { height: keyboardBox.height, top: keyboardBox.top } : { height: "100dvh", top: 0 }
          }
        >
          {panelContent}
        </div>
      )}

      {open && !isMobile && (
        <>
          {expanded && (
            <div
              aria-hidden="true"
              onClick={() => setExpanded(false)}
              className="hidden md:block fixed inset-0 z-[79] bg-[#0F2E24]/20 backdrop-blur-[2px] kk-concierge-fade"
            />
          )}
          <div
            id={panelId}
            role="dialog"
            aria-modal={expanded ? "true" : undefined}
            aria-label="KaryaKita AI Concierge"
            data-concierge-mode={expanded ? "focus" : "drawer"}
            className="hidden md:flex fixed top-3 z-[80] flex-col overflow-hidden rounded-3xl border border-[#E2EAE6] bg-white shadow-2xl transition-[right,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none kk-concierge-drawer"
            style={desktopStyle}
          >
            {panelContent}
          </div>
        </>
      )}
    </>
  );
}
