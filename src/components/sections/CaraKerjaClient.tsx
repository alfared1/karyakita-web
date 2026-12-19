"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { workflowSteps } from "@/data/workflow";

export function CaraKerjaClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = workflowSteps[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === workflowSteps.length - 1;

  return (
    <div className="space-y-5">
      {/* Step Pills Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {workflowSteps.map((step, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`min-h-[60px] rounded-[20px] px-4 py-3 text-left transition-all apple-press cursor-pointer ${
                isActive
                  ? "btn-emerald-grad text-white shadow-md"
                  : "glass-card glass-card-hover text-[#1D1D1F]"
              }`}
            >
              <p
                className={`text-[11px] font-bold tracking-[0.08em] tabular-nums ${
                  isActive ? "text-white/80" : "text-[#0F4C3A]"
                }`}
              >
                LANGKAH {step.stepNumber}
              </p>
              <p className="font-display text-xs sm:text-sm font-bold mt-0.5 line-clamp-1">
                {step.shortTitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Focused Detail Card */}
      <div className="glass-card rounded-[28px] p-6 sm:p-8 transition-all">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F4C3A]/10 text-[#0F4C3A] text-xs font-semibold">
            <Clock className="w-3.5 h-3.5" />
            {currentStep.durationBadge}
          </span>
          <span className="text-xs font-semibold text-[#5F6662] tabular-nums">
            Tahap {activeIndex + 1} dari {workflowSteps.length}
          </span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D1D1F] mt-4">
          {currentStep.title}
        </h2>
        <p className="text-sm text-[#5F6662] leading-relaxed mt-3 max-w-3xl">
          {currentStep.summary}
        </p>

        {/* Deliverables */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/80 border border-[#0F4C3A]/12 p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#0F4C3A]">
              Apa yang Anda Terima
            </p>
            <ul className="space-y-2">
              {currentStep.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-[#1D1D1F]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#0F4C3A]/[0.05] border border-[#0F4C3A]/15 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#1D1D1F]">
                  Jaminan Tahap Ini
                </p>
                <p className="text-xs text-[#5F6662] mt-1 leading-relaxed">
                  {currentStep.guaranteeNote}
                </p>
              </div>
            </div>

            <div className="text-[11px] font-medium text-[#0F4C3A]">
              Akad Ijarah bi al-&apos;Amal · Transparan Tanpa Biaya Tersembunyi
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="mt-6 pt-5 border-t border-[#0F4C3A]/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            className={`min-h-[44px] px-5 rounded-full text-xs font-semibold flex items-center gap-2 transition apple-press ${
              isFirst
                ? "opacity-40 cursor-not-allowed bg-white/50 text-[#5F6662] border border-[#0F4C3A]/10"
                : "bg-white hover:bg-[#0F4C3A]/5 text-[#0F4C3A] border border-[#0F4C3A]/20 cursor-pointer"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          {isLast ? (
            <Link
              href="/kontak"
              prefetch={true}
              className="min-h-[44px] px-6 rounded-full btn-emerald-grad text-white text-xs font-semibold flex items-center gap-2 apple-press"
            >
              Konsultasi Sekarang
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) =>
                  Math.min(workflowSteps.length - 1, prev + 1)
                )
              }
              className="min-h-[44px] px-6 rounded-full btn-emerald-grad text-white text-xs font-semibold flex items-center gap-2 apple-press cursor-pointer"
            >
              Langkah Berikutnya
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
