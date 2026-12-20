import React from "react";

/** Blok shimmer dasar. */
function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`kk-shimmer ${className}`} />;
}

/** Kerangka kartu diskusi dengan shimmer khas Apple. */
export function ForumCardSkeleton() {
  return (
    <div aria-hidden="true" className="w-full p-4 rounded-2xl border border-[#0F4C3A]/10 bg-white/75 space-y-3">
      {/* Atas: avatar, nama & waktu, pill kategori */}
      <div className="flex items-center gap-2.5">
        <Bone className="w-9 h-9 rounded-full shrink-0" />
        <div className="flex-1 min-w-0 space-y-1.5">
          <Bone className="h-3 w-28 max-w-[60%] rounded-full" />
          <Bone className="h-2.5 w-16 rounded-full" />
        </div>
        <Bone className="h-5 w-20 rounded-full shrink-0" />
      </div>

      {/* Tengah: judul & ringkasan */}
      <div className="space-y-2">
        <Bone className="h-3.5 w-3/4 rounded-md" />
        <Bone className="h-2.5 w-full rounded-md" />
        <Bone className="h-2.5 w-[85%] rounded-md" />
      </div>

      {/* Bawah: tag, jumlah komentar & aksi */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <Bone className="h-5 w-16 rounded-full" />
        <div className="flex items-center gap-2.5">
          <Bone className="h-3 w-9 rounded-full" />
          <Bone className="h-6 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Kerangka isi forum: kepala, filter, daftar 5 kartu & panel detail. */
export function ForumBodySkeleton() {
  return (
    <div role="status" aria-label="Memuat diskusi forum" className="space-y-5">
      <span className="sr-only">Memuat diskusi forum…</span>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <Bone className="h-6 w-48 rounded-full" />
          <Bone className="h-7 w-64 max-w-full rounded-lg" />
          <Bone className="h-3 w-full max-w-xl rounded-md" />
        </div>
        <Bone className="h-10 w-44 rounded-full shrink-0" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["w-16", "w-28", "w-24", "w-[104px]"].map((w) => (
            <Bone key={w} className={`h-7 rounded-full ${w}`} />
          ))}
        </div>
        <Bone className="h-9 w-full md:w-72 rounded-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 glass-card p-3 space-y-2 max-h-[540px] overflow-hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <ForumCardSkeleton key={i} />
          ))}
        </div>
        <div className="hidden lg:block lg:col-span-7 glass-card p-6 space-y-4 h-[540px]">
          <div className="flex items-center justify-between">
            <Bone className="h-5 w-28 rounded-full" />
            <Bone className="h-3 w-20 rounded-full" />
          </div>
          <Bone className="h-6 w-4/5 rounded-lg" />
          <div className="space-y-2 pt-1">
            <Bone className="h-3 w-full rounded-md" />
            <Bone className="h-3 w-full rounded-md" />
            <Bone className="h-3 w-2/3 rounded-md" />
          </div>
          <div className="pt-4 space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="p-3.5 rounded-2xl border border-[#0F4C3A]/10 space-y-2">
                <Bone className="h-3 w-40 rounded-full" />
                <Bone className="h-2.5 w-full rounded-md" />
                <Bone className="h-2.5 w-3/4 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
