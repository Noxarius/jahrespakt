"use client";

import { useEffect, useRef } from "react";

// Pointer magic for the landscape:
// 1. Parallax: eases --mx / --my (-1…1) on <html>; every layer of the
//    mountains moves by its own depth.
// 2. Snowfall: flakes drift down and swirl away around the cursor.
// Off with prefers-reduced-motion; pauses when the tab is hidden.

type Flake = { x: number; y: number; vx: number; vy: number; r: number; fall: number; phase: number };

const RADIUS = 140; // px around the pointer that pushes the snow
const PUSH = 0.55;
const SWIRL = 0.35;

function makeFlakes(width: number, height: number): Flake[] {
  const count = Math.round(Math.min(140, (width * height) / 10000));
  return Array.from({ length: count }, () => {
    const r = 1.2 + Math.random() ** 2 * 3;
    return { x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0, r, fall: 0.25 + r * 0.28, phase: Math.random() * Math.PI * 2 };
  });
}

export function MountainMotion() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let pointer: { x: number; y: number } | null = null;
    let target = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let frame = 0;
    let t = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = makeFlakes(width, height);
    }

    function step() {
      t += 0.016;
      // Parallax: ease towards the pointer, write the CSS variables.
      eased.x += (target.x - eased.x) * 0.06;
      eased.y += (target.y - eased.y) * 0.06;
      root.style.setProperty("--mx", eased.x.toFixed(4));
      root.style.setProperty("--my", eased.y.toFixed(4));

      ctx!.clearRect(0, 0, width, height);
      for (const f of flakes) {
        if (pointer) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < RADIUS) {
            const force = (1 - d / RADIUS) ** 2;
            f.vx += (dx / d) * force * PUSH - (dy / d) * force * SWIRL;
            f.vy += (dy / d) * force * PUSH + (dx / d) * force * SWIRL;
          }
        }
        f.vx *= 0.94;
        f.vy *= 0.94;
        f.x += f.vx + Math.sin(t * 1.3 + f.phase) * 0.35 * f.r * 0.5 - eased.x * f.r * 0.15;
        f.y += f.vy + f.fall;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x < -6) f.x = width + 6;
        if (f.x > width + 6) f.x = -6;

        // A faint rim keeps the white flakes visible on the pale sky.
        ctx!.fillStyle = "rgba(27, 42, 51, 0.16)";
        ctx!.beginPath();
        ctx!.arc(f.x, f.y + 0.6, f.r + 0.7, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = `rgba(255, 255, 255, ${0.55 + f.r * 0.15})`;
        ctx!.beginPath();
        ctx!.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      frame = requestAnimationFrame(step);
    }

    function start() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(step);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function onMove(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY };
      target = { x: (event.clientX / width) * 2 - 1, y: (event.clientY / height) * 2 - 1 };
    }

    function onLeave() {
      pointer = null;
      target = { x: 0, y: 0 };
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointercancel", onLeave);
    window.addEventListener("blur", onLeave);
    root.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
