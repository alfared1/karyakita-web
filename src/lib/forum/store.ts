import { db } from "@/lib/db";
import {
  ForumCategory,
  ForumReplyItem,
  ForumThreadItem,
  forumSeedThreads,
} from "@/data/forum-seed";

const TEAM_NAMES = [
  "syauqi muhammad al fatih",
  "alfatih",
  "hilwa mufida",
  "hilwa",
  "ilham akbar",
  "ilham",
  "novita rani",
  "novita",
  "nazwa azahra",
  "aywa",
  "syarah fauziah",
  "syarah",
  "ahmad maulana",
  "joe",
];

// In-memory fallback store so Forum tetap responsif meski database sedang offline
let memoryThreads: ForumThreadItem[] = forumSeedThreads.map((t) => ({
  ...t,
  replies: t.replies.map((r) => ({ ...r })),
}));

let tablesEnsured = false;

export function detectTeamAuthor(authorName: string): {
  isTeam: boolean;
  role: string;
} {
  const lower = authorName.trim().toLowerCase();
  const isTeam = TEAM_NAMES.some(
    (name) => lower === name || lower.includes(`${name} (karyakita)`)
  );
  return {
    isTeam,
    role: isTeam ? "Tim KaryaKita" : "Calon Klien",
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function ensureForumTablesAndSeed(): Promise<void> {
  if (tablesEnsured) return;

  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "ForumThread" (
      "id" TEXT PRIMARY KEY,
      "category" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "body" TEXT NOT NULL,
      "author" TEXT NOT NULL,
      "role" TEXT NOT NULL DEFAULT 'Calon Klien',
      "isTeam" BOOLEAN NOT NULL DEFAULT false,
      "upvotes" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "ForumReply" (
      "id" TEXT PRIMARY KEY,
      "threadId" TEXT NOT NULL REFERENCES "ForumThread"("id") ON DELETE CASCADE,
      "author" TEXT NOT NULL,
      "role" TEXT NOT NULL DEFAULT 'Calon Klien',
      "isTeam" BOOLEAN NOT NULL DEFAULT false,
      "text" TEXT NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const countRows = await db.$queryRawUnsafe<Array<{ cnt: number }>>(
    `SELECT COUNT(*)::int AS cnt FROM "ForumThread";`
  );
  const existingCount = countRows?.[0]?.cnt ?? 0;

  if (existingCount === 0) {
    for (const seed of forumSeedThreads) {
      await db.$executeRawUnsafe(
        `INSERT INTO "ForumThread" ("id", "category", "title", "body", "author", "role", "isTeam", "upvotes", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)
         ON CONFLICT ("id") DO NOTHING;`,
        seed.id,
        seed.category,
        seed.title,
        seed.body,
        seed.author,
        seed.role,
        seed.isTeam,
        seed.upvotes,
        seed.createdAt
      );

      for (const rep of seed.replies) {
        await db.$executeRawUnsafe(
          `INSERT INTO "ForumReply" ("id", "threadId", "author", "role", "isTeam", "text", "createdAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz)
           ON CONFLICT ("id") DO NOTHING;`,
          rep.id,
          rep.threadId,
          rep.author,
          rep.role,
          rep.isTeam,
          rep.text,
          rep.createdAt
        );
      }
    }
  }

  tablesEnsured = true;
}

export async function listForumThreads(): Promise<{
  threads: ForumThreadItem[];
  source: "database" | "fallback";
}> {
  try {
    await ensureForumTablesAndSeed();

    const threadsRows = await db.$queryRawUnsafe<
      Array<{
        id: string;
        category: string;
        title: string;
        body: string;
        author: string;
        role: string;
        isTeam: boolean;
        upvotes: number;
        createdAt: Date | string;
      }>
    >(
      `SELECT "id", "category", "title", "body", "author", "role", "isTeam", "upvotes", "createdAt"
       FROM "ForumThread"
       ORDER BY "createdAt" DESC
       LIMIT 100;`
    );

    const repliesRows = await db.$queryRawUnsafe<
      Array<{
        id: string;
        threadId: string;
        author: string;
        role: string;
        isTeam: boolean;
        text: string;
        createdAt: Date | string;
      }>
    >(
      `SELECT "id", "threadId", "author", "role", "isTeam", "text", "createdAt"
       FROM "ForumReply"
       ORDER BY "createdAt" ASC;`
    );

    const replyMap = new Map<string, ForumReplyItem[]>();
    for (const r of repliesRows) {
      const list = replyMap.get(r.threadId) || [];
      list.push({
        id: r.id,
        threadId: r.threadId,
        author: r.author,
        role: r.role,
        isTeam: Boolean(r.isTeam),
        text: r.text,
        createdAt: new Date(r.createdAt).toISOString(),
      });
      replyMap.set(r.threadId, list);
    }

    const mapped: ForumThreadItem[] = threadsRows.map((t) => ({
      id: t.id,
      category: t.category as ForumCategory,
      title: t.title,
      body: t.body,
      author: t.author,
      role: t.role,
      isTeam: Boolean(t.isTeam),
      upvotes: Number(t.upvotes || 0),
      createdAt: new Date(t.createdAt).toISOString(),
      replies: replyMap.get(t.id) || [],
    }));

    return { threads: mapped, source: "database" };
  } catch (err) {
    console.warn("[Forum Store Fallback List]:", err);
    return { threads: memoryThreads, source: "fallback" };
  }
}

export async function createForumThread(input: {
  category: ForumCategory;
  title: string;
  body: string;
  author: string;
}): Promise<{ thread: ForumThreadItem; source: "database" | "fallback" }> {
  const { isTeam, role } = detectTeamAuthor(input.author);
  const newThread: ForumThreadItem = {
    id: makeId("thread"),
    category: input.category,
    title: input.title,
    body: input.body,
    author: input.author,
    role,
    isTeam,
    upvotes: 1,
    createdAt: new Date().toISOString(),
    replies: [],
  };

  try {
    await ensureForumTablesAndSeed();
    await db.$executeRawUnsafe(
      `INSERT INTO "ForumThread" ("id", "category", "title", "body", "author", "role", "isTeam", "upvotes", "createdAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz);`,
      newThread.id,
      newThread.category,
      newThread.title,
      newThread.body,
      newThread.author,
      newThread.role,
      newThread.isTeam,
      newThread.upvotes,
      newThread.createdAt
    );
    return { thread: newThread, source: "database" };
  } catch (err) {
    console.warn("[Forum Store Fallback Create]:", err);
    memoryThreads = [newThread, ...memoryThreads];
    return { thread: newThread, source: "fallback" };
  }
}

export async function createForumReply(input: {
  threadId: string;
  author: string;
  text: string;
}): Promise<{ reply: ForumReplyItem; source: "database" | "fallback" }> {
  const { isTeam, role } = detectTeamAuthor(input.author);
  const reply: ForumReplyItem = {
    id: makeId("reply"),
    threadId: input.threadId,
    author: input.author,
    role,
    isTeam,
    text: input.text,
    createdAt: new Date().toISOString(),
  };

  try {
    await ensureForumTablesAndSeed();
    const existing = await db.$queryRawUnsafe<Array<{ id: string }>>(
      `SELECT "id" FROM "ForumThread" WHERE "id" = $1 LIMIT 1;`,
      input.threadId
    );
    if (!existing || existing.length === 0) {
      throw new Error("THREAD_NOT_FOUND");
    }

    await db.$executeRawUnsafe(
      `INSERT INTO "ForumReply" ("id", "threadId", "author", "role", "isTeam", "text", "createdAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz);`,
      reply.id,
      reply.threadId,
      reply.author,
      reply.role,
      reply.isTeam,
      reply.text,
      reply.createdAt
    );
    return { reply, source: "database" };
  } catch (err) {
    if (err instanceof Error && err.message === "THREAD_NOT_FOUND") {
      throw err;
    }
    console.warn("[Forum Store Fallback Reply]:", err);
    memoryThreads = memoryThreads.map((t) =>
      t.id === input.threadId ? { ...t, replies: [...t.replies, reply] } : t
    );
    return { reply, source: "fallback" };
  }
}

export async function toggleForumUpvote(
  threadId: string,
  delta: 1 | -1
): Promise<{ upvotes: number; source: "database" | "fallback" }> {
  try {
    await ensureForumTablesAndSeed();
    const rows = await db.$queryRawUnsafe<Array<{ upvotes: number }>>(
      `UPDATE "ForumThread"
       SET "upvotes" = GREATEST(0, "upvotes" + $1)
       WHERE "id" = $2
       RETURNING "upvotes";`,
      delta,
      threadId
    );
    if (!rows || rows.length === 0) {
      throw new Error("THREAD_NOT_FOUND");
    }
    return { upvotes: Number(rows[0].upvotes), source: "database" };
  } catch (err) {
    if (err instanceof Error && err.message === "THREAD_NOT_FOUND") {
      throw err;
    }
    console.warn("[Forum Store Fallback Upvote]:", err);
    let updatedUpvotes = 1;
    memoryThreads = memoryThreads.map((t) => {
      if (t.id !== threadId) return t;
      updatedUpvotes = Math.max(0, t.upvotes + delta);
      return { ...t, upvotes: updatedUpvotes };
    });
    return { upvotes: updatedUpvotes, source: "fallback" };
  }
}
