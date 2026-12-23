"use client";

import { useEffect, useRef } from "react";
import { HandCoins, LayoutGrid, ShieldCheck, type LucideIcon } from "lucide-react";

type Badge = { title: string; text: string; icon: LucideIcon; position: string; side: "left" | "right" };

const BADGES: Badge[] = [
  {
    title: "Garansi Teknis 1\u00A0Tahun",
    text: "WebTech & Assist\u00A0Data",
    icon: ShieldCheck,
    position: "left-4 top-16 xl:left-10",
    side: "left",
  },
  {
    title: "5 Unit Layanan Terpadu",
    text: "Design · Web · Data · Media · AI",
    icon: LayoutGrid,
    position: "right-4 top-2 xl:right-10",
    side: "right",
  },
  {
    title: "Akad Syariah & Transparan",
    text: "Kepemilikan Penuh & Sewa Terkelola",
    icon: HandCoins,
    position: "right-4 -bottom-2 xl:right-10",
    side: "right",
  },
];

const FLOAT = 8;
const MAX_SHIFT = 28;
const MAX_TILT = 6;
const STIFFNESS = 0.05;
const DAMPING = 0.86;
const PUSH_RADIUS = 240;
/** Jarak minimum yang selalu tersisa antara badge dan teks hero, sekalipun badge terdorong maksimal. */
const TEXT_CLEARANCE = 12;

type Body = { x: number; y: number; vx: number; vy: number; phase: number; freq: number; near: number; inward: number };

