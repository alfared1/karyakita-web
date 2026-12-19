"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
  Send,
  Users,
  CheckCircle2,
} from "lucide-react";
import {
  ForumCategory,
  ForumThreadItem,
  forumSeedThreads,
} from "@/data/forum-seed";
import { GlassModal } from "@/components/ui/GlassModal";
import { useToast } from "@/components/ui/ToastProvider";

const FORUM_CATEGORIES: Array<"Semua" | ForumCategory> = [
  "Semua",
  "Tanya KaryaKita",
  "Web & AI",
  "Bisnis & UMKM",
];

const LOCAL_STORAGE_THREADS_KEY = "kk_forum_local_threads_v2";
const LOCAL_STORAGE_UPVOTES_KEY = "kk_forum_upvoted_ids_v2";

function formatRelativeDate(isoStr: string): string {
  try {
    return new Date(isoStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Baru saja";
  }
}

export function ForumClient({
  initialThreads,
}: {
  initialThreads: ForumThreadItem[];
}) {
  const { showToast } = useToast();

  const [threads, setThreads] = useState<ForumThreadItem[]>(
    initialThreads.length > 0 ? initialThreads : forumSeedThreads
  );
  const [selectedId, setSelectedId] = useState<string>(
    (initialThreads[0] || forumSeedThreads[0]).id
  );
  const [activeCategory, setActiveCategory] = useState<"Semua" | ForumCategory>(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);

  // Composer Modal State
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [newAuthor, setNewAuthor] = useState("");
  const [newCategory, setNewCategory] =
    useState<ForumCategory>("Tanya KaryaKita");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [composerShake, setComposerShake] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Reply State
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyShake, setReplyShake] = useState(false);
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedUpvotes = localStorage.getItem(LOCAL_STORAGE_UPVOTES_KEY);
        if (savedUpvotes) {
          const parsed = JSON.parse(savedUpvotes);
          if (Array.isArray(parsed)) setUpvotedIds(parsed);
        }

        const savedThreads = localStorage.getItem(LOCAL_STORAGE_THREADS_KEY);
        if (savedThreads) {
          const parsedThreads = JSON.parse(savedThreads) as ForumThreadItem[];
          if (Array.isArray(parsedThreads) && parsedThreads.length > 0) {
            setThreads((prev) => {
              const existingIds = new Set(prev.map((t) => t.id));
              const localOnly = parsedThreads.filter(
                (t) => !existingIds.has(t.id)
              );
              return [...localOnly, ...prev];
            });
          }
        }
      } catch {
        // Abaikan error localStorage pada browser terbatas
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const persistLocalThreads = (nextThreads: ForumThreadItem[]) => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_THREADS_KEY,
        JSON.stringify(nextThreads)
      );
    } catch {
      // Abaikan error quota localStorage
    }
  };

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      const matchCat =
        activeCategory === "Semua" || t.category === activeCategory;
      const matchQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        t.author.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [threads, activeCategory, searchQuery]);

  const activeThread = useMemo(() => {
    return (
      filteredThreads.find((t) => t.id === selectedId) ||
      filteredThreads[0] ||
      threads[0] ||
      null
    );
  }, [filteredThreads, selectedId, threads]);

  const handleToggleUpvote = async (threadId: string) => {
    const already = upvotedIds.includes(threadId);
    const delta: 1 | -1 = already ? -1 : 1;

    const nextUpvoted = already
      ? upvotedIds.filter((id) => id !== threadId)
      : [...upvotedIds, threadId];
    setUpvotedIds(nextUpvoted);

    try {
      localStorage.setItem(
        LOCAL_STORAGE_UPVOTES_KEY,
        JSON.stringify(nextUpvoted)
      );
    } catch {
      // Abaikan
    }

    setThreads((prev) => {
      const updated = prev.map((t) =>
        t.id === threadId
          ? { ...t, upvotes: Math.max(0, t.upvotes + delta) }
          : t
      );
      persistLocalThreads(updated);
      return updated;
    });

    try {
      await fetch(`/api/forum/${threadId}/upvote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
    } catch {
      // Tetap gunakan update optimistis lokal
    }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      newAuthor.trim().length < 2 ||
      newTitle.trim().length < 5 ||
      newBody.trim().length < 10
    ) {
      setComposerShake(true);
      setTimeout(() => setComposerShake(false), 450);
      showToast(
        "Lengkapi Nama (min. 2 huruf), Judul (min. 5 huruf), dan Isi Diskusi (min. 10 huruf).",
        "error"
      );
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch("/api/forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: newAuthor.trim(),
          category: newCategory,
          title: newTitle.trim(),
          body: newBody.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.thread) {
        throw new Error(json.error || "Gagal menerbitkan topik diskusi.");
      }

      const created: ForumThreadItem = json.thread;
      setThreads((prev) => {
        const next = [created, ...prev];
        persistLocalThreads(next);
        return next;
      });
      setSelectedId(created.id);
      setActiveCategory("Semua");
      setNewTitle("");
      setNewBody("");
      setIsComposerOpen(false);
      showToast("Topik diskusi berhasil diterbitkan!", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal membuat topik.",
        "error"
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;

    if (replyAuthor.trim().length < 2 || replyText.trim().length < 3) {
      setReplyShake(true);
      setTimeout(() => setReplyShake(false), 450);
      showToast(
        "Isi Nama Anda dan tulis balasan minimal 3 karakter.",
        "error"
      );
      return;
    }

    setIsReplying(true);
    try {
      const res = await fetch(`/api/forum/${activeThread.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: replyAuthor.trim(),
          text: replyText.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.reply) {
        throw new Error(json.error || "Gagal mengirim balasan.");
      }

      setThreads((prev) => {
        const next = prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, replies: [...t.replies, json.reply] }
            : t
        );
        persistLocalThreads(next);
        return next;
      });
      setReplyText("");
      showToast("Balasan Anda berhasil ditambahkan.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengirim balasan.",
        "error"
      );
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Header + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#E8F5EF] text-[#0F4C3A] border border-[#0F4C3A]/10">
            <Users className="w-3.5 h-3.5" />
            <span>RUANG KOMUNITAS TERBUKA</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1D1D1F]">
            Forum Diskusi KaryaKita
          </h1>
          <p className="text-xs sm:text-sm text-[#5F6662] max-w-2xl">
            Ajukan pertanyaan seputar layanan studio, digitalisasi UMKM, dan adopsi AI langsung bersama calon klien lain serta Tim KaryaKita.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsComposerOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white btn-emerald-grad apple-press cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Topik Diskusi</span>
        </button>
      </div>

      {/* Filter Pills & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FORUM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition apple-press cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#0F4C3A] text-white shadow-xs"
                  : "bg-white/80 text-[#5F6662] border border-[#0F4C3A]/10 hover:text-[#1D1D1F]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#5F6662] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari topik, keyword, atau penulis..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full bg-white/85 border border-[#0F4C3A]/12 text-xs text-[#1D1D1F] placeholder:text-[#5F6662]/70 focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30"
          />
        </div>
      </div>

      {/* Split Master-Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List (5 cols) */}
        <div className="lg:col-span-5 glass-card p-3 space-y-2 max-h-[540px] overflow-y-auto soft-scroll">
          {filteredThreads.length === 0 ? (
            <div className="p-8 text-center space-y-2 text-xs text-[#5F6662]">
              <MessageSquare className="w-7 h-7 mx-auto opacity-40" />
              <p>Belum ada topik yang cocok dengan pencarian Anda.</p>
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const isSelected = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedId(thread.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition apple-press cursor-pointer space-y-2 ${
                    isSelected
                      ? "bg-[#E8F5EF]/90 border-[#0F4C3A]/30 shadow-xs"
                      : "bg-white/75 border-transparent hover:border-[#0F4C3A]/12 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0F4C3A]/10 text-[#0F4C3A]">
                      {thread.category}
                    </span>
                    <span className="text-[10px] text-[#5F6662] tabular-nums">
                      {formatRelativeDate(thread.createdAt)}
                    </span>
                  </div>

                  <h2 className="font-display text-sm font-bold text-[#1D1D1F] leading-snug line-clamp-2">
                    {thread.title}
                  </h2>

                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[#5F6662]">
                    <span className="truncate font-medium">
                      {thread.author} ·{" "}
                      <span
                        className={
                          thread.isTeam ? "text-[#0F4C3A] font-bold" : ""
                        }
                      >
                        {thread.role}
                      </span>
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0 tabular-nums font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        {thread.upvotes}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {thread.replies.length}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel (7 cols) */}
        <div className="lg:col-span-7 glass-card p-5 sm:p-6 space-y-5 max-h-[540px] overflow-y-auto soft-scroll">
          {activeThread ? (
            <>
              {/* Thread Header */}
              <div className="space-y-3 pb-4 border-b border-[#0F4C3A]/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5EF] text-[#0F4C3A]">
                      {activeThread.category}
                    </span>
                    <span className="text-[11px] text-[#5F6662]">
                      {formatRelativeDate(activeThread.createdAt)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleUpvote(activeThread.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition apple-press cursor-pointer tabular-nums ${
                      upvotedIds.includes(activeThread.id)
                        ? "bg-[#0F4C3A] text-white border-[#0F4C3A]"
                        : "bg-white text-[#1D1D1F] border-[#0F4C3A]/15 hover:border-[#0F4C3A]"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Dukung ({activeThread.upvotes})</span>
                  </button>
                </div>

                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1D1D1F] leading-snug">
                  {activeThread.title}
                </h2>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1D1D1F]">
                    {activeThread.author}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                      activeThread.isTeam
                        ? "bg-[#0F4C3A] text-white"
                        : "bg-black/[0.06] text-[#5F6662]"
                    }`}
                  >
                    {activeThread.isTeam && (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {activeThread.role}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#1D1D1F]/90 leading-relaxed whitespace-pre-line">
                  {activeThread.body}
                </p>
              </div>

              {/* Replies List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5F6662]">
                  Balasan Diskusi ({activeThread.replies.length})
                </h3>

                {activeThread.replies.length === 0 ? (
                  <p className="text-xs text-[#5F6662] italic py-2">
                    Belum ada balasan. Jadilah yang pertama memberikan tanggapan di bawah.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeThread.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`p-3.5 rounded-2xl border space-y-1.5 ${
                          reply.isTeam
                            ? "bg-[#E8F5EF]/60 border-[#0F4C3A]/20"
                            : "bg-white/75 border-[#0F4C3A]/10"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1D1D1F]">
                              {reply.author}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                                reply.isTeam
                                  ? "bg-[#0F4C3A] text-white"
                                  : "bg-black/[0.06] text-[#5F6662]"
                              }`}
                            >
                              {reply.isTeam && (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              {reply.role}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#5F6662] tabular-nums">
                            {formatRelativeDate(reply.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-[#1D1D1F] leading-relaxed whitespace-pre-line">
                          {reply.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inline Reply Form */}
              <form
                onSubmit={handleReplySubmit}
                className="pt-4 border-t border-[#0F4C3A]/10 space-y-3"
              >
                <h4 className="text-xs font-bold text-[#1D1D1F]">
                  Balas Diskusi Ini
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={replyAuthor}
                    onChange={(e) => setReplyAuthor(e.target.value)}
                    placeholder="Nama Anda *"
                    className={`sm:col-span-1 px-3.5 py-2 rounded-xl bg-white border border-[#0F4C3A]/15 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                      replyShake && replyAuthor.trim().length < 2
                        ? "animate-shake"
                        : ""
                    }`}
                  />
                  <div className="sm:col-span-2 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Tulis komentar atau pertanyaan lanjutan *"
                      className={`flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#0F4C3A]/15 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                        replyShake && replyText.trim().length < 3
                          ? "animate-shake"
                          : ""
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={isReplying}
                      className="px-4 py-2 rounded-xl btn-emerald-grad text-white text-xs font-bold inline-flex items-center gap-1.5 apple-press cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim</span>
                    </button>
                  </div>
                </div>
              </form>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-[#5F6662]">
              Pilih salah satu topik diskusi di sebelah kiri untuk membaca detailnya.
            </div>
          )}
        </div>
      </div>

      {/* Composer Modal */}
      <GlassModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        title="Buat Topik Diskusi Baru"
        subtitle="Tanyakan seputar layanan, estimasi, maupun adopsi AI untuk bisnis Anda."
      >
        <form onSubmit={handleCreateThread} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#1D1D1F] mb-1">
                Nama Anda *
              </label>
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="Contoh: Budi / Nama Usaha"
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAF9] border border-[#0F4C3A]/15 focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                  composerShake && newAuthor.trim().length < 2
                    ? "animate-shake"
                    : ""
                }`}
              />
            </div>

            <div>
              <label className="block font-bold text-[#1D1D1F] mb-1">
                Kategori Diskusi
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ForumCategory)
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAF9] border border-[#0F4C3A]/15 focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30"
              >
                <option value="Tanya KaryaKita">Tanya KaryaKita</option>
                <option value="Web & AI">Web &amp; AI</option>
                <option value="Bisnis & UMKM">Bisnis &amp; UMKM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#1D1D1F] mb-1">
              Judul Topik *
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Contoh: Rekomendasi paket website untuk toko herbal"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAF9] border border-[#0F4C3A]/15 focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                composerShake && newTitle.trim().length < 5
                  ? "animate-shake"
                  : ""
              }`}
            />
          </div>

          <div>
            <label className="block font-bold text-[#1D1D1F] mb-1">
              Isi Pertanyaan / Diskusi *
            </label>
            <textarea
              rows={4}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Jelaskan konteks kebutuhan atau pertanyaan Anda..."
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAF9] border border-[#0F4C3A]/15 focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30 ${
                composerShake && newBody.trim().length < 10
                  ? "animate-shake"
                  : ""
              }`}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsComposerOpen(false)}
              className="px-4 py-2 rounded-full border border-[#0F4C3A]/15 text-[#5F6662] font-semibold hover:bg-black/5 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="px-5 py-2 rounded-full btn-emerald-grad text-white font-bold apple-press cursor-pointer disabled:opacity-50"
            >
              {isCreating ? "Menerbitkan..." : "Terbitkan Topik"}
            </button>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
