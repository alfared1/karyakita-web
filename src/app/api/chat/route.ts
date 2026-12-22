import { NextRequest } from "next/server";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import {
  CONCIERGE_MAX_HISTORY,
  CONCIERGE_MAX_MESSAGE_LENGTH,
  CONCIERGE_MAX_OUTPUT_TOKENS,
  buildConciergeFallbackReply,
  buildConciergeSystemPrompt,
  type ConciergeMode,
  finalizeConciergeAssistantText,
  looksIncompleteAssistantText,
  sanitizeConciergePath,
  trimToCleanBoundary,
  type ConciergeMessage,
} from "@/lib/concierge-context";

// Catatan: jangan menambah `export const runtime` — tidak kompatibel dengan
// nextConfig.cacheComponents di Next 16 (runtime default sudah Node.js).
export const maxDuration = 60;

// ─────────────────────────────────────────────────────────────────────────────
// Rate limiting ringan in-memory: maks. 20 permintaan per 10 menit per IP
// ─────────────────────────────────────────────────────────────────────────────

const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const chatRateMap = new Map<string, { count: number; firstSeen: number }>();

function checkChatRateLimit(ip: string): boolean {
  const now = Date.now();

  // Bersihkan entri kedaluwarsa secara berkala agar map tidak membengkak.
  if (chatRateMap.size > 5000) {
    for (const [key, rec] of chatRateMap.entries()) {
      if (now - rec.firstSeen > RATE_LIMIT_WINDOW_MS) chatRateMap.delete(key);
    }
  }

  const record = chatRateMap.get(ip);
  if (!record || now - record.firstSeen > RATE_LIMIT_WINDOW_MS) {
    chatRateMap.set(ip, { count: 1, firstSeen: now });
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) return false;
  record.count += 1;
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Validasi payload
// ─────────────────────────────────────────────────────────────────────────────

const HISTORY_CONTENT_MAX = 6000;

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  // Batas 400 karakter khusus pesan pengguna diperiksa terpisah di bawah,
  // karena riwayat jawaban asisten wajar lebih panjang.
  content: z.string().trim().min(1).max(HISTORY_CONTENT_MAX),
});

const payloadSchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
  currentPath: z.string().max(160).optional().default("/"),
  mode: z.enum(["fast", "deep"]).optional().default("fast"),
});

type SseEvent =
  | { type: "delta"; text: string }
  /** Ganti seluruh teks yang sudah tampil (dipotong ke kalimat utuh sebelum dilanjutkan model lain). */
  | { type: "replace"; text: string }
  | { type: "done"; model?: string }
  | { type: "fallback"; reason: "no-key" | "unavailable" }
  | { type: "error"; message: string };

function encodeSse(event: SseEvent): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
}

function sseResponse(stream: ReadableStream<Uint8Array>, status = 200): Response {
  return new Response(stream, {
    status,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

/** Mengirim satu balasan teks utuh sebagai potongan delta (fallback & error). */
function staticReplyStream(text: string, extra?: SseEvent): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const size = 24;
      for (let i = 0; i < text.length; i += size) {
        controller.enqueue(encodeSse({ type: "delta", text: text.slice(i, i + size) }));
      }
      controller.enqueue(encodeSse(extra ?? { type: "done" }));
      controller.close();
    },
  });
  return sseResponse(stream);
}

// ─────────────────────────────────────────────────────────────────────────────
// Model & konfigurasi
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rantai model: model utama (bisa diatur lewat CONCIERGE_MODEL), lalu cadangan
 * otomatis bila model utama sedang 503/404/deprecated/timeout.
 * Model "lite" dipilih lebih dulu karena lebih andal saat model flash penuh.
 * Catatan: GEMINI_MODEL milik .env dipakai bot WhatsApp dan bisa menunjuk model
 * lama yang sudah pensiun, jadi sengaja tidak diwarisi di sini.
 */
