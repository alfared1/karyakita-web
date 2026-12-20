import {
  FREE_PROMPTS,
  INTRO_VIDEO,
  LOCKED_PROMPTS,
  PROMPT_CATEGORIES,
  VIDEO_MODULES,
  formatMinutes,
} from "@/data/academy";

export type MaterialsStatus = "loading" | "guest" | "active" | "error";

/** Satu prompt di katalog (sumber: KaryaKita Hub, atau data bawaan bila Hub belum tersambung). */
export interface CatalogPrompt {
  id: string;
  title: string;
  /** Label kategori, mis. "Bisnis & UMKM". */
  category: string;
  summary: string;
  free: boolean;
  locked: boolean;
  body: string | null;
}

export interface CatalogVideo {
  id: string;
  title: string;
  description: string;
  durationLabel: string;
  minutes: number;
  free: boolean;
  locked: boolean;
  url: string | null;
  pdfUrl: string | null;
}

export interface MaterialsState {
  status: MaterialsStatus;
  participant: { name: string; email: string } | null;
  intro: CatalogVideo | null;
  prompts: CatalogPrompt[];
  /** Modul rekaman (tanpa video pengenalan). */
  videos: CatalogVideo[];
  /** PDF umum (mode lama); di mode Hub PDF melekat per modul. */
  modulePdfUrl: string | null;
}

const CATEGORY_LABEL = Object.fromEntries(PROMPT_CATEGORIES.map((c) => [c.id, c.label])) as Record<string, string>;

/** Katalog bawaan — dipakai sebagai tampilan awal (SSR) & cadangan. */
export function staticCatalog(): Pick<MaterialsState, "intro" | "prompts" | "videos"> {
  return {
    intro: {
      id: "intro",
      title: INTRO_VIDEO.title,
      description: INTRO_VIDEO.summary,
      durationLabel: "",
      minutes: 0,
      free: true,
      locked: false,
      url: null,
      pdfUrl: null,
    },
    prompts: [
      ...FREE_PROMPTS.map((p) => ({
        id: p.id,
        title: p.title,
        category: CATEGORY_LABEL[p.category] ?? p.category,
        summary: p.desc,
        free: true,
        locked: false,
        body: p.body ?? null,
      })),
      ...LOCKED_PROMPTS.map((p) => ({
        id: p.id,
        title: p.title,
        category: CATEGORY_LABEL[p.category] ?? p.category,
        summary: p.desc,
        free: false,
        locked: true,
        body: null,
      })),
    ],
    videos: VIDEO_MODULES.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.topics.join(" · "),
      durationLabel: formatMinutes(v.minutes),
      minutes: v.minutes,
      free: false,
      locked: true,
      url: null,
      pdfUrl: null,
    })),
  };
}

export const INITIAL_MATERIALS: MaterialsState = {
  status: "loading",
  participant: null,
  modulePdfUrl: null,
  ...staticCatalog(),
};

/** "35 Menit", "1 jam 20 menit", "90" → menit. */
export function parseMinutes(label: string): number {
  const h = label.match(/(\d+)\s*jam/i);
  const m = label.match(/(\d+)\s*m/i);
  if (h || m) return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
  const n = label.match(/\d+/);
  return n ? Number(n[0]) : 0;
}

export async function fetchMaterials(): Promise<MaterialsState> {
  try {
    const res = await fetch("/api/academy/materials", { cache: "no-store", credentials: "same-origin" });
    const json = (await res.json()) as Partial<MaterialsState> & { active?: boolean };
    if (!res.ok || !Array.isArray(json.prompts) || !Array.isArray(json.videos)) {
      return { ...INITIAL_MATERIALS, status: "error" };
    }
    return {
      status: json.active ? "active" : "guest",
      participant: json.participant ?? null,
      intro: json.intro ?? null,
      prompts: json.prompts,
      videos: json.videos,
      modulePdfUrl: json.modulePdfUrl ?? null,
    };
  } catch {
    return { ...INITIAL_MATERIALS, status: "error" };
  }
}

export type EmbedTarget =
  | { kind: "iframe"; src: string }
  | { kind: "video"; src: string }
  | { kind: "link"; href: string };

/** Ubah tautan YouTube / Google Drive / Vimeo / file video menjadi sumber pemutar. */
export function toEmbed(raw: string | null | undefined): EmbedTarget | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  if (host === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0];
    if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      url.searchParams.get("v") ||
      url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
  }
  if (host === "drive.google.com") {
    const id = url.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || url.searchParams.get("id");
    if (id) return { kind: "iframe", src: `https://drive.google.com/file/d/${id}/preview` };
  }
  if (host === "vimeo.com") {
    const id = url.pathname.match(/^\/(\d+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
  }
  if (/\.(mp4|webm|m4v)$/i.test(url.pathname)) return { kind: "video", src: url.toString() };
  return { kind: "link", href: url.toString() };
}
