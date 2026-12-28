"use client";

import { useEffect, useRef } from "react";

// While cards are being made, dots fly past as if we are moving forward.
export default function Sky({ colors }: { colors: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = colors.join(",");

  useEffect(() => {
    const paint = canvas.current?.getContext("2d");
    if (!canvas.current || !paint) return;
    const board = canvas.current;
    const inks = list.split(",");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from({ length: 420 }, (_, i) => ({
      angle: i * 2.39996,
      far: 0.08 + ((i * 61) % 97) / 97,
      deep: ((i * 137) % 421) / 421,
      ink: inks[i % 7 === 0 ? 1 % inks.length : 0],
    }));
    let frame = 0;
    let last = performance.now();
    const start = last;

    function size() {
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      board.width = board.clientWidth * sharp;
      board.height = board.clientHeight * sharp;
    }

    function draw(time: number) {
      const passed = Math.min(time - last, 50) / 1000;
      last = time;
      const speed = 0.12 + 0.5 * Math.min(1, (time - start) / 1400);
      const reach = Math.hypot(board.width, board.height) / 2;
      paint!.clearRect(0, 0, board.width, board.height);
      for (const dot of dots) {
        dot.deep -= speed * passed;
        if (dot.deep <= 0.03) dot.deep += 0.97;
        const away = (dot.far * reach * 0.2) / dot.deep;
        if (away > reach * 1.1) continue;
        const x = board.width / 2 + Math.cos(dot.angle) * away;
        const y = board.height / 2 + Math.sin(dot.angle) * away;
        paint!.globalAlpha = Math.min(1, (1 - dot.deep) * 1.6);
        paint!.fillStyle = dot.ink;
        paint!.beginPath();
        paint!.arc(x, y, Math.min(reach * 0.022, (reach * 0.0021) / dot.deep), 0, 7);
        paint!.fill();
      }
      if (!calm) frame = requestAnimationFrame(draw);
    }

    size();
    window.addEventListener("resize", size);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
    };
  }, [list]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
