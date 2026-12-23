"use client";

import { useEffect, useRef } from "react";

type Shape = "capsule" | "dot" | "ring";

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
  shape: Shape;
  /** Panjang kapsul, atau jari-jari titik/cincin. */
  size: number;
  thick: number;
  /** Indeks ke COLORS. */
  color: number;
  alpha: number;
  peakAlpha: number;
  peakScale: number;
  /** 0–1: seberapa dekat dengan kursor (dihaluskan). */
  boost: number;
  angle: number;
  stretch: number;
  /** Skala gambar frame ini (dihitung saat pengelompokan). */
  scale: number;
};

type Shockwave = { x: number; y: number; start: number };

/** Dua zamrud + amber; indeks 2 = amber. */
const COLORS = ["#0F4C3A", "#15634D", "#B45309"];
const SHAPES: Shape[] = ["capsule", "dot", "ring"];
const DAMPING = 0.92;
const CURSOR_LERP = 0.16;
const MAGNET_RADIUS = 220;
const ORBIT_INNER = 64;
const ORBIT_OUTER = 92;
const LINK_CURSOR = 180;
const LINK_DISTANCE = 105;
const LINK_MAX = 3;
const LINK_LEVELS = 4;
const LINK_STYLES = Array.from({ length: LINK_LEVELS + 1 }, (_, i) => `rgba(15, 76, 58, ${((0.22 * i) / LINK_LEVELS).toFixed(3)})`);
const HALO_RADIUS = 180;
const FAST_SPEED = 14;
const REPEL_RADIUS = 150;
const BURST_RADIUS = 260;
const WAVE_MAIN = { delay: 0, ms: 520, from: 10, to: 230, alpha: 0.45, lw: [2.2, 0.5], rgb: "15, 76, 58" };
const WAVE_ECHO = { delay: 90, ms: 480, from: 8, to: 175, alpha: 0.32, lw: [1.6, 0.4], rgb: "180, 83, 9" };
const WAVE_TOTAL = Math.max(WAVE_MAIN.delay + WAVE_MAIN.ms, WAVE_ECHO.delay + WAVE_ECHO.ms);
const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button'], [role='tab'], [tabindex]";

