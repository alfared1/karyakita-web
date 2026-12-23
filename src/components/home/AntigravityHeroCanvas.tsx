"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  /** Arah melayang dasar (px per frame 60fps). */
  dx: number;
  dy: number;
  /** Kecepatan tambahan dari kursor atau klik; diredam tiap frame. */
  ix: number;
  iy: number;
  phase: number;
  freq: number;
  r: number;
  color: string;
  alpha: number;
  ring: boolean;
};

type Shockwave = { x: number; y: number; start: number };

const EMERALD = ["#0F4C3A", "#15634D"];
const AMBER = "#B45309";
const DAMPING = 0.94;
const CURSOR_LERP = 0.08;
const MAGNET_RADIUS = 150;
const ORBIT_RADIUS = 68;
const LINK_DISTANCE = 90;
const FAST_SPEED = 14;
const REPEL_RADIUS = 120;
const BURST_RADIUS = 220;
const WAVE_MS = 550;
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button'], [role='tab'], [tabindex]";

function particleCount(width: number) {
  if (width >= 1024) return 110;
  if (width >= 768) return 70;
  return 38;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeParticle(w: number, h: number): Particle {
  const amber = Math.random() < 0.15;
  const ring = !amber && Math.random() < 0.22;
  const angle = Math.random() * Math.PI * 2;
  const speed = rand(0.05, 0.16);
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    dx: Math.cos(angle) * speed,
    dy: Math.sin(angle) * speed,
    ix: 0,
    iy: 0,
    phase: Math.random() * Math.PI * 2,
    freq: rand(0.0004, 0.0009),
    r: amber ? rand(1.5, 2.5) : ring ? rand(2.2, 3.0) : rand(1.3, 2.6),
    color: amber ? AMBER : EMERALD[Math.random() < 0.6 ? 0 : 1],
    alpha: amber ? rand(0.2, 0.4) : rand(0.16, 0.44),
    ring,
  };
}

/**
 * Medan partikel "antigravity" di latar hero Beranda. Kanvas tidak menerima event;
 * kursor, sentuhan, dan klik didengarkan pada <section> induknya.
 */
