"use client";

import { useEffect, useRef } from "react";

// The moving background. It speeds up while cards load, as if you are flying in.
// Space: stars. Day: clouds, kites and balloons. Notebook: pages, stickers and pencils.
// It stays still for people who turn on Reduce Motion.

type Kind = "space" | "day" | "notebook";
type Flyer = { x: number; y: number; z: number; shape: number; color: string; turn: number; spin: number };

const INK = "#1D1A4B";
const PAINTS = ["#F0417C", "#FFC629", "#12A594", "#7C5CE0", "#FF8A3D"];

// A random place away from the middle, so nothing covers the words.
function place(flyer: Flyer) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 0.42 + Math.random() * 0.8;
  flyer.x = Math.cos(angle) * distance;
  flyer.y = Math.sin(angle) * distance;
  flyer.turn = Math.random() * Math.PI * 2;
}

function outline(pen: CanvasRenderingContext2D, color: string) {
  pen.fillStyle = color;
  pen.fill();
  pen.stroke();
}

function shape(pen: CanvasRenderingContext2D, points: number[][], color: string) {
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  outline(pen, color);
}

function drawCloud(pen: CanvasRenderingContext2D) {
  pen.fillStyle = "#FFFFFF";
  pen.beginPath();
  pen.moveTo(-32, 6);
  pen.arc(-32, 6, 18, 0, Math.PI * 2);
  pen.moveTo(-8, -8);
  pen.arc(-8, -8, 26, 0, Math.PI * 2);
  pen.moveTo(22, -2);
  pen.arc(22, -2, 21, 0, Math.PI * 2);
  pen.moveTo(42, 9);
  pen.arc(42, 9, 15, 0, Math.PI * 2);
  pen.rect(-32, 4, 74, 20);
  pen.fill();
}

function drawKite(pen: CanvasRenderingContext2D, color: string) {
  shape(
    pen,
    [
      [0, -34],
      [30, 0],
      [0, 38],
      [-30, 0],
    ],
    color,
  );
  shape(
    pen,
    [
      [0, -34],
      [30, 0],
      [0, 0],
    ],
    "#FFFFFF",
  );
  shape(
    pen,
    [
      [0, 38],
      [9, 52],
      [-9, 52],
    ],
    "#FFC629",
  );
}

function drawBalloon(pen: CanvasRenderingContext2D, color: string) {
  shape(
    pen,
    [
      [-9, 44],
      [9, 44],
      [7, 58],
      [-7, 58],
    ],
    "#C97A3A",
  );
  pen.beginPath();
  pen.arc(0, 0, 32, Math.PI * 0.8, Math.PI * 0.2);
  pen.lineTo(9, 42);
  pen.lineTo(-9, 42);
  pen.closePath();
  outline(pen, color);
  pen.beginPath();
  pen.ellipse(0, 4, 12, 36, 0, 0, Math.PI * 2);
  outline(pen, "#FFC629");
}

function drawPage(pen: CanvasRenderingContext2D) {
  shape(
    pen,
    [
      [-28, -36],
      [28, -36],
      [28, 36],
      [-28, 36],
    ],
    "#FFFFFF",
  );
  pen.fillStyle = "#A9C2F0";
  for (let y = -22; y < 34; y += 11) pen.fillRect(-26, y, 52, 1.6);
  pen.fillStyle = "#E5637A";
  pen.fillRect(-17, -35, 1.8, 70);
}

function drawSticker(pen: CanvasRenderingContext2D, color: string) {
  shape(
    pen,
    [
      [-32, -23],
      [32, -23],
      [32, 23],
      [-32, 23],
    ],
    color,
  );
  pen.strokeStyle = "#FFFFFF";
  pen.strokeRect(-27, -18, 54, 36);
  pen.fillStyle = "#FFFFFF";
  pen.beginPath();
  pen.arc(0, 0, 11, 0, Math.PI * 2);
  pen.fill();
}

function drawPencil(pen: CanvasRenderingContext2D, color: string) {
  shape(
    pen,
    [
      [-34, -7],
      [24, -7],
      [24, 7],
      [-34, 7],
    ],
    color,
  );
  shape(
    pen,
    [
      [24, -7],
      [42, 0],
      [24, 7],
    ],
    "#FFE0B0",
  );
  shape(
    pen,
    [
      [-44, -7],
      [-34, -7],
      [-34, 7],
      [-44, 7],
    ],
    "#FF9DB0",
  );
}

export default function Sky({ kind, fast }: { kind: Kind; fast: boolean }) {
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
    const flyers: Flyer[] = Array.from({ length: 34 }, (_, i) => {
      const flyer = {
        x: 0,
        y: 0,
        z: 0.08 + (i / 34) * 0.92,
        shape: i % 3,
        color: PAINTS[i % 5],
        turn: 0,
        spin: Math.random() - 0.5,
      };
      place(flyer);
      return flyer;
    });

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

    function drawFlyers(seconds: number) {
      const calm = kind === "day" ? 0.012 : 0;
      speed += ((warp.current ? 0.75 : calm) - speed) * Math.min(1, seconds * 2.5);
      // 0 when calm, 1 at full speed. The colourful things only appear while flying.
      const flying = Math.min(1, Math.max(0, (speed - calm) / 0.45));
      eye.x += (mouse.x - eye.x) * Math.min(1, seconds * 3);
      eye.y += (mouse.y - eye.y) * Math.min(1, seconds * 3);
      flyers.sort((a, b) => b.z - a.z);
      for (const flyer of flyers) {
        flyer.z -= speed * seconds;
        if (flyer.z <= 0.07) {
          flyer.z += 0.93;
          place(flyer);
        }
        const cloud = kind === "day" && flyer.shape === 0;
        const near = Math.min(1, (flyer.z - 0.07) / 0.1);
        const far = Math.min(1, (1 - flyer.z) / 0.25);
        const alpha = near * far * (cloud ? 0.55 + flying * 0.35 : flying);
        if (alpha <= 0.01) continue;
        const size = (1.05 / flyer.z) * Math.max(0.7, Math.min(1.25, width / 1200));
        const shift = (1 - flyer.z) * 26;
        pen!.save();
        pen!.globalAlpha = alpha;
        pen!.translate(
          width / 2 + (flyer.x / flyer.z) * width * 0.3 - eye.x * shift,
          height / 2 + (flyer.y / flyer.z) * height * 0.34 - eye.y * shift,
        );
        pen!.scale(size, size);
        pen!.lineWidth = 2.5;
        pen!.lineJoin = "round";
        pen!.strokeStyle = INK;
        if (kind === "day") {
          if (cloud) drawCloud(pen!);
          else {
            pen!.rotate(Math.sin(flyer.turn + flyer.z * 6) * 0.3);
            if (flyer.shape === 1) drawKite(pen!, flyer.color);
            else drawBalloon(pen!, flyer.color);
          }
        } else {
          pen!.rotate(flyer.turn + flyer.spin * (1 - flyer.z) * 3);
          if (flyer.shape === 0) drawPage(pen!);
          else if (flyer.shape === 1) drawSticker(pen!, flyer.color);
          else drawPencil(pen!, flyer.color);
        }
        pen!.restore();
      }
    }

    function draw(seconds: number) {
      pen!.clearRect(0, 0, width, height);
      if (kind === "space") drawSpace(seconds);
      else drawFlyers(seconds);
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
