export type MaterialsStatus = "loading" | "guest" | "active" | "error";

export interface MaterialsState {
  status: MaterialsStatus;
  participant: { name: string; email: string } | null;
  introVideoUrl: string | null;
  modulePdfUrl: string | null;
  promptBodies: Record<string, string>;
  videoUrls: Record<string, string | null>;
}

export const INITIAL_MATERIALS: MaterialsState = {
  status: "loading",
  participant: null,
  introVideoUrl: null,
  modulePdfUrl: null,
  promptBodies: {},
  videoUrls: {},
};

interface MaterialsResponse {
  active?: boolean;
  participant?: { name: string; email: string };
  introVideoUrl?: string | null;
  modulePdfUrl?: string | null;
  prompts?: { id: string; locked: boolean; body?: string }[];
  videos?: { id: string; locked: boolean; url?: string | null }[];
}

export async function fetchMaterials(): Promise<MaterialsState> {
  try {
    const res = await fetch("/api/academy/materials", { cache: "no-store", credentials: "same-origin" });
    const json = (await res.json()) as MaterialsResponse;
    if (!res.ok) return { ...INITIAL_MATERIALS, status: "error" };
    const promptBodies: Record<string, string> = {};
    for (const p of json.prompts ?? []) if (!p.locked && p.body) promptBodies[p.id] = p.body;
    const videoUrls: Record<string, string | null> = {};
    for (const v of json.videos ?? []) if (!v.locked) videoUrls[v.id] = v.url ?? null;
    return {
      status: json.active ? "active" : "guest",
      participant: json.participant ?? null,
      introVideoUrl: json.introVideoUrl ?? null,
      modulePdfUrl: json.modulePdfUrl ?? null,
      promptBodies,
      videoUrls,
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
  if (host === "youtube.com") {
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