function particleCount(width: number) {
  if (width >= 1024) return 210;
  if (width >= 768) return 110;
  return 55;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeParticle(w: number, h: number): Particle {
  const roll = Math.random();
  const shape: Shape = roll < 0.65 ? "capsule" : roll < 0.9 ? "dot" : "ring";
  const angle = Math.random() * Math.PI * 2;
  const speed = rand(0.06, 0.18);
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    dx: Math.cos(angle) * speed,
    dy: Math.sin(angle) * speed,
    ix: 0,
    iy: 0,
    phase: Math.random() * Math.PI * 2,
    freq: rand(0.0004, 0.0009),
    shape,
    size: shape === "capsule" ? rand(5, 11) : shape === "dot" ? rand(1.8, 3.2) : rand(2.8, 4.2),
    thick: shape === "capsule" ? rand(2, 2.5) : 1.2,
    color: Math.random() < 0.18 ? 2 : Math.random() < 0.6 ? 0 : 1,
    alpha: rand(0.24, 0.48),
    peakAlpha: rand(0.85, 1),
    peakScale: rand(1.35, 1.45),
    boost: 0,
    angle,
    stretch: 1,
    scale: 1,
  };
}

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Selisih sudut terpendek (-π..π) agar rotasi kapsul tidak berputar balik. */
function angleDelta(from: number, to: number) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Medan partikel "antigravity" (kapsul berarah, titik, cincin) di latar hero Beranda.
 * Kursor dilacak lewat window agar tetap terbaca saat melintas di atas teks/CTA.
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
    let particles: Particle[] = [];
    const waves: Shockwave[] = [];

    // Struktur yang dipakai ulang tiap frame supaya tidak memicu garbage collection.
    const buckets = new Map<number, Particle[]>();
    const near: Particle[] = [];
    const links: number[] = [];
    const lineBuf: number[][] = Array.from({ length: LINK_LEVELS + 1 }, () => []);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, HALO_RADIUS);
    halo.addColorStop(0, "rgba(15, 76, 58, 0.045)");
    halo.addColorStop(1, "rgba(15, 76, 58, 0)");

    // Posisi kursor di layar (client) + turunan lokal kanvas yang dihaluskan.
    const pointer = { has: false, clientX: 0, clientY: 0 };
    const cursor = { active: false, rawX: 0, rawY: 0, x: 0, y: 0, prevX: 0, prevY: 0, speed: 0, ux: 1, uy: 0 };

    let raf = 0;
    let last = 0;
    let inView = true;

    function running() {
      return !reduced && inView && !document.hidden;
    }

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      if (!running()) draw(performance.now());
    };

    const readCursor = (dt: number) => {
      const rect = canvas.getBoundingClientRect();
      const lx = pointer.clientX - rect.left;
      const ly = pointer.clientY - rect.top;
      const inside = pointer.has && lx >= 0 && ly >= 0 && lx <= rect.width && ly <= rect.height;
      if (inside && !cursor.active) {
        cursor.x = cursor.prevX = lx;
        cursor.y = cursor.prevY = ly;
        cursor.speed = 0;
      }
      cursor.active = inside;
      if (!inside) {
        cursor.speed *= 0.8;
        return;
      }
      cursor.rawX = lx;
      cursor.rawY = ly;
      cursor.x += (lx - cursor.x) * Math.min(CURSOR_LERP * dt, 1);
      cursor.y += (ly - cursor.y) * Math.min(CURSOR_LERP * dt, 1);
      const mx = lx - cursor.prevX;
      const my = ly - cursor.prevY;
      const moved = Math.hypot(mx, my) / dt;
      cursor.speed += (moved - cursor.speed) * 0.35;
      if (moved > 0.5) {
        cursor.ux = mx / (moved * dt);
        cursor.uy = my / (moved * dt);
      }
      cursor.prevX = lx;
      cursor.prevY = ly;
    };

    const step = (dt: number, now: number) => {
      readCursor(dt);
      const fast = cursor.active && cursor.speed > FAST_SPEED;
      const damp = Math.pow(DAMPING, dt);
      const ease = Math.min(0.16 * dt, 1);

      for (const p of particles) {
        let targetBoost = 0;
        let tangent: number | null = null;

        if (cursor.active) {
          const ex = p.x - cursor.x;
          const ey = p.y - cursor.y;
          const d = Math.hypot(ex, ey);
          if (d < MAGNET_RADIUS && d > 0.01) {
            const nx = ex / d;
            const ny = ey / d;
            const falloff = 1 - d / MAGNET_RADIUS;
            targetBoost = smoothstep(falloff * 1.15);
            if (fast) {
              // Sapuan cepat: dorong menyamping menjauhi lintasan kursor, sebanding kecepatan.
              const rx = p.x - cursor.rawX;
              const ry = p.y - cursor.rawY;
              const rd = Math.hypot(rx, ry);
              if (rd < REPEL_RADIUS && rd > 0.01) {
                const along = rx * cursor.ux + ry * cursor.uy;
                let sx = rx - along * cursor.ux;
                let sy = ry - along * cursor.uy;
                const side = Math.hypot(sx, sy);
                if (side < 0.5) {
                  sx = -cursor.uy;
                  sy = cursor.ux;
                } else {
                  sx /= side;
                  sy /= side;
                }
                const push = Math.min((cursor.speed - FAST_SPEED) * 0.07 + 0.9, 4) * (1 - rd / REPEL_RADIUS);
                p.ix += (sx * 0.8 + (rx / rd) * 0.2) * push * dt;
                p.iy += (sy * 0.8 + (ry / rd) * 0.2) * push * dt;
              }
            } else {
              // Gerak pelan/normal: tarik ke pita cincin orbit ±14px di sekitar 78px, plus dorongan tangensial.
              const band = d < ORBIT_INNER ? ORBIT_INNER - d : d > ORBIT_OUTER ? ORBIT_OUTER - d : 0;
              const radial = band * 0.0045 * (0.5 + falloff);
              const swirl = 0.05 * falloff;
              p.ix += (nx * radial - ny * swirl) * dt;
              p.iy += (ny * radial + nx * swirl) * dt;
              tangent = Math.atan2(nx, -ny);
            }
          }
        }

        p.ix *= damp;
        p.iy *= damp;
        const wobble = Math.sin(now * p.freq + p.phase) * 0.12;
        const vx = p.dx + p.ix + wobble * p.dy * 3;
        const vy = p.dy + p.iy - wobble * p.dx * 3;
        p.x += vx * dt;
        p.y += vy * dt;

        p.boost += (targetBoost - p.boost) * ease;
        if (p.shape === "capsule") {
          const heading = tangent !== null && p.boost > 0.25 ? tangent : Math.atan2(vy, vx);
          p.angle += angleDelta(p.angle, heading) * ease;
          const impulse = Math.hypot(p.ix, p.iy);
          const stretchTarget = 1 + Math.min(Math.max((impulse - 1.2) / 3, 0), 0.8);
          p.stretch += (stretchTarget - p.stretch) * Math.min(0.22 * dt, 1);
        }

        const m = 16;
        if (p.x < -m) p.x = w + m;
        else if (p.x > w + m) p.x = -m;
        if (p.y < -m) p.y = h + m;
        else if (p.y > h + m) p.y = -m;
      }

      while (waves.length && now - waves[0].start > WAVE_TOTAL) waves.shift();
    };

    const drawWave = (wave: Shockwave, spec: typeof WAVE_MAIN, now: number) => {
      const t = (now - wave.start - spec.delay) / spec.ms;
      if (t < 0 || t > 1) return;
      const eased = 1 - Math.pow(1 - t, 3);
      ctx.strokeStyle = `rgba(${spec.rgb}, ${(spec.alpha * (1 - t)).toFixed(3)})`;
      ctx.lineWidth = spec.lw[0] + (spec.lw[1] - spec.lw[0]) * t;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, spec.from + (spec.to - spec.from) * eased, 0, Math.PI * 2);
      ctx.stroke();
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const live = cursor.active && !reduced;

      if (live) {
        ctx.save();
        ctx.translate(cursor.x, cursor.y);
        ctx.fillStyle = halo;
        ctx.fillRect(-HALO_RADIUS, -HALO_RADIUS, HALO_RADIUS * 2, HALO_RADIUS * 2);
        ctx.restore();

        // Garis mikro antarpartikel dekat kursor, maksimal 3 koneksi per partikel (dikelompokkan per tingkat alpha).
        near.length = 0;
        for (const p of particles) {
          if (Math.hypot(p.x - cursor.x, p.y - cursor.y) < LINK_CURSOR) near.push(p);
        }
        links.length = near.length;
        links.fill(0);
        for (const buf of lineBuf) buf.length = 0;
        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length && links[i] < LINK_MAX; j++) {
            if (links[j] >= LINK_MAX) continue;
            const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
            if (d >= LINK_DISTANCE) continue;
            links[i]++;
            links[j]++;
            lineBuf[Math.max(1, Math.round((1 - d / LINK_DISTANCE) * LINK_LEVELS))].push(near[i].x, near[i].y, near[j].x, near[j].y);
          }
        }
        ctx.lineWidth = 1;
        for (let level = 1; level <= LINK_LEVELS; level++) {
          const buf = lineBuf[level];
          if (!buf.length) continue;
          ctx.strokeStyle = LINK_STYLES[level];
          ctx.beginPath();
          for (let k = 0; k < buf.length; k += 4) {
            ctx.moveTo(buf[k], buf[k + 1]);
            ctx.lineTo(buf[k + 2], buf[k + 3]);
          }
          ctx.stroke();
        }
      }

      // Partikel dikelompokkan per bentuk, warna, alpha (12 tingkat), dan tebal (0,5px) → sedikit panggilan gambar.
      for (const list of buckets.values()) list.length = 0;
      for (const p of particles) {
        p.scale = 1 + (p.peakScale - 1) * p.boost;
        const alphaQ = Math.round((p.alpha + (p.peakAlpha - p.alpha) * p.boost) * 12);
        const lwQ = p.shape === "capsule" ? Math.round(p.thick * p.scale * 2) : 0;
        const key = ((SHAPES.indexOf(p.shape) * 3 + p.color) * 13 + alphaQ) * 16 + lwQ;
        let list = buckets.get(key);
        if (!list) buckets.set(key, (list = []));
        list.push(p);
      }
      ctx.lineCap = "round";
      for (const [key, list] of buckets) {
        if (!list.length) continue;
        const first = list[0];
        ctx.globalAlpha = Math.floor(key / 16) % 13 / 12;
        ctx.beginPath();
        if (first.shape === "capsule") {
          for (const p of list) {
            const half = (p.size * p.scale * p.stretch) / 2;
            const cx = Math.cos(p.angle) * half;
            const cy = Math.sin(p.angle) * half;
            ctx.moveTo(p.x - cx, p.y - cy);
            ctx.lineTo(p.x + cx, p.y + cy);
          }
          ctx.strokeStyle = COLORS[first.color];
          ctx.lineWidth = (key % 16) / 2;
          ctx.stroke();
        } else {
          for (const p of list) {
            const r = p.size * p.scale;
            ctx.moveTo(p.x + r, p.y);
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          }
          if (first.shape === "dot") {
            ctx.fillStyle = COLORS[first.color];
            ctx.fill();
          } else {
            ctx.strokeStyle = COLORS[first.color];
            ctx.lineWidth = first.thick;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      for (const wave of waves) {
        drawWave(wave, WAVE_MAIN, now);
        drawWave(wave, WAVE_ECHO, now);
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;
      step(dt, now);
      draw(now);
      raf = requestAnimationFrame(frame);
    };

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

    const onPointer = (e: PointerEvent) => {
      pointer.has = true;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.has = false;
    };
    const onPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) pointer.has = false;
    };
    const onBlur = () => {
      pointer.has = false;
    };

    const onClick = (e: MouseEvent) => {
      if (reduced) return;
      const target = e.target as Element | null;
      if (!target || !section.contains(target) || target.closest(INTERACTIVE)) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      waves.push({ x, y, start: performance.now() });
      for (const p of particles) {
        const ex = p.x - x;
        const ey = p.y - y;
        const d = Math.hypot(ex, ey);
        if (d < BURST_RADIUS && d > 0.01) {
          const force = 10 * (1 - d / BURST_RADIUS);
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
          p.boost = 0;
          p.stretch = 1;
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

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onBlur, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("blur", onBlur);
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", sync);
    reducedMq.addEventListener("change", onReducedChange);

    resize();
    sync();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onBlur);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("click", onClick);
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
