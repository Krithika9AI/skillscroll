"use client";

import { useState, type CSSProperties } from "react";
import type { Card } from "./cards";
import { useMic } from "./hooks";
import type { Scene } from "./scenes";
import type { ThemeName } from "./themes";

export const FOCUS =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]";

const STICKERS = ["#C9182F", "#0B6E5A", "#8FD0F5", "#7C5CE0"];
const PAPER: CSSProperties = {
  backgroundColor: "#FFFFFF",
  backgroundImage:
    "linear-gradient(90deg, transparent 30px, #E5637A 30px, #E5637A 32px, transparent 32px), repeating-linear-gradient(180deg, transparent 0 31px, #C9DAF7 31px 32px)",
};
const HAND: CSSProperties = { fontFamily: "Kalam, var(--indic), cursive" };

const ICONS = {
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21",
  stop: "M7 7h10v10H7z",
  sound: "M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.500 16.500 21 21",
};

export function Icon({ name, size = 22 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Picture({ scene, className = "" }: { scene: Scene; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 380 300"
      className={`block h-full w-full overflow-visible ${className}`}
      dangerouslySetInnerHTML={{ __html: scene.art }}
    />
  );
}

// The box where people type or say what they want to learn.
export function Ask({ onAsk, big = false }: { onAsk: (skill: string) => void; big?: boolean }) {
  const [text, setText] = useState("");
  const mic = useMic((heard) => {
    setText(heard);
    onAsk(heard);
  });
  const id = big ? "ask-big" : "ask-small";
  const hint = {
    idle: "Type or say any skill",
    listening: "Listening. Tap to stop",
    thinking: "Working out what you said",
  }[mic.state];
  return (
    <div className="w-full">
      <form
        className={`flex items-center gap-1 rounded-full border-2 border-[var(--line)] bg-[var(--bg)] p-1 focus-within:border-[var(--button)] ${big ? "h-16" : "h-12"}`}
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) onAsk(text.trim());
        }}
      >
        <label htmlFor={id} className="sr-only">
          What do you want to learn?
        </label>
        <input
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={100}
          placeholder={hint}
          autoComplete="off"
          className={`h-full min-w-0 flex-1 bg-transparent px-4 font-medium text-[var(--ink)] outline-none placeholder:text-[var(--soft)] ${big ? "text-lg lg:text-xl" : "text-base"}`}
        />
        <button
          type="button"
          onClick={mic.toggle}
          disabled={mic.state === "thinking"}
          aria-label={mic.state === "listening" ? "Stop listening" : "Say it in any language"}
          className={`flex h-full aspect-square flex-none items-center justify-center rounded-full ${FOCUS} ${
            mic.state === "listening"
              ? "animate-pulse bg-[#E24C5E] text-white motion-reduce:animate-none"
              : "text-[var(--ink)] hover:bg-[var(--chip)] hover:text-[var(--chip-ink)]"
          } disabled:opacity-50`}
        >
          <Icon name={mic.state === "listening" ? "stop" : "mic"} />
        </button>
        <button
          type="submit"
          className={`h-full flex-none rounded-full bg-[var(--button)] px-5 font-bold text-[var(--button-ink)] ${FOCUS} ${big ? "text-lg" : "text-base"}`}
        >
          Learn
        </button>
      </form>
      {mic.problem && (
        <p role="alert" className="mt-2 px-4 text-base">
          {mic.problem}
        </p>
      )}
    </div>
  );
}

// Shows "1. Do this" lines as numbered steps, and anything else as normal text.
function CardText({ text, hand }: { text: string; hand: boolean }) {
  const style = hand ? HAND : undefined;
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const isSteps = lines.length > 1 && lines.every((line) => /^\d+[.)]\s/.test(line));
  if (!isSteps)
    return (
      <p
        className="max-w-[60ch] whitespace-pre-line text-lg leading-snug lg:text-xl lg:leading-normal"
        style={style}
      >
        {text}
      </p>
    );
  return (
    <ol className="flex max-w-[60ch] flex-col gap-2 text-lg leading-snug lg:text-xl" style={style}>
      {lines.map((line, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#FFE58A] text-lg font-extrabold text-[#14103A]"
          >
            {i + 1}
          </span>
          <span className="pt-0.5">{line.replace(/^\d+[.)]\s*/, "")}</span>
        </li>
      ))}
    </ol>
  );
}