function getModelChain(): string[] {
  const preferred = process.env.CONCIERGE_MODEL?.trim();
  const chain = [
    preferred || "gemini-3.5-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.1-flash-lite",
  ];
  return [...new Set(chain.filter(Boolean))];
}

/** Batas waktu tunggu token pertama & total per model (ms). */
/**
 * Profil per mode jawaban.
 * - fast: jawaban ringkas, cepat (perilaku awal).
 * - deep: Gemini berpikir lebih dulu (thinking), jawaban lebih rinci → batas waktu lebih longgar.
 * Total anggaran tetap di bawah maxDuration (60 dtk).
 */
interface ModeProfile {
  firstTokenMs: number;
  totalMs: number;
  hedgeMs: number;
  budgetMs: number;
  maxOutputTokens: number;
  thinkingLevel?: ThinkingLevel;
}
const MODE_PROFILES: Record<ConciergeMode, ModeProfile> = {
  fast: { firstTokenMs: 12_000, totalMs: 45_000, hedgeMs: 4_000, budgetMs: 50_000, maxOutputTokens: CONCIERGE_MAX_OUTPUT_TOKENS },
  deep: {
    firstTokenMs: 28_000,
    totalMs: 48_000,
    hedgeMs: 9_000,
    budgetMs: 50_000,
    // Token berpikir ikut dihitung dalam batas keluaran.
    maxOutputTokens: 2_400,
    thinkingLevel: ThinkingLevel.MEDIUM,
  },
};

/** Ubah riwayat menjadi contents Gemini; gabungkan peran berurutan yang sama. */
function toGeminiContents(messages: ConciergeMessage[]) {
  const merged: { role: "user" | "model"; parts: { text: string }[] }[] = [];
  for (const m of messages) {
    const role = m.role === "assistant" ? "model" : "user";
    const last = merged[merged.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += `\n\n${m.content}`;
    } else {
      merged.push({ role, parts: [{ text: m.content }] });
    }
  }
  // Percakapan Gemini harus diawali giliran user.
  while (merged.length && merged[0].role !== "user") merged.shift();
  return merged;
}

type GeminiContent = { role: "user" | "model"; parts: { text: string }[] };

/** Satu panggilan non-stream untuk melengkapi jawaban yang terputus di tengah stream. */
async function tryNonStreamCompletion(
  ai: GoogleGenAI,
  model: string,
  baseContents: GeminiContent[],
  partialText: string,
  systemInstruction: string,
  signal: AbortSignal,
  timeoutMs: number
): Promise<string | null> {
  if (timeoutMs < 1_500) return null;
  const contents: GeminiContent[] = [
    ...baseContents,
    { role: "model", parts: [{ text: partialText }] },
    {
      role: "user",
      parts: [
        {
          text: "Lanjutkan dan SELESAIKAN jawaban Anda tepat dari kalimat terakhir di atas. Hanya tulis sisa yang belum tertulis; jangan mengulang. Pastikan setiap tautan Markdown [Label](/path) sudah lengkap sebelum berhenti.",
        },
      ],
    },
  ];

  try {
    const res = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.55,
        maxOutputTokens: Math.min(420, CONCIERGE_MAX_OUTPUT_TOKENS),
        abortSignal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
      },
    });
    const extra = res.text?.trim();
    if (!extra) return null;
    return extra;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type StreamChunk = { text?: string };
type FirstResult = { ok: true; text: string } | { ok: false; message: string; timedOut: boolean };

interface Attempt {
  model: string;
  /** Selesai saat token pertama tiba, atau saat percobaan gagal sebelum ada teks. */
  first: Promise<FirstResult>;
  /** Potongan berikutnya setelah token pertama. */
  next: () => Promise<IteratorResult<StreamChunk>>;
  abort: () => void;
  cleanup: () => void;
}

