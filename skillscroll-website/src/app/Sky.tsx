"use client";

import { useEffect, useRef } from "react";

// The moving background. Space: stars that fly past, and jump to warp speed while cards load.
// Day: clouds that drift by. It stays still for people who turn on Reduce Motion.
export default function Sky({ kind, fast }: { kind: "space" | "day"; fast: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const warp = useRef(fast);

  useEffect(() => {
    warp.current = fast;
  }, [fast]);

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const colors = ["#FFFFFF", "#FFFFFF", "#8FE3E0", "#FFE58A", "#FFB9CB"];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let speed = 0.03;
    const mouse = { x: 0, y: 0 };
    const eye = { x: 0, y: 0 };

    const stars = Array.from({ length: 420 }, (_, i) => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random() * 0.95 + 0.05,
      color: colors[i % colors.length],
    }));
    const clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i + Math.random() * 0.6) / 7,
      y: 0.06 + ((i * 0.37) % 0.86),
      size: 0.5 + Math.random() * 0.9,
    }));

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      element!.width = width * ratio;
      element!.height = height * ratio;
      pen!.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still.matches) draw(0);
    }

    function drawSpace(seconds: number) {
      speed += ((warp.current ? 0.9 : 0.03) - speed) * Math.min(1, seconds * 2.5);
      eye.x += (mouse.x - eye.x) * Math.min(1, seconds * 3);
      eye.y += (mouse.y - eye.y) * Math.min(1, seconds * 3);
      const reach = Math.max(width, height) * 0.5;
      pen!.lineCap = "round";
      for (const star of stars) {
        const before = star.z;
        star.z -= speed * seconds;
        if (star.z <= 0.04) {
          star.z = 1;
          star.x = (Math.random() - 0.5) * 2;
          star.y = (Math.random() - 0.5) * 2;
          continue;
        }
        const shift = (1 - star.z) * 26;
        const x = width / 2 + (star.x / star.z) * reach - eye.x * shift;
        const y = height / 2 + (star.y / star.z) * reach - eye.y * shift;
        const tail = Math.min(1, before + speed * 0.05);
        pen!.globalAlpha = Math.min(1, (1 - star.z) * 1.1 + 0.1) * 0.8;
        pen!.strokeStyle = star.color;
        pen!.lineWidth = (1 - star.z) * 2 + 0.5;
        pen!.beginPath();
        pen!.moveTo(x, y);
        pen!.lineTo(
          width / 2 + (star.x / tail) * reach - eye.x * shift + 0.1,
          height / 2 + (star.y / tail) * reach - eye.y * shift,
        );
        pen!.stroke();
      }
      pen!.globalAlpha = 1;
    }

    function drawDay(seconds: number) {
      pen!.fillStyle = "#FFFFFF";
      for (const cloud of clouds) {
        cloud.x += seconds * (warp.current ? 0.12 : 0.006) * cloud.size;
        if (cloud.x > 1.2) cloud.x = -0.25;
        const x = cloud.x * width;
        const y = cloud.y * height;
        const s = cloud.size * 46;
        pen!.globalAlpha = 0.55;
        pen!.beginPath();
        pen!.arc(x, y, s * 0.6, Math.PI / 2, Math.PI * 1.5);
        pen!.arc(x + s * 0.8, y - s * 0.6, s * 0.8, Math.PI, 0);
        pen!.arc(x + s * 1.9, y - s * 0.3, s * 0.6, Math.PI * 1.4, 0);
        pen!.arc(x + s * 2.3, y + s * 0.1, s * 0.5, -Math.PI / 2, Math.PI / 2);
        pen!.closePath();
        pen!.fill();
      }
      pen!.globalAlpha = 1;
    }

    function draw(seconds: number) {
      pen!.clearRect(0, 0, width, height);
      if (kind === "space") drawSpace(seconds);
      else drawDay(seconds);
    }

    function loop(time: number) {
      const seconds = Math.min(0.05, (time - last) / 1000);
      last = time;
      draw(seconds);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (still.matches) draw(0);
      else frame = requestAnimationFrame(loop);
    }

    function look(event: PointerEvent) {
      mouse.x = (event.clientX / width - 0.5) * 2;
      mouse.y = (event.clientY / height - 0.5) * 2;
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", look);
    still.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", look);
      still.removeEventListener("change", start);
    };
  }, [kind]);

  return (
    <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />
  );
}
