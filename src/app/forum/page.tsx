import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listForumThreads } from "@/lib/forum/store";
import { ForumClient } from "@/components/sections/ForumClient";
import { ForumPageHeader } from "@/components/sections/forum/ForumPageHeader";
import { ForumBodySkeleton } from "@/components/sections/forum/ForumCardSkeleton";

export const metadata: Metadata = {
  title: "Forum Diskusi | KaryaKita AI & Venture Studio",
  description:
    "Ruang tanya jawab terbuka bersama tim inti KaryaKita seputar website UMKM, branding, otomasi AI, dan informasi AI Academy.",
};

async function ForumDataLoader() {
  const { threads } = await listForumThreads();
  return <ForumClient initialThreads={threads} />;
}

export default function ForumPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <ForumPageHeader />

        <Suspense fallback={<ForumBodySkeleton />}>
          <ForumDataLoader />
        </Suspense>
      </div>
    </main>
  );
}