/** Tiga badge kaca buram di sisi hero (≥1024px) dengan fisika pegas + kemiringan 3D halus. */
export function AntigravityFloatingBadges() {
  const layerRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const section = layer?.closest("section");
    const textRoot = layer?.parentElement;
    if (!layer || !section || !textRoot) return;

    const wideMq = window.matchMedia("(min-width: 1024px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bodies: Body[] = BADGES.map((_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      phase: i * 2.1,
      freq: 0.0007 + i * 0.00013,
      near: 0,
      inward: 0,
    }));
    const pointer = { has: false, x: 0, y: 0, prevX: 0, prevY: 0, speed: 0 };
    let raf = 0;
    let last = 0;
    let inView = true;

    /** Hitung berapa jauh tiap badge boleh bergeser ke arah teks tanpa menabraknya. */
    const measure = () => {
      // Ukur per baris glyph (bukan kotak blok selebar max-w-3xl) agar jarak ke teks akurat.
      const texts: DOMRect[] = [];
      for (const el of textRoot.querySelectorAll("h1, p, a")) {
        if (layer.contains(el)) continue;
        if (el.tagName === "A") {
          texts.push(el.getBoundingClientRect());
          continue;
        }
        const range = document.createRange();
        range.selectNodeContents(el);
        texts.push(...range.getClientRects());
      }
      bodies.forEach((b, i) => {
        const el = badgeRefs.current[i];
        if (!el) return;
        // offset* mengabaikan transform, jadi ini posisi diam badge.
        const base = layer.getBoundingClientRect();
        const left = base.left + el.offsetLeft;
        const right = left + el.offsetWidth;
        const top = base.top + el.offsetTop - MAX_SHIFT;
        const bottom = base.top + el.offsetTop + el.offsetHeight + MAX_SHIFT;
        let gap = Infinity;
        for (const t of texts) {
          if (t.bottom < top || t.top > bottom || t.width === 0) continue;
          gap = Math.min(gap, BADGES[i].side === "left" ? t.left - right : left - t.right);
        }
        b.inward = Math.max(0, Math.min(MAX_SHIFT, gap - TEXT_CLEARANCE));
      });
      layer.dataset.inward = bodies.map((b) => Math.round(b.inward)).join(",");
    };

    const apply = (now: number) => {
      bodies.forEach((b, i) => {
        const el = badgeRefs.current[i];
        if (!el) return;
        if (reducedMq.matches) {
          el.style.transform = "";
          el.style.borderColor = "";
          return;
        }
        const tx = Math.sin(now * b.freq + b.phase) * FLOAT;
        const ty = Math.cos(now * b.freq * 1.3 + b.phase) * FLOAT;
        const tiltY = Math.max(-MAX_TILT, Math.min(MAX_TILT, ((b.x - tx) / 18) * MAX_TILT));
        const tiltX = Math.max(-MAX_TILT, Math.min(MAX_TILT, (-(b.y - ty) / 18) * MAX_TILT));
        el.style.transform = `perspective(800px) translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        el.style.borderColor = `rgba(15, 76, 58, ${(0.12 + 0.13 * b.near).toFixed(3)})`;
      });
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;

      if (pointer.has) {
        const moved = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY) / dt;
        pointer.speed += (moved - pointer.speed) * 0.35;
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
      } else {
        pointer.speed *= 0.8;
      }

      const damp = Math.pow(DAMPING, dt);
      bodies.forEach((b, i) => {
        const el = badgeRefs.current[i];
        const tx = Math.sin(now * b.freq + b.phase) * FLOAT;
        const ty = Math.cos(now * b.freq * 1.3 + b.phase) * FLOAT;
        b.vx += (tx - b.x) * STIFFNESS * dt;
        b.vy += (ty - b.y) * STIFFNESS * dt;

        let near = 0;
        if (pointer.has && el) {
          const base = layer.getBoundingClientRect();
          const ex = base.left + el.offsetLeft + el.offsetWidth / 2 - pointer.x;
          const ey = base.top + el.offsetTop + el.offsetHeight / 2 - pointer.y;
          const d = Math.hypot(ex, ey);
          if (d < PUSH_RADIUS && d > 0.01) {
            near = 1 - d / PUSH_RADIUS;
            const push = near * (1 + Math.min(pointer.speed / 14, 2));
            b.vx += (ex / d) * push * dt;
            b.vy += (ey / d) * push * dt;
          }
        }
        b.near += (near - b.near) * Math.min(0.15 * dt, 1);

        b.vx *= damp;
        b.vy *= damp;
        const minX = BADGES[i].side === "left" ? -MAX_SHIFT : -b.inward;
        const maxX = BADGES[i].side === "left" ? b.inward : MAX_SHIFT;
        const nx = b.x + b.vx * dt;
        b.x = Math.max(minX, Math.min(maxX, nx));
        if (b.x !== nx) b.vx *= -0.3;
        b.y = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, b.y + b.vy * dt));
      });
      apply(now);
      raf = requestAnimationFrame(frame);
    };

    const running = () => wideMq.matches && !reducedMq.matches && inView && !document.hidden;

    const sync = () => {
      if (running()) {
        measure();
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
        for (const b of bodies) b.x = b.y = b.vx = b.vy = b.near = 0;
        apply(performance.now());
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pointer.has) {
        pointer.prevX = e.clientX;
        pointer.prevY = e.clientY;
        pointer.speed = 0;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.has = true;
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) pointer.has = false;
    };
    const onBlur = () => {
      pointer.has = false;
    };

    const ro = new ResizeObserver(() => {
      if (wideMq.matches) measure();
    });
    ro.observe(section);
    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1]?.isIntersecting ?? true;
      sync();
    });
    io.observe(section);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", sync);
    wideMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", sync);
      wideMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] hidden lg:block">
      {BADGES.map((badge, i) => {
        const Icon = badge.icon;
        return (
          <div
            key={badge.title}
            ref={(el) => {
              badgeRefs.current[i] = el;
            }}
            data-antigravity-badge=""
            className={`absolute ${badge.position} flex w-[160px] items-start gap-2.5 rounded-2xl border border-[#0F4C3A]/12 bg-white/80 px-3.5 py-2.5 text-left shadow-[0_8px_24px_-10px_rgba(15,76,58,0.14)] backdrop-blur-md will-change-transform xl:w-[192px]`}
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E6F1EC] text-[#0F4C3A]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-snug text-[#0F172A]">{badge.title}</span>
              <span className="mt-0.5 hidden text-[11.5px] leading-snug text-[#475569] xl:block">{badge.text}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
