"use client";

import { useEffect, useRef } from "react";

// A second star layer that reacts to the pointer: nearby stars light up,
// drift away and spring back home; faint "constellation" lines join them
// to the cursor. Canvas so it stays cheap; the loop sleeps when the sky is
// at rest. Static with prefers-reduced-motion.

type Star = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; warm: boolean; glow: number };

const RADIUS = 180; // px around the pointer that stars react to
const PUSH = 0.9;
const SPRING = 0.035;
const DAMPING = 0.86;
const LINK_LIMIT = 6; // max lines to the cursor

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function makeStars(width: number, height: number): Star[] {
  const rand = seeded(1231);
  const count = Math.round(Math.min(160, (width * height) / 9000));
  return Array.from({ length: count }, () => {
    const hx = rand() * width;
    const hy = rand() ** 1.25 * height;
    return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: 0.6 + rand() * 1.1, warm: rand() > 0.8, glow: 0 };
  });
}

export function InteractiveStars() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars: Star[] = [];
    let width = 0;
    let height = 0;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = makeStars(width, height);
      draw();
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      if (pointer) {
        const near = stars
          .map((s) => ({ s, d: Math.hypot(s.x - pointer!.x, s.y - pointer!.y) }))
          .filter((n) => n.d < RADIUS * 1.2)
          .sort((a, b) => a.d - b.d)
          .slice(0, LINK_LIMIT);
        for (const { s, d } of near) {
          ctx!.strokeStyle = `rgba(255, 181, 71, ${0.45 * (1 - d / (RADIUS * 1.2))})`;
          ctx!.lineWidth = 0.7;
          ctx!.beginPath();
          ctx!.moveTo(pointer.x, pointer.y);
          ctx!.lineTo(s.x, s.y);
          ctx!.stroke();
        }
      }

      for (const s of stars) {
        const color = s.warm ? "255, 181, 71" : "243, 233, 210";
        if (s.glow > 0.02) {
          const halo = s.r * (4 + s.glow * 6);
          const gradient = ctx!.createRadialGradient(s.x, s.y, 0, s.x, s.y, halo);
          gradient.addColorStop(0, `rgba(${color}, ${0.7 * s.glow})`);
          gradient.addColorStop(1, `rgba(${color}, 0)`);
          ctx!.fillStyle = gradient;
          ctx!.beginPath();
          ctx!.arc(s.x, s.y, halo, 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.fillStyle = `rgba(${color}, ${0.35 + 0.65 * s.glow})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r * (1 + s.glow * 0.8), 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    // Physics step; returns true while anything is still moving.
    function step() {
      let moving = false;
      for (const s of stars) {
        let target = 0;
        if (pointer) {
          const dx = s.x - pointer.x;
          const dy = s.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < RADIUS) {
            const force = (1 - d / RADIUS) ** 2 * PUSH;
            s.vx += (dx / d) * force;
            s.vy += (dy / d) * force;
            target = 1 - d / RADIUS;
          }
        }
        s.vx = (s.vx + (s.hx - s.x) * SPRING) * DAMPING;
        s.vy = (s.vy + (s.hy - s.y) * SPRING) * DAMPING;
        s.x += s.vx;
        s.y += s.vy;
        s.glow += (target - s.glow) * 0.12;
        if (Math.abs(s.vx) + Math.abs(s.vy) > 0.02 || Math.abs(s.x - s.hx) > 0.2 || s.glow > 0.01) {
          moving = true;
        }
      }
      return moving;
    }

    function loop() {
      const moving = step();
      draw();
      frame = moving || pointer ? requestAnimationFrame(loop) : 0;
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(loop);
    }

    function onMove(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    }

    function onLeave() {
      pointer = null;
      wake();
    }

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onLeave);
      window.addEventListener("pointercancel", onLeave);
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onLeave);
      window.removeEventListener("pointercancel", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