export function AntigravityHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedMq.matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const waves: Shockwave[] = [];

    // Kursor: posisi mentah, posisi halus (lerp), dan kecepatan (px/frame).
    const cursor = { active: false, rawX: 0, rawY: 0, x: 0, y: 0, prevX: 0, prevY: 0, speed: 0, ux: 1, uy: 0 };

    let raf = 0;
    let last = 0;
    let inView = true;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = particleCount(window.innerWidth);
      if (particles.length !== count || w === 0) {
        particles = Array.from({ length: count }, () => makeParticle(nextW, nextH));
      } else {
        const sx = nextW / w;
        const sy = nextH / h;
        for (const p of particles) {
          p.x *= sx;
          p.y *= sy;
        }
      }
      w = nextW;
      h = nextH;
      canvas.dataset.particles = String(particles.length);
      if (reduced || !running()) draw(performance.now());
    };

    const step = (dt: number, now: number) => {
      if (cursor.active) {
        cursor.x += (cursor.rawX - cursor.x) * CURSOR_LERP * dt;
        cursor.y += (cursor.rawY - cursor.y) * CURSOR_LERP * dt;
        const mx = cursor.rawX - cursor.prevX;
        const my = cursor.rawY - cursor.prevY;
        const moved = Math.hypot(mx, my) / dt;
        cursor.speed += (moved - cursor.speed) * 0.35;
        if (moved > 0.5) {
          cursor.ux = mx / (moved * dt);
          cursor.uy = my / (moved * dt);
        }
        cursor.prevX = cursor.rawX;
        cursor.prevY = cursor.rawY;
      } else {
        cursor.speed *= 0.8;
      }
      const fast = cursor.active && cursor.speed > FAST_SPEED;
      const damp = Math.pow(DAMPING, dt);

      for (const p of particles) {
        if (cursor.active) {
          if (fast) {
            // Sapuan cepat: dorong menyamping menjauhi lintasan kursor, sebanding kecepatan.
            const ex = p.x - cursor.rawX;
            const ey = p.y - cursor.rawY;
            const d = Math.hypot(ex, ey);
            if (d < REPEL_RADIUS && d > 0.01) {
              const along = ex * cursor.ux + ey * cursor.uy;
              let sx = ex - along * cursor.ux;
              let sy = ey - along * cursor.uy;
              const side = Math.hypot(sx, sy);
              if (side < 0.5) {
                sx = -cursor.uy;
                sy = cursor.ux;
              } else {
                sx /= side;
                sy /= side;
              }
              const push = Math.min((cursor.speed - FAST_SPEED) * 0.05 + 0.6, 3) * (1 - d / REPEL_RADIUS);
              p.ix += (sx * 0.8 + (ex / d) * 0.2) * push * dt;
              p.iy += (sy * 0.8 + (ey / d) * 0.2) * push * dt;
            }
          } else {
            // Gerak pelan: cincin orbit magnetis di sekitar kursor.
            const ex = p.x - cursor.x;
            const ey = p.y - cursor.y;
            const d = Math.hypot(ex, ey);
            if (d < MAGNET_RADIUS && d > 0.01) {
              const nx = ex / d;
              const ny = ey / d;
              const falloff = 1 - d / MAGNET_RADIUS;
              const radial = (ORBIT_RADIUS - d) * 0.0022 * (0.4 + falloff);
              p.ix += (nx * radial - ny * 0.03 * falloff) * dt;
              p.iy += (ny * radial + nx * 0.03 * falloff) * dt;
            }
          }
        }

        p.ix *= damp;
        p.iy *= damp;
        const drift = Math.sin(now * p.freq + p.phase) * 0.12;
        p.x += (p.dx + p.ix + drift * p.dy * 3) * dt;
        p.y += (p.dy + p.iy - drift * p.dx * 3) * dt;

        const m = 12;
        if (p.x < -m) p.x = w + m;
        else if (p.x > w + m) p.x = -m;
        if (p.y < -m) p.y = h + m;
        else if (p.y > h + m) p.y = -m;
      }

      while (waves.length && now - waves[0].start > WAVE_MS) waves.shift();
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      // Garis mikro hanya di antara partikel dalam radius interaksi kursor.
      if (cursor.active && !reduced) {
        const near = particles.filter((p) => Math.hypot(p.x - cursor.x, p.y - cursor.y) < MAGNET_RADIUS);
        ctx.strokeStyle = "rgba(15, 76, 58, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length; j++) {
            if (Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y) < LINK_DISTANCE) {
              ctx.moveTo(near[i].x, near[i].y);
              ctx.lineTo(near[j].x, near[j].y);
            }
          }
        }
        ctx.stroke();
      }

      for (const p of particles) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.ring) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      for (const wave of waves) {
        // Timestamp rAF bisa sedikit lebih awal dari waktu klik, jadi progres dijepit ke 0–1.
        const t = Math.max(0, Math.min((now - wave.start) / WAVE_MS, 1));
        const eased = 1 - Math.pow(1 - t, 3);
        ctx.strokeStyle = `rgba(15, 76, 58, ${(0.2 * (1 - t)).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, 8 + (180 - 8) * eased, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;
      step(dt, now);
      draw(now);
      raf = requestAnimationFrame(frame);
    };

    function running() {
      return !reduced && inView && !document.hidden;
    }

    const sync = () => {
      canvas.dataset.motion = reduced ? "static" : running() ? "live" : "paused";
      if (running()) {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const localPoint = (e: PointerEvent | MouseEvent) => {
      const rect = section.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onMove = (e: PointerEvent) => {
      const pt = localPoint(e);
      if (!cursor.active) {
        cursor.x = cursor.prevX = pt.x;
        cursor.y = cursor.prevY = pt.y;
        cursor.speed = 0;
      }
      cursor.rawX = pt.x;
      cursor.rawY = pt.y;
      cursor.active = true;
    };

    const onLeave = () => {
      cursor.active = false;
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") cursor.active = false;
    };

    const onClick = (e: MouseEvent) => {
      if (reduced) return;
      const target = e.target as Element | null;
      if (target?.closest(INTERACTIVE)) return;
      const pt = localPoint(e);
      waves.push({ x: pt.x, y: pt.y, start: performance.now() });
      for (const p of particles) {
        const ex = p.x - pt.x;
        const ey = p.y - pt.y;
        const d = Math.hypot(ex, ey);
        if (d < BURST_RADIUS && d > 0.01) {
          const force = 7 * (1 - d / BURST_RADIUS);
          p.ix += (ex / d) * force;
          p.iy += (ey / d) * force;
        }
      }
    };

    const onReducedChange = () => {
      reduced = reducedMq.matches;
      if (reduced) {
        waves.length = 0;
        for (const p of particles) {
          p.ix = 0;
          p.iy = 0;
        }
      }
      sync();
      if (reduced) draw(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(section);
    const io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1]?.isIntersecting ?? true;
      sync();
    });
    io.observe(section);

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerdown", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    section.addEventListener("pointerup", onUp, { passive: true });
    section.addEventListener("pointercancel", onLeave, { passive: true });
    section.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", sync);
    reducedMq.addEventListener("change", onReducedChange);

    resize();
    sync();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerup", onUp);
      section.removeEventListener("pointercancel", onLeave);
      section.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", sync);
      reducedMq.removeEventListener("change", onReducedChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-antigravity-canvas=""
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
