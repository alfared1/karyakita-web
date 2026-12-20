import React from "react";
import { ForumPageHeader } from "@/components/sections/forum/ForumPageHeader";
import { ForumBodySkeleton } from "@/components/sections/forum/ForumCardSkeleton";

/** Tampil instan saat membuka /forum, sebelum data diskusi selesai dimuat. */
export default function ForumLoading() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <ForumPageHeader />
        <ForumBodySkeleton />
      </div>
    </main>
  );
}
