"use client";

import { useEffect, useRef } from "react";

const SPACING_DESKTOP = 10;
const SPACING_MOBILE = 16;
const MOBILE_MAX_WIDTH = 768;
const MAGNET_RADIUS = 140;
const MAGNET_RADIUS_SQ = MAGNET_RADIUS * MAGNET_RADIUS;
const PULL = 0.7 * 0.032;
const SPRING = 0.09;
const FRICTION = 0.8;
const BASE_RADIUS = 1.05;
const MAX_RADIUS = 2.1;
// Titik diam: Slate #64748B 32% agar tekstur grid terbaca di atas latar zamrud terang.
const IDLE_RGB = [100, 116, 139] as const;
const IDLE_ALPHA = 0.32;
const ACTIVE_RGB = [15, 76, 58] as const;
const ACTIVE_ALPHA = 0.82;
const IDLE_FILL = `rgba(${IDLE_RGB[0]}, ${IDLE_RGB[1]}, ${IDLE_RGB[2]}, ${IDLE_ALPHA})`;
const REST_EPSILON = 0.01;
const TAU = Math.PI * 2;
// Margin area yang digambar ulang di sekitar titik bergerak; titik terbesar beradius 2.1px.
const DIRTY_PAD = MAX_RADIUS + 2;
// Setengah sisi kotak penghapus titik statis di posisi asal titik yang sedang bergerak.
const ERASE_HALF = BASE_RADIUS + 1.1;

// Warna titik aktif dikuantisasi agar satu path cukup untuk setiap tingkat intensitas.
const LEVELS = 32;
const LEVEL_FILLS: string[] = [];
const LEVEL_RADII: number[] = [];
for (let k = 0; k <= LEVELS; k++) {
  const t = k / LEVELS;
  const r = Math.round(IDLE_RGB[0] + (ACTIVE_RGB[0] - IDLE_RGB[0]) * t);
  const g = Math.round(IDLE_RGB[1] + (ACTIVE_RGB[1] - IDLE_RGB[1]) * t);
  const b = Math.round(IDLE_RGB[2] + (ACTIVE_RGB[2] - IDLE_RGB[2]) * t);
  LEVEL_FILLS.push(`rgba(${r}, ${g}, ${b}, ${(IDLE_ALPHA + (ACTIVE_ALPHA - IDLE_ALPHA) * t).toFixed(3)})`);
  LEVEL_RADII.push(BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * t);
}

type Grid = {
  spacing: number;
  dpr: number;
  width: number;
  height: number;
  cols: number;
  rows: number;
  offsetX: number;
  offsetY: number;
  count: number;
  originX: Float32Array;
  originY: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  level: Uint8Array;
  awake: Uint8Array;
  awakeList: Int32Array;
  awakeCount: number;
  sorted: Int32Array;
  pattern: CanvasPattern | null;
};

