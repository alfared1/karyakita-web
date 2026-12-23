"use client";

import { useEffect, useRef } from "react";
import { HandCoins, LayoutGrid, ShieldCheck, type LucideIcon } from "lucide-react";

type Badge = { title: string; text: string; icon: LucideIcon; position: string };

const BADGES: Badge[] = [
  {
    title: "Garansi Teknis 1\u00A0Tahun",
    text: "WebTech & Assist\u00A0Data",
    icon: ShieldCheck,
    position: "-left-5 top-16 2xl:-left-16",
  },
  {
    title: "5 Unit Layanan Terpadu",
    text: "Design · Web · Data · Media · AI",
    icon: LayoutGrid,
    position: "-right-5 top-2 2xl:-right-16",
  },
  {
    title: "Akad Syariah & Transparan",
    text: "Kepemilikan Penuh & Sewa Terkelola",
    icon: HandCoins,
    position: "-right-5 bottom-2 2xl:-right-16",
  },
];

const FLOAT = 6;
const MAX_SHIFT = 18;
const STIFFNESS = 0.05;
const DAMPING = 0.86;
const PUSH_RADIUS = 150;

type Body = { x: number; y: number; vx: number; vy: number; phase: number; freq: number };

/** Tiga badge kaca buram di margin hero (khusus layar ≥1280px) yang memantul elastis saat didekati kursor. */
export function AntigravityFloatingBadges() {
  const layerRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const section = layer?.closest("section");
    if (!layer || !section) return;

    const wideMq = window.matchMedia("(min-width: 1280px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bodies: Body[] = BADGES.map((_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      phase: i * 2.1,
      freq: 0.0007 + i * 0.00013,
    }));
    const cursor = { active: false, x: 0, y: 0, prevX: 0, prevY: 0, speed: 0 };
    let raf = 0;
    let last = 0;
    let inView = true;

    const apply = () => {
      bodies.forEach((b, i) => {
        const el = badgeRefs.current[i];
        if (el) el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0)`;
      });
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;

      if (cursor.active) {
        const moved = Math.hypot(cursor.x - cursor.prevX, cursor.y - cursor.prevY) / dt;
        cursor.speed += (moved - cursor.speed) * 0.35;
        cursor.prevX = cursor.x;
        cursor.prevY = cursor.y;
      } else {
        cursor.speed *= 0.8;
      }

      const damp = Math.pow(DAMPING, dt);
      bodies.forEach((b, i) => {
        const el = badgeRefs.current[i];
        const tx = Math.sin(now * b.freq + b.phase) * FLOAT;
        const ty = Math.cos(now * b.freq * 1.3 + b.phase) * FLOAT;
        b.vx += (tx - b.x) * STIFFNESS * dt;
        b.vy += (ty - b.y) * STIFFNESS * dt;

        if (cursor.active && el) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2 - b.x;
          const cy = rect.top + rect.height / 2 - b.y;
          const ex = cx - cursor.x;
          const ey = cy - cursor.y;
          const d = Math.hypot(ex, ey);
          const reach = PUSH_RADIUS + rect.width / 2;
          if (d < reach && d > 0.01) {
            const push = (1 - d / reach) * (0.35 + Math.min(cursor.speed / 18, 1.6));
            b.vx += (ex / d) * push * dt;
            b.vy += (ey / d) * push * dt;
          }
        }

        b.vx *= damp;
        b.vy *= damp;
        b.x = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, b.x + b.vx * dt));
        b.y = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, b.y + b.vy * dt));
      });
      apply();
      raf = requestAnimationFrame(frame);
    };

    const running = () => wideMq.matches && !reducedMq.matches && inView && !document.hidden;

    const sync = () => {
      if (running()) {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
        return;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (reducedMq.matches) {
        for (const b of bodies) b.x = b.y = b.vx = b.vy = 0;
        apply();
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!cursor.active) {
        cursor.prevX = e.clientX;
        cursor.prevY = e.clientY;
        cursor.speed = 0;
      }
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.active = true;
    };
    const onLeave = () => {
      cursor.active = false;
    };

    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1]?.isIntersecting ?? true;
      sync();
    });
    io.observe(section);
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    document.addEventListener("visibilitychange", sync);
    wideMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", sync);
      wideMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] hidden xl:block">
      {BADGES.map((badge, i) => {
        const Icon = badge.icon;
        return (
          <div
            key={badge.title}
            ref={(el) => {
              badgeRefs.current[i] = el;
            }}
            data-antigravity-badge=""
            className={`absolute ${badge.position} flex w-[192px] items-start gap-2.5 rounded-2xl border border-[#0F4C3A]/12 bg-white/80 px-3.5 py-2.5 text-left shadow-[0_8px_24px_-10px_rgba(15,76,58,0.14)] backdrop-blur-md will-change-transform`}
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E6F1EC] text-[#0F4C3A]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-snug text-[#0F172A]">{badge.title}</span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-[#475569]">{badge.text}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
