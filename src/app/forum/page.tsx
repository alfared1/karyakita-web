import React, { Suspense } from "react";
import type { Metadata } from "next";
import { MessageSquareText } from "lucide-react";
import { listForumThreads } from "@/lib/forum/store";
import { ForumClient } from "@/components/sections/ForumClient";

export const metadata: Metadata = {
  title: "Forum Diskusi | KaryaKita AI & Venture Studio",
  description:
    "Ruang tanya jawab terbuka bersama tim inti KaryaKita seputar website UMKM, branding, otomasi AI, dan informasi AI Academy.",
};

async function ForumDataLoader() {
  const { threads } = await listForumThreads();
  return <ForumClient initialThreads={threads} />;
}

function ForumSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-5 glass-card rounded-[24px] h-[420px] animate-pulse" />
      <div className="lg:col-span-7 glass-card rounded-[24px] h-[420px] animate-pulse" />
    </div>
  );
}

export default function ForumPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-card text-xs font-semibold text-[#0F4C3A]">
            <MessageSquareText className="w-3.5 h-3.5" />
            Forum Diskusi &amp; Konsultasi Publik
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
            Ruang Tanya Jawab KaryaKita
          </h1>
          <p className="text-sm text-[#5F6662] leading-relaxed">
            Ajukan pertanyaan teknis, minta estimasi sistem, atau pelajari
            diskusi bisnis lain yang telah dijawab langsung oleh tim KaryaKita.
          </p>
        </header>

        <Suspense fallback={<ForumSkeleton />}>
          <ForumDataLoader />
        </Suspense>
      </div>
    </main>
  );
}
