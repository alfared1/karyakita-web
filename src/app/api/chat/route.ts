import { NextRequest } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  CONCIERGE_MAX_HISTORY,
  CONCIERGE_MAX_MESSAGE_LENGTH,
  CONCIERGE_MAX_OUTPUT_TOKENS,
  buildConciergeFallbackReply,
  buildConciergeSystemPrompt,
  sanitizeConciergePath,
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
});

type SseEvent =
  | { type: "delta"; text: string }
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
 * otomatis bila model utama sedang 503/404/deprecated.
 * Catatan: GEMINI_MODEL milik .env dipakai bot WhatsApp dan bisa menunjuk model
 * lama yang sudah pensiun, jadi sengaja tidak diwarisi di sini.
 */
function getModelChain(): string[] {
  const preferred = process.env.CONCIERGE_MODEL?.trim();
  const chain = [preferred || "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"];
  return [...new Set(chain.filter(Boolean))];
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(404|429|500|503)\b|UNAVAILABLE|NOT_FOUND|RESOURCE_EXHAUSTED|overloaded|no longer available|not found/i.test(
    msg
  );
}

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
  const ai = new GoogleGenAI({ apiKey });
  const contents = toGeminiContents(trimmedMessages);
  const systemInstruction = buildConciergeSystemPrompt(currentPath);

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

      const chain = getModelChain();
      let emittedAny = false;

      for (let i = 0; i < chain.length; i++) {
        const model = chain[i];
        const isLast = i === chain.length - 1;
        let emittedThisModel = false;

        try {
          const responseStream = await ai.models.generateContentStream({
            model,
            contents,
            config: {
              systemInstruction,
              temperature: 0.6,
              maxOutputTokens: CONCIERGE_MAX_OUTPUT_TOKENS,
              abortSignal: req.signal,
            },
          });

          for await (const chunk of responseStream) {
            if (clientClosed) break;
            const text = chunk.text;
            if (text) {
              emittedThisModel = true;
              emittedAny = true;
              send({ type: "delta", text });
            }
          }

          if (clientClosed) break;

          if (emittedThisModel) {
            console.log(`[Concierge] Balasan selesai via model ${model}`);
            send({ type: "done", model });
            break;
          }

          // Stream kosong: coba model berikutnya, atau fallback bila terakhir.
          if (!isLast) continue;
          send({ type: "fallback", reason: "unavailable" });
          send({
            type: "done",
            model,
          });
          break;
        } catch (err) {
          const retryable = isRetryableModelError(err);
          console.warn(
            `[Concierge] Model ${model} gagal (${retryable ? "retryable" : "fatal"}):`,
            err instanceof Error ? err.message : err
          );

          if (!emittedAny && retryable && !isLast && !clientClosed) {
            continue; // coba model cadangan
          }
          if (!emittedAny && !clientClosed) {
            // Semua model gagal atau error tak terduga → balasan sopan, bukan crash.
            const fallbackText = buildConciergeFallbackReply("unavailable");
            const size = 24;
            for (let p = 0; p < fallbackText.length; p += size) {
              send({ type: "delta", text: fallbackText.slice(p, p + size) });
            }
            send({ type: "fallback", reason: "unavailable" });
            send({ type: "done" });
          } else if (!clientClosed) {
            send({
              type: "error",
              message: "Koneksi terputus sebelum jawaban selesai. Silakan coba lagi.",
            });
          }
          break;
        }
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
