import React from "react";

export default function GlobalLoading() {
  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="h-8 w-56 rounded-full bg-white/70 animate-pulse border border-[#0F4C3A]/10" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="glass-card p-6 h-64 animate-pulse flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="h-5 w-28 rounded-full bg-[#0F4C3A]/10" />
              <div className="h-6 w-3/4 rounded-lg bg-[#0F4C3A]/10" />
              <div className="h-4 w-full rounded-lg bg-[#0F4C3A]/[0.06]" />
              <div className="h-4 w-5/6 rounded-lg bg-[#0F4C3A]/[0.06]" />
            </div>
            <div className="h-10 w-full rounded-xl bg-[#0F4C3A]/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