export function LessonCard({
  card,
  scene,
  theme,
  index,
  sound,
  onListen,
}: {
  card: Card;
  scene: Scene;
  theme: ThemeName;
  index: number;
  sound: "loading" | "playing" | null;
  onListen: () => void;
}) {
  const [showWhy, setShowWhy] = useState(false);
  const paper = theme === "notebook";
  const button = `flex h-11 items-center gap-2 rounded-full px-5 text-[17px] font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]`;
  return (
    <article
      className={`flex snap-start flex-col lg:mb-5 lg:min-h-[calc(100%-72px)] lg:justify-center lg:gap-6 xl:flex-row xl:items-center xl:justify-start xl:gap-8 lg:rounded-[28px] lg:p-10 ${
        paper
          ? "mb-3 min-h-[calc(100%-52px)] gap-4 rounded-xl p-5"
          : "min-h-[calc(100%-96px)] gap-3 px-1 pb-5 lg:bg-[var(--panel)]"
      }`}
      style={paper ? PAPER : undefined}
    >
      {paper ? (
        <div
          className="h-[26vh] min-h-[150px] flex-auto rounded-md p-1.5 lg:ml-6 lg:h-[34vh] lg:flex-none xl:h-[50vh] xl:flex-1"
          style={{
            background: STICKERS[index % STICKERS.length],
            transform: `rotate(${index % 2 ? 1.5 : -1.5}deg)`,
          }}
        >
          <div className="h-full overflow-hidden rounded-[3px] border-2 border-[#FFC629] p-2">
            <Picture scene={scene} />
          </div>
        </div>
      ) : (
        <div className="aspect-[380/300] max-h-[42vh] w-full flex-none lg:max-h-[34vh] xl:max-h-[60vh] xl:w-auto xl:flex-1 xl:scale-110">
          <Picture scene={scene} />
        </div>
      )}
      <div
        className={`flex flex-none flex-col gap-3 text-[var(--text)] lg:min-w-0 lg:gap-5 xl:flex-1 ${paper ? "pl-6 xl:pl-0" : ""}`}
      >
        <h2 className="text-balance break-words text-[2.1rem] font-extrabold leading-[1.08] tracking-tight lg:text-[clamp(2.4rem,3.4vw,3.6rem)]">
          {card.title}
        </h2>
        <CardText text={card.body} hand={paper} />
        {card.example && (
          <p
            className={`max-w-[60ch] whitespace-pre-wrap break-words rounded-xl bg-[var(--box)] text-[17px] font-semibold leading-normal text-[var(--box-ink)] lg:text-lg ${paper ? "" : "px-4 py-3"}`}
          >
            {card.example}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onListen}
            className={`${button} bg-[var(--button)] text-[var(--button-ink)]`}
          >
            <Icon name={sound ? "stop" : "sound"} size={20} />
            {sound === "loading" ? "Getting the voice" : sound === "playing" ? "Stop" : "Listen"}
          </button>
          {card.why && !showWhy && (
            <button
              type="button"
              onClick={() => setShowWhy(true)}
              className={`${button} border-2 border-[var(--text)] text-[var(--text)]`}
            >
              Tell me why
            </button>
          )}
        </div>
        <div aria-live="polite">{showWhy && card.why && <CardText text={card.why} hand={paper} />}</div>
      </div>
    </article>
  );
}

// The panel that shows which Sarvam model did what for this card.
export function Behind({ card }: { card: Card }) {
  const useful = card.useful === undefined ? null : Math.round((card.useful / 3) * 100);
  const hard =
    card.hard === undefined ? null : card.hard < 0.7 ? "Easy" : card.hard < 1.4 ? "Medium" : "Hard";
  return (
    <dl className="flex flex-col gap-4 text-base leading-snug">
      {useful !== null && (
        <div>
          <dt className="text-[var(--soft)]">Sarvam Prism says it is</dt>
          <dd className="mt-1 text-lg font-bold">
            {useful}% useful{hard && `, ${hard.toLowerCase()}`}
          </dd>
          <dd aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--chip)]">
            <span
              className="block h-full rounded-full bg-[var(--button)] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${useful}%` }}
            />
          </dd>
        </div>
      )}
      <div>
        <dt className="text-[var(--soft)]">Where it comes from</dt>
        <dd className="text-lg font-bold">
          {useful !== null || card.hard !== undefined
            ? "Written by Sarvam 105B"
            : card.checked
              ? "A saved fact with a source"
              : "Our saved cards"}
        </dd>
        {card.checked && (
          <dd>
            <a
              href={card.checked}
              target="_blank"
              rel="noreferrer"
              className={`underline underline-offset-4 ${FOCUS}`}
            >
              Open the source
            </a>
          </dd>
        )}
      </div>
      {card.by && (
        <div>
          <dt className="text-[var(--soft)]">Retold in {card.language} by</dt>
          <dd className="text-lg font-bold">{card.by}</dd>
        </div>
      )}
    </dl>
  );
}

export function Choices({
  title,
  name,
  options,
  value,
  onChange,
}: {
  title: string;
  name: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xl font-bold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.id}
            className={`flex h-11 cursor-pointer items-center rounded-full border-2 px-4 text-[17px] font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 ${
              option.id === value
                ? "border-[#14103A] bg-[#14103A] text-white"
                : "border-[#B9B2E6] bg-white text-[#14103A]"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={option.id === value}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