/** Mulai satu percobaan streaming ke satu model, dengan batas waktu token pertama & total. */
function startAttempt(
  ai: GoogleGenAI,
  model: string,
  contents: GeminiContent[],
  systemInstruction: string,
  signal: AbortSignal,
  remainingMs: number,
  profile: ModeProfile
): Attempt {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort);
  const firstTimer = setTimeout(() => controller.abort(), Math.min(profile.firstTokenMs, remainingMs));
  const totalTimer = setTimeout(() => controller.abort(), Math.min(profile.totalMs, remainingMs));
  let iterator: AsyncIterator<StreamChunk> | null = null;

  const first = (async (): Promise<FirstResult> => {
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.6,
          maxOutputTokens: profile.maxOutputTokens,
          ...(profile.thinkingLevel ? { thinkingConfig: { thinkingLevel: profile.thinkingLevel } } : {}),
          abortSignal: controller.signal,
        },
      });
      iterator = stream[Symbol.asyncIterator]();
      for (;;) {
        const chunk = await iterator.next();
        if (chunk.done) return { ok: false, message: "stream kosong", timedOut: false };
        if (chunk.value.text) {
          clearTimeout(firstTimer);
          return { ok: true, text: chunk.value.text };
        }
      }
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : String(err),
        timedOut: controller.signal.aborted && !signal.aborted,
      };
    }
  })();

  return {
    model,
    first,
    next: () => (iterator ? iterator.next() : Promise.resolve({ done: true, value: undefined })),
    abort: () => controller.abort(),
    cleanup: () => {
      clearTimeout(firstTimer);
      clearTimeout(totalTimer);
      signal.removeEventListener("abort", onAbort);
    },
  };
}