export function MagneticDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let inView = true;
    let docVisible = !document.hidden;
    let frameId = 0;
    let running = false;
    let grid: Grid | null = null;
    const pointer = { x: 0, y: 0, has: false };
    // Kotak kotor frame sebelumnya (koordinat CSS), dihapus lagi di frame berikutnya.
    let prevBox: [number, number, number, number] | null = null;
    const counts = new Int32Array(LEVELS + 2);

    const setMotion = (state: "live" | "idle" | "paused" | "static") => {
      if (canvas.dataset.motion !== state) canvas.dataset.motion = state;
    };

    const buildGrid = (width: number, height: number, spacing: number, dpr: number): Grid => {
      const tile = Math.round(spacing * dpr);
      const cols = Math.floor(width / spacing) + 1;
      const rows = Math.floor(height / spacing) + 1;
      const half = tile / 2;
      const offsetX = (Math.round(((width - (cols - 1) * spacing) / 2) * dpr - half) + half) / dpr;
      const offsetY = (Math.round(((height - (rows - 1) * spacing) / 2) * dpr - half) + half) / dpr;
      const count = cols * rows;
      const originX = new Float32Array(count);
      const originY = new Float32Array(count);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          originX[i] = offsetX + c * spacing;
          originY[i] = offsetY + r * spacing;
        }
      }

      const tileCanvas = document.createElement("canvas");
      tileCanvas.width = tile;
      tileCanvas.height = tile;
      const tctx = tileCanvas.getContext("2d");
      let pattern: CanvasPattern | null = null;
      if (tctx) {
        tctx.fillStyle = IDLE_FILL;
        tctx.beginPath();
        tctx.arc(half, half, BASE_RADIUS * dpr, 0, TAU);
        tctx.fill();
        pattern = ctx.createPattern(tileCanvas, "repeat");
        pattern?.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, offsetX - spacing / 2, offsetY - spacing / 2]));
      }

      return {
        spacing,
        dpr,
        width,
        height,
        cols,
        rows,
        offsetX,
        offsetY,
        count,
        originX,
        originY,
        x: Float32Array.from(originX),
        y: Float32Array.from(originY),
        vx: new Float32Array(count),
        vy: new Float32Array(count),
        level: new Uint8Array(count),
        awake: new Uint8Array(count),
        awakeList: new Int32Array(count),
        awakeCount: 0,
        sorted: new Int32Array(count),
        pattern,
      };
    };

    const fillStatic = (g: Grid, x0: number, y0: number, w: number, h: number) => {
      if (g.pattern) {
        ctx.fillStyle = g.pattern;
        ctx.fillRect(x0, y0, w, h);
        return;
      }
      ctx.fillStyle = IDLE_FILL;
      ctx.beginPath();
      for (let i = 0; i < g.count; i++) {
        const ox = g.originX[i];
        const oy = g.originY[i];
        if (ox < x0 - 2 || ox > x0 + w + 2 || oy < y0 - 2 || oy > y0 + h + 2) continue;
        ctx.moveTo(ox + BASE_RADIUS, oy);
        ctx.arc(ox, oy, BASE_RADIUS, 0, TAU);
      }
      ctx.fill();
    };

    const drawAwake = (g: Grid) => {
      const n = g.awakeCount;
      if (!n) return;
      const list = g.awakeList;

      // Hapus titik statis di posisi asal agar tidak tampil dobel dengan titik yang bergerak.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const i = list[k];
        ctx.rect(g.originX[i] - ERASE_HALF, g.originY[i] - ERASE_HALF, ERASE_HALF * 2, ERASE_HALF * 2);
      }
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      counts.fill(0);
      for (let k = 0; k < n; k++) counts[g.level[list[k]] + 1]++;
      for (let l = 1; l <= LEVELS + 1; l++) counts[l] += counts[l - 1];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        g.sorted[counts[g.level[i]]++] = i;
      }

      let k = 0;
      for (let l = 0; l <= LEVELS; l++) {
        const end = counts[l];
        if (k >= end) continue;
        const radius = LEVEL_RADII[l];
        ctx.fillStyle = l === 0 ? IDLE_FILL : LEVEL_FILLS[l];
        ctx.beginPath();
        for (; k < end; k++) {
          const i = g.sorted[k];
          const x = g.x[i];
          const y = g.y[i];
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, TAU);
        }
        ctx.fill();
      }
    };

    const drawFull = () => {
      const g = grid;
      if (!g) return;
      ctx.clearRect(0, 0, g.width, g.height);
      fillStatic(g, 0, 0, g.width, g.height);
      drawAwake(g);
      prevBox = null;
    };

    const sleepAll = () => {
      const g = grid;
      if (!g) return;
      for (let k = 0; k < g.awakeCount; k++) {
        const i = g.awakeList[k];
        g.x[i] = g.originX[i];
        g.y[i] = g.originY[i];
        g.vx[i] = 0;
        g.vy[i] = 0;
        g.level[i] = 0;
        g.awake[i] = 0;
      }
      g.awakeCount = 0;
    };

    const step = () => {
      const g = grid;
      if (!g) return false;

      let cx = 0;
      let cy = 0;
      let active = false;
      if (pointer.has) {
        const rect = canvas.getBoundingClientRect();
        cx = pointer.x - rect.left;
        cy = pointer.y - rect.top;
        active =
          cx > -MAGNET_RADIUS && cx < g.width + MAGNET_RADIUS && cy > -MAGNET_RADIUS && cy < g.height + MAGNET_RADIUS;
      }

      const { spacing, cols, rows, offsetX, offsetY } = g;
      if (active) {
        const reach = MAGNET_RADIUS + spacing;
        const reachSq = reach * reach;
        const c0 = Math.max(0, Math.ceil((cx - reach - offsetX) / spacing));
        const c1 = Math.min(cols - 1, Math.floor((cx + reach - offsetX) / spacing));
        const r0 = Math.max(0, Math.ceil((cy - reach - offsetY) / spacing));
        const r1 = Math.min(rows - 1, Math.floor((cy + reach - offsetY) / spacing));
        for (let r = r0; r <= r1; r++) {
          const dy = offsetY + r * spacing - cy;
          for (let c = c0; c <= c1; c++) {
            const i = r * cols + c;
            if (g.awake[i]) continue;
            const dx = offsetX + c * spacing - cx;
            if (dx * dx + dy * dy > reachSq) continue;
            g.awake[i] = 1;
            g.awakeList[g.awakeCount++] = i;
          }
        }
      }

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let kept = 0;
      for (let k = 0; k < g.awakeCount; k++) {
        const i = g.awakeList[k];
        let x = g.x[i];
        let y = g.y[i];
        let vx = g.vx[i];
        let vy = g.vy[i];
        const ox = g.originX[i];
        const oy = g.originY[i];
        let level = 0;

        if (active) {
          const dx = cx - x;
          const dy = cy - y;
          const distSq = dx * dx + dy * dy;
          if (distSq < MAGNET_RADIUS_SQ) {
            const force = (MAGNET_RADIUS - Math.sqrt(distSq)) / MAGNET_RADIUS;
            const pull = force * PULL;
            vx += dx * pull;
            vy += dy * pull;
            if (force > 0.01) level = Math.max(1, Math.round(force * LEVELS));
          }
        }

        vx = (vx + (ox - x) * SPRING) * FRICTION;
        vy = (vy + (oy - y) * SPRING) * FRICTION;
        x += vx;
        y += vy;

        if (
          level === 0 &&
          Math.abs(x - ox) < REST_EPSILON &&
          Math.abs(y - oy) < REST_EPSILON &&
          Math.abs(vx) < REST_EPSILON &&
          Math.abs(vy) < REST_EPSILON
        ) {
          // Titik sudah diam: kembalikan ke pola statis.
          g.x[i] = ox;
          g.y[i] = oy;
          g.vx[i] = 0;
          g.vy[i] = 0;
          g.level[i] = 0;
          g.awake[i] = 0;
        } else {
          g.x[i] = x;
          g.y[i] = y;
          g.vx[i] = vx;
          g.vy[i] = vy;
          g.level[i] = level;
          g.awakeList[kept++] = i;
        }

        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (ox < minX) minX = ox;
        if (ox > maxX) maxX = ox;
        if (oy < minY) minY = oy;
        if (oy > maxY) maxY = oy;
      }
      g.awakeCount = kept;

      // Gambar ulang hanya area yang berubah; sisa kanvas tetap dari frame sebelumnya.
      let box: [number, number, number, number] | null = null;
      if (minX <= maxX) box = [minX - DIRTY_PAD, minY - DIRTY_PAD, maxX + DIRTY_PAD, maxY + DIRTY_PAD];
      let dirty = box;
      if (prevBox) {
        dirty = dirty
          ? [
              Math.min(dirty[0], prevBox[0]),
              Math.min(dirty[1], prevBox[1]),
              Math.max(dirty[2], prevBox[2]),
              Math.max(dirty[3], prevBox[3]),
            ]
          : prevBox;
      }
      if (dirty) {
        const d = g.dpr;
        const x0 = Math.max(0, Math.floor(dirty[0] * d) / d);
        const y0 = Math.max(0, Math.floor(dirty[1] * d) / d);
        const x1 = Math.min(g.width, Math.ceil(dirty[2] * d) / d);
        const y1 = Math.min(g.height, Math.ceil(dirty[3] * d) / d);
        if (x1 > x0 && y1 > y0) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x0, y0, x1 - x0, y1 - y0);
          ctx.clip();
          ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
          fillStatic(g, x0, y0, x1 - x0, y1 - y0);
          drawAwake(g);
          ctx.restore();
        }
      }
      prevBox = box;

      return active || g.awakeCount > 0;
    };

    const tick = () => {
      frameId = 0;
      if (!running) return;
      if (step()) {
        frameId = requestAnimationFrame(tick);
      } else {
        // Tidak ada titik bergerak dan kursor di luar: loop tidur sampai kursor kembali.
        running = false;
        setMotion("idle");
      }
    };

    const start = () => {
      if (reduced || !inView || !docVisible || !grid) return;
      if (running) return;
      running = true;
      setMotion("live");
      frameId = requestAnimationFrame(tick);
    };

    const stop = (state: "paused" | "static") => {
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      setMotion(state);
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const spacing = width < MOBILE_MAX_WIDTH ? SPACING_MOBILE : SPACING_DESKTOP;
      // Ukuran tile pola dibulatkan ke piksel perangkat agar titik statis dan titik bergerak segaris.
      const dpr = Math.max(1, Math.round(spacing * Math.min(window.devicePixelRatio || 1, 2))) / spacing;
      if (grid && grid.width === width && grid.height === height && grid.dpr === dpr) return;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      grid = buildGrid(width, height, spacing, dpr);
      canvas.dataset.dots = String(grid.count);
      canvas.dataset.spacing = String(grid.spacing);
      drawFull();
      start();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.has = true;
      start();
    };
    const clearPointer = () => {
      pointer.has = false;
    };
    const onPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) clearPointer();
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") clearPointer();
    };
    const onScroll = () => {
      if (pointer.has) start();
    };
    const onVisibility = () => {
      docVisible = !document.hidden;
      if (docVisible) start();
      else if (!reduced) stop("paused");
    };
    const onMotionChange = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        stop("static");
        sleepAll();
        drawFull();
      } else {
        setMotion("idle");
        start();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else if (!reduced) stop("paused");
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(canvas);

    setMotion(reduced ? "static" : "idle");
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    window.addEventListener("blur", clearPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", clearPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden [-webkit-mask-image:radial-gradient(ellipse_85%_75%_at_50%_40%,black_62%,transparent_100%)] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_40%,black_62%,transparent_100%)]"
    >
      <canvas ref={canvasRef} data-magnetic-grid="" className="block h-full w-full" />
    </div>
  );
}
