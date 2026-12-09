"use client";

import { useEffect, useRef } from "react";

type Dot = {
  x: number;
  y: number;
  r: number;
  a: number;
  vx: number;
  vy: number;
  depth: number;
};

// Warna titik mengikuti aksen tema aktif (cyan gelap/terang), bukan putih/hitam tetap.
function readAccent(): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-accent")
    .trim();
  return value || "#22d3ee";
}

// Titik-titik halus yang melayang pelan di belakang halaman (canvas 2D, tanpa library).
// Hemat: jumlah titik dibatasi, DPR maks 2, berhenti sendiri saat tab tersembunyi (rAF),
// dan diam (digambar sekali) bila pengguna memilih prefers-reduced-motion.
export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let color = readAccent();
    let raf = 0;
    let last = 0;
    // Target dan posisi geser (parallax) mengikuti kursor; di layar sentuh tetap 0.
    const target = { x: 0, y: 0 };
    const offset = { x: 0, y: 0 };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(24, Math.min(80, Math.round((w * h) / 18000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 1.5,
        a: 0.35 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        depth: 0.5 + Math.random() * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const d of dots) {
        ctx.globalAlpha = d.a;
        ctx.beginPath();
        ctx.arc(d.x + offset.x * d.depth, d.y + offset.y * d.depth, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      for (const d of dots) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        // Keluar dari satu sisi, masuk dari sisi seberang.
        if (d.x < -4) d.x = w + 4;
        else if (d.x > w + 4) d.x = -4;
        if (d.y < -4) d.y = h + 4;
        else if (d.y > h + 4) d.y = -4;
      }
      offset.x += (target.x - offset.x) * 0.05 * dt;
      offset.y += (target.y - offset.y) * 0.05 * dt;
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (motionQuery.matches) {
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const onResize = () => {
      build();
      start();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target.x = (e.clientX - w / 2) * -0.02;
      target.y = (e.clientY - h / 2) * -0.02;
    };

    // Ganti warna saat tema diubah (atribut data-theme pada <html>).
    const observer = new MutationObserver(() => {
      color = readAccent();
      if (motionQuery.matches) draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    build();
    start();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    motionQuery.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      motionQuery.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[-1] h-full w-full"
    />
  );
}