/** Panjang teks minimal agar dianggap cukup untuk ditampilkan tanpa kotak error. */
const MIN_USABLE_PARTIAL_CHARS = 96;

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/chat — streaming SSE
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // 1. Rate limit per IP
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  if (!checkChatRateLimit(ip)) {
    return Response.json(
      {
        success: false,
        error:
          "Terlalu banyak pesan dalam waktu singkat. Mohon tunggu beberapa menit sebelum bertanya lagi, atau lanjutkan ke tim via WhatsApp.",
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 2. Validasi payload
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { success: false, error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { success: false, error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Batas panjang pesan pengguna: maks. 400 karakter per pesan.
  const userTooLong = parsed.data.messages.some(
    (m) => m.role === "user" && m.content.length > CONCIERGE_MAX_MESSAGE_LENGTH
  );
  if (userTooLong) {
    return Response.json(
      {
        success: false,
        error: `Pesan terlalu panjang. Mohon ringkas maksimal ${CONCIERGE_MAX_MESSAGE_LENGTH} karakter per pesan.`,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const currentPath = sanitizeConciergePath(parsed.data.currentPath);
  const trimmedMessages: ConciergeMessage[] = parsed.data.messages
    .map((m) => ({ role: m.role, content: m.content }))
    .slice(-CONCIERGE_MAX_HISTORY);

  if (trimmedMessages[trimmedMessages.length - 1]?.role !== "user") {
    return Response.json(
      { success: false, error: "Pesan terakhir harus berasal dari pengguna." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 3. Tanpa API key → fallback informatif yang rapi (bukan 500)
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return staticReplyStream(buildConciergeFallbackReply("no-key"), {
      type: "fallback",
      reason: "no-key",
    });
  }

  // 4. Streaming dari Gemini dengan rantai fallback model
  // v1beta: alias seperti "gemini-flash-lite-latest" hanya tersedia di versi API ini (v1 → 404).
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  const contents = toGeminiContents(trimmedMessages);
  const mode: ConciergeMode = parsed.data.mode;
  const profile = MODE_PROFILES[mode];
  const systemInstruction = buildConciergeSystemPrompt(currentPath, mode);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let clientClosed = false;
      req.signal.addEventListener("abort", () => {
        clientClosed = true;
      });

      const send = (event: SseEvent) => {
        if (!clientClosed) {
          try {
            controller.enqueue(encodeSse(event));
          } catch {
            clientClosed = true;
          }
        }
      };

      // Dua putaran: gangguan Google (503 / "fetch failed") sering hanya beberapa detik.
      const chain = [...getModelChain(), ...getModelChain()];
      // Anggaran waktu total < maxDuration (60 dtk) agar fungsi tidak diputus platform.
      const deadline = Date.now() + profile.budgetMs;
      let emittedText = "";
      let completed = false;
      let nextModel = 0;

      // Bila sebagian jawaban sudah terkirim lalu stream putus, model berikutnya diminta
      // MELANJUTKAN dari kalimat terakhir (tanpa mengulang).
      const attemptContents = () =>
        emittedText
          ? [
              ...contents,
              { role: "model" as const, parts: [{ text: emittedText }] },
              {
                role: "user" as const,
                parts: [
                  {
                    text: "Lanjutkan jawaban Anda tepat dari kalimat terakhir yang sudah tertulis, tanpa mengulang bagian sebelumnya.",
                  },
                ],
              },
            ]
          : contents;

      // Mundurkan teks yang sudah tampil ke kalimat utuh terakhir sebelum dilanjutkan.
      const rewindToCleanBoundary = () => {
        const clean = trimToCleanBoundary(emittedText);
        if (clean !== emittedText) {
          emittedText = clean;
          send({ type: "replace", text: clean });
        }
      };

      const launch = () =>
        startAttempt(ai, chain[nextModel++], attemptContents(), systemInstruction, req.signal, deadline - Date.now(), profile);

      while (!completed && !clientClosed && nextModel < chain.length) {
        if (deadline - Date.now() < 2_000) {
          console.warn("[Concierge] Anggaran waktu habis sebelum mencoba model berikutnya.");
          break;
        }

        // Tahap 1 — tunggu token pertama. Bila model belum menjawab setelah profile.hedgeMs (dan belum ada
        // teks terkirim), model berikutnya diluncurkan paralel; yang lebih dulu menjawab dipakai.
        const pending: Attempt[] = [launch()];
        let winner: { attempt: Attempt; text: string } | null = null;
        while (!winner && pending.length && !clientClosed) {
          const canHedge = !emittedText && nextModel < chain.length && pending.length < 2;
          const races: Promise<{ attempt: Attempt; result: FirstResult } | null>[] = pending.map((attempt) =>
            attempt.first.then((result) => ({ attempt, result }))
          );
          if (canHedge) races.push(sleep(profile.hedgeMs).then(() => null));
          const settled = await Promise.race(races);

          if (settled === null) {
            if (deadline - Date.now() > 3_000) {
              console.log(`[Concierge] ${pending[0].model} belum menjawab, meluncurkan ${chain[nextModel]} paralel.`);
              pending.push(launch());
            } else {
              nextModel = chain.length; // tak ada anggaran untuk peluncuran paralel
            }
            continue;
          }

          pending.splice(pending.indexOf(settled.attempt), 1);
          if (settled.result.ok) {
            winner = { attempt: settled.attempt, text: settled.result.text };
            break;
          }
          settled.attempt.cleanup();
          console.warn(
            `[Concierge] Model ${settled.attempt.model} gagal${settled.result.timedOut ? " (timeout)" : ""}${
              emittedText ? " — sebagian jawaban sudah terkirim" : ""
            }: ${settled.result.message}`
          );
          if (!pending.length && nextModel < chain.length && deadline - Date.now() > 2_000) pending.push(launch());
        }
        // Batalkan percobaan paralel yang kalah cepat.
        for (const attempt of pending) {
          attempt.abort();
          attempt.cleanup();
        }
        if (!winner || clientClosed) {
          winner?.attempt.abort();
          winner?.attempt.cleanup();
          break;
        }

        // Tahap 2 — alirkan jawaban dari model pemenang.
        const { attempt } = winner;
        try {
          emittedText += winner.text;
          send({ type: "delta", text: winner.text });
          for (;;) {
            if (clientClosed) break;
            const next = await attempt.next();
            if (next.done) break;
            const text = next.value.text;
            if (text) {
              emittedText += text;
              send({ type: "delta", text });
            }
          }
          if (clientClosed) break;

          // Stream berakhir di tengah tautan / teks tebal → satu panggilan pelengkap singkat.
          // Lanjutan dihitung dari teks mentah yang sudah tampil di layar pengunjung agar tidak dobel.
          if (looksIncompleteAssistantText(emittedText)) {
            rewindToCleanBoundary();
            const tail = await tryNonStreamCompletion(
              ai,
              attempt.model,
              contents,
              emittedText,
              systemInstruction,
              req.signal,
              Math.min(12_000, deadline - Date.now())
            );
            if (tail) {
              const joined = /[.!?:]$/.test(emittedText) && /^[\p{L}\p{N}*[]/u.test(tail) ? ` ${tail}` : tail;
              emittedText += joined;
              send({ type: "delta", text: joined });
            }
          }
          // Sisa markup yang masih menggantung dirapikan klien (finalizeConciergeAssistantText).
          console.log(`[Concierge] Balasan selesai via model ${attempt.model}`);
          send({ type: "done", model: attempt.model });
          completed = true;
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.warn(`[Concierge] Stream ${attempt.model} terputus — sebagian jawaban sudah terkirim: ${message}`);
          // Model berikutnya (bila ada) melanjutkan dari kalimat utuh terakhir.
          rewindToCleanBoundary();
        } finally {
          attempt.cleanup();
        }
      }

      // Semua percobaan habis dengan jawaban setengah jadi → mundurkan ke kalimat utuh dulu.
      // Bila belum ada kalimat utuh, teks dikosongkan dan pengunjung menerima balasan cadangan.
      if (!clientClosed && !completed && emittedText) rewindToCleanBoundary();

      if (clientClosed) {
        // Pengunjung menutup/membatalkan sebelum selesai, atau stream diputus klien.
      } else if (completed) {
        // Jawaban sudah terkirim utuh — tidak perlu event tambahan.
      } else if (emittedText) {
        // Coba satu pelengkap non-stream (dalam sisa anggaran waktu) sebelum menyerah.
        for (const model of getModelChain()) {
          if (clientClosed || req.signal.aborted) break;
          const tail = await tryNonStreamCompletion(
            ai,
            model,
            contents,
            emittedText,
            systemInstruction,
            req.signal,
            Math.min(12_000, deadline + 5_000 - Date.now())
          );
          if (!tail) continue;
          const joined = /[.!?:]$/.test(emittedText) && /^[\p{L}\p{N}*[]/u.test(tail) ? ` ${tail}` : tail;
          emittedText += joined;
          send({ type: "delta", text: joined });
          console.log(`[Concierge] Pelengkap non-stream via ${model}`);
          send({ type: "done", model });
          completed = true;
          break;
        }

        const partial = finalizeConciergeAssistantText(emittedText);
        if (!completed && partial.length >= MIN_USABLE_PARTIAL_CHARS) {
          // Tampilkan jawaban yang sudah ada tanpa kotak error — pengunjung tetap dapat nilai.
          console.log("[Concierge] Jawaban partial diterima sebagai selesai (tanpa error UI).");
          send({ type: "done", model: chain[chain.length - 1] });
          completed = true;
        } else if (!completed) {
          send({
            type: "error",
            message:
              "Layanan AI sedang padat. Silakan kirim ulang pertanyaan Anda, atau gunakan tombol WhatsApp di bawah.",
          });
        }
      } else {
        // Semua model gagal sebelum ada teks → balasan sopan, bukan crash.
        const fallbackText = buildConciergeFallbackReply("unavailable");
        const size = 24;
        for (let p = 0; p < fallbackText.length; p += size) {
          send({ type: "delta", text: fallbackText.slice(p, p + size) });
        }
        send({ type: "fallback", reason: "unavailable" });
        send({ type: "done" });
      }

      if (!clientClosed) {
        try {
          controller.close();
        } catch {
          /* sudah ditutup */
        }
      }
    },
  });

  return sseResponse(stream);
}
