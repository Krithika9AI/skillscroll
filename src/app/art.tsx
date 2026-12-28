"use client";

/* eslint-disable @next/next/no-img-element -- the pictures are small SVG files, so they need no resizing */

import type { CSSProperties } from "react";
import { fills, pattern } from "./scenes";
import { numberFor, type Look } from "./themes";
import type { Topic } from "./topics";

export function Pattern({ number, className = "" }: { number: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      preserveAspectRatio={fills(number) ? "xMidYMid slice" : "xMidYMid meet"}
      className={`block ${className}`}
      fill="none"
    >
      <g stroke="currentColor" strokeLinecap="round">
        {pattern(number).map((layer) => (
          <path key={layer.size} d={layer.path} strokeWidth={layer.size * 2} />
        ))}
      </g>
    </svg>
  );
}

export function TopicArt({ topic, fit = "object-cover" }: { topic: Topic; fit?: string }) {
  if (topic.art)
    return (
      <img
        src={`/art/${topic.art}.svg`}
        alt=""
        className={`absolute inset-0 h-full w-full object-bottom ${fit}`}
      />
    );
  return (
    <Pattern
      number={numberFor(topic.id)}
      className="absolute inset-x-0 bottom-0 mx-auto h-[72%] w-full translate-y-[8%]"
    />
  );
}

// The title of a cover. Its size follows the width of the box it sits in.
export function CoverTitle({
  topic,
  text,
  as: Tag = "span",
  scale = 1,
}: {
  topic: Topic;
  text: string;
  as?: "span" | "h1";
  scale?: number;
}) {
  const { look } = topic;
  const latin = /^[\u0000-\u024F\u2010-\u203A]*$/.test(text);
  const longest = Math.max(...text.split(/\s+/).map((word) => [...word].length));
  // Long words get smaller letters, so they never leave the cover.
  const size = latin
    ? Math.min(look.size, (look.size * 11) / Math.max(longest, 11), (look.size * 34) / Math.max(text.length, 34))
    : longest > 13 || [...text].length > 26
      ? 28
      : 36;
  const style: CSSProperties = {
    fontSize: `${((size / 400) * 100 * scale).toFixed(2)}cqw`,
    fontWeight: latin ? look.weight : 700,
    letterSpacing: latin ? look.spacing : "-0.01em",
    lineHeight: latin ? look.height : 1.25,
    fontStyle: latin && look.italic ? "italic" : undefined,
    fontFamily: latin ? `'${look.font}', sans-serif` : "var(--indic)",
    fontVariationSettings: latin && look.font === "Archivo" ? "'wdth' 125" : undefined,
  };
  return (
    <Tag className="block text-balance" style={style}>
      {text}
    </Tag>
  );
}

export function coverColors(look: Look): CSSProperties {
  return { background: look.cover, color: look.ink };
}

export function Cover({ topic, title, className = "" }: { topic: Topic; title: string; className?: string }) {
  return (
    <span
      className={`relative block aspect-[4/5] w-full overflow-hidden rounded [container-type:inline-size] ${topic.id === "space" ? "ring-1 ring-inset ring-[#29313D]" : ""} ${className}`}
      style={coverColors(topic.look)}
    >
      <TopicArt topic={topic} />
      <span className="absolute inset-x-[6.5%] top-[5.5%]">
        <CoverTitle topic={topic} text={title} />
      </span>
    </span>
  );
}

// Fills the screen with dots for a moment after a right answer.
export function Burst() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: 90 }, (_, i) => {
        const angle = i * 2.39996;
        const far = 12 + ((i * 17) % 50);
        const size = 6 + ((i * 13) % 20);
        const style = {
          "--x": `${Math.cos(angle) * far}vw`,
          "--y": `${Math.sin(angle) * far}vh`,
          width: size,
          height: size,
          background: i % 3 ? "var(--accent)" : "var(--ink)",
          animationDelay: `${(i % 6) * 30}ms`,
        } as CSSProperties;
        return <span key={i} className="burst absolute left-1/2 top-1/2 rounded-full" style={style} />;
      })}
    </div>
  );
}
