"use client";

import { useState, type ReactNode } from "react";
import { explainAgain, type Card } from "./cards";
import { useMic } from "./hooks";
import type { Say } from "./words";

export const FOCUS =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]";

export const MAIN = `flex min-h-13 items-center justify-center gap-2.5 rounded bg-[var(--accent)] px-6 py-2 text-lg font-medium text-[var(--accent-ink)] lg:text-xl ${FOCUS}`;
export const PLAIN = `flex min-h-13 items-center justify-center gap-2.5 rounded border border-[var(--soft)] px-5 py-2 text-lg lg:text-xl ${FOCUS}`;

const ICONS = {
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21",
  stop: "M7 7h10v10H7z",
  sound: "M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11",
  notes: "M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
  check: "M4 12.500l5 5L20 6.500",
  up: "M12 19V5M6 11l6-6 6 6",
  back: "M15 5l-7 7 7 7",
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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

// The line where people type or say what they study and what they want to build.
export function Ask({ onAsk, say }: { onAsk: (wish: string) => void; say: Say }) {
  const [text, setText] = useState("");
  const mic = useMic((heard) => {
    setText(heard);
    onAsk(heard);
  });
  const hint = {
    idle: say("I study AI, and I want to build robots"),
    listening: say("Listening. Tap to stop"),
    thinking: say("Working out what you said"),
  }[mic.state];
  return (
    <div className="w-full">
      <form
        className="flex items-center gap-2 border-b-2 border-[var(--ink)] pb-2.5 focus-within:border-[var(--accent)]"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) onAsk(text.trim());
        }}
      >
        <label htmlFor="wish" className="sr-only">
          {say("What do you study, and what do you want to build?")}
        </label>
        <input
          id="wish"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={200}
          placeholder={hint}
          autoComplete="off"
          className="h-12 min-w-0 flex-1 text-ellipsis bg-transparent text-xl italic text-[var(--ink)] outline-none placeholder:text-[var(--soft)] placeholder:opacity-100 lg:text-[1.7rem]"
        />
        <button
          type="button"
          onClick={mic.toggle}
          disabled={mic.state === "thinking"}
          aria-label={mic.state === "listening" ? say("Stop listening") : say("Say it in any language")}
          className={`flex h-12 w-12 flex-none items-center justify-center rounded-full ${FOCUS} ${
            mic.state === "listening"
              ? "animate-pulse bg-[var(--ink)] text-[var(--bg)] motion-reduce:animate-none"
              : "hover:bg-[var(--panel)]"
          } disabled:opacity-50`}
        >
          <Icon name={mic.state === "listening" ? "stop" : "mic"} size={25} />
        </button>
        <button
          type="submit"
          aria-label={say("Show my path")}
          className={`flex h-12 w-12 flex-none items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] ${FOCUS}`}
        >
          <Icon name="up" size={24} />
        </button>
      </form>
      {mic.problem && (
        <p role="alert" className="mt-2 text-lg">
          {say(mic.problem)}
        </p>
      )}
    </div>
  );
}

// Shows "1. Do this" lines as numbered steps, and anything else as normal text.
function CardText({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const isSteps = lines.length > 1 && lines.every((line) => /^\d+[.)]\s/.test(line));
  if (!isSteps) return <p className="max-w-[60ch] whitespace-pre-line text-[1.35rem] leading-normal">{text}</p>;
  return (
    <ol className="flex max-w-[60ch] flex-col text-[1.35rem] leading-snug">
      {lines.map((line, i) => (
        <li key={i} className="flex gap-4 border-t border-[var(--line)] py-2.5">
          <span aria-hidden="true" className="w-5 flex-none text-[var(--accent)]">
            {i + 1}
          </span>
          <span>{line.replace(/^\d+[.)]\s*/, "")}</span>
        </li>
      ))}
    </ol>
  );
}

type Sound = "loading" | "playing" | null;

const CARD = "flex flex-col gap-4 border-t border-[var(--line)] py-8 first:border-t-0 first:pt-2";
const SMALL = `flex min-h-11 items-center gap-2 rounded text-lg text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`;

function ListenButton({ sound, say, onClick }: { sound: Sound; say: Say; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={SMALL}>
      <Icon name={sound ? "stop" : "sound"} />
      {sound === "loading" ? say("Getting the voice") : sound === "playing" ? say("Stop") : say("Listen")}
    </button>
  );
}

const isCode = (text: string) => /[=(]/.test(text) && /(print\(|^\s*(for|def|if|import|while) |^\w+ = )/m.test(text);

export function LessonCard({
  card,
  sound,
  say,
  notes,
  onListen,
}: {
  card: Card;
  sound: Sound;
  say: Say;
  notes: boolean;
  onListen: () => void;
}) {
  const [showWhy, setShowWhy] = useState(false);
  const [showMade, setShowMade] = useState(false);
  return (
    <article className={CARD}>
      <h2 className="h-md text-balance break-words">{card.title}</h2>
      <CardText text={card.body} />
      {card.example &&
        (isCode(card.example) ? (
          <pre
            className="overflow-x-auto rounded bg-[#0E131B] px-5 py-4 text-[16px] leading-[1.6] text-[#EAF0F7]"
            style={{ fontFamily: "'JetBrains Mono', ui-monospace, Menlo, monospace" }}
          >
            {card.example}
          </pre>
        ) : (
          <p className="max-w-[60ch] whitespace-pre-wrap break-words rounded bg-[var(--panel)] px-5 py-3.5 text-xl leading-normal">
            {card.example}
          </p>
        ))}
      <div className="flex flex-wrap gap-x-7">
        <ListenButton sound={sound} say={say} onClick={onListen} />
        {card.why && !showWhy && (
          <button type="button" onClick={() => setShowWhy(true)} className={SMALL}>
            {say("Tell me why")}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowMade(!showMade)}
          aria-expanded={showMade}
          className={SMALL}
        >
          {say("Who made this?")}
        </button>
      </div>
      <div aria-live="polite" className="empty:hidden">
        {showWhy && card.why && <CardText text={card.why} />}
      </div>
      {showMade && <Behind card={card} quiz={false} notes={notes} />}
    </article>
  );
}

// The same words always give the same order, so the answers don't jump around.
function mixed(card: Card) {
  const answers = [card.right!, card.wrong1!, card.wrong2!];
  const seed = [...card.question!].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) % 9973, 7);
  return [answers[seed % 3], answers[(seed + 1) % 3], answers[(seed + 2) % 3]];
}

export function QuizCard({
  card,
  level,
  sound,
  say,
  onListen,
  onRight,
}: {
  card: Card;
  level: string;
  sound: Sound;
  say: Say;
  onListen: (text: string) => void;
  onRight: () => void;
}) {
  const [state, setState] = useState<"asking" | "right" | "thinking" | "simpler">("asking");
  const [again, setAgain] = useState({ title: "", body: "", by: "" });
  const answers = mixed(card);
  const words =
    state === "simpler" ? `${again.title}\n${again.body}` : `${card.question}\n${answers.join(".\n")}`;

  async function pick(answer: string) {
    if (answer === card.right) {
      setState("right");
      onRight();
      return;
    }
    setState("thinking");
    try {
      setAgain({ ...(await explainAgain(card, answer, level)), by: "Gemma 4 on Sarvam Token Factory" });
    } catch (problem) {
      console.error(problem);
      setAgain({ title: card.title, body: card.why || card.body, by: "" });
    }
    setState("simpler");
  }

  return (
    <article className={CARD}>
      <div aria-live="polite" className="flex flex-col gap-4 rounded bg-[var(--panel)] p-5 lg:p-6">
        {state === "asking" && (
          <>
            <h2 className="h-sm text-balance break-words">{card.question}</h2>
            <div className="flex flex-col gap-2.5">
              {answers.map((answer) => (
                <button
                  key={answer}
                  type="button"
                  onClick={() => pick(answer)}
                  className={`min-h-13 rounded border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-left text-xl leading-snug hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] ${FOCUS}`}
                >
                  {answer}
                </button>
              ))}
            </div>
          </>
        )}
        {state === "right" && (
          <>
            <h2 className="h-sm text-[var(--accent)]">{say("Yes, that's right")}</h2>
            <p className="text-xl leading-normal">
              {card.question} <strong className="font-medium">{card.right}</strong>
            </p>
          </>
        )}
        {state === "thinking" && (
          <>
            <h2 className="h-sm">{say("Not quite. Let's look at it another way")}</h2>
            <p className="text-xl">{say("A second teacher is finding an easier way to explain it.")}</p>
          </>
        )}
        {state === "simpler" && (
          <>
            <h2 className="h-sm">{again.title}</h2>
            <CardText text={again.body} />
            {again.by && <p className="text-lg text-[var(--soft)]">Explained again by {again.by}</p>}
            <button type="button" onClick={() => setState("asking")} className={`${MAIN} self-start`}>
              {say("Try the question again")}
            </button>
          </>
        )}
        {(state === "asking" || state === "simpler") && (
          <div className="flex">
            <ListenButton sound={sound} say={say} onClick={() => onListen(words)} />
          </div>
        )}
      </div>
    </article>
  );
}

// Asks for a photo or PDF of someone's notes.
export function NotesForm({ say, onFile }: { say: Say; onFile: (file: File, language: string) => void }) {
  const [language, setLanguage] = useState("English");
  return (
    <div className="flex flex-col gap-6 p-6 lg:p-8">
      <div>
        <h2 className="h-md">
          {say("Turn your notes or syllabus into cards")}
        </h2>
        <p className="mt-2 text-lg leading-snug text-[var(--soft)]">
          {say("Use a clear photo or a PDF. Handwriting works too.")}
        </p>
      </div>
      <Choices
        title={say("What are your notes written in?")}
        name="notes-language"
        value={language}
        onChange={setLanguage}
        options={[
          { id: "English", label: "English" },
          { id: "Indian", label: say("An Indian language") },
        ]}
      />
      <label
        className={`${MAIN} cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2`}
      >
        <Icon name="notes" size={26} />
        {say("Choose a photo or PDF")}
        <input
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onFile(file, language);
          }}
        />
      </label>
      <p className="text-lg leading-snug text-[var(--soft)]">
        {say("Your page is sent to Sarvam to be read, so don't use private papers.")}
      </p>
    </div>
  );
}

// The panel that shows which Sarvam model did what for this card.
export function Behind({ card, quiz, notes }: { card: Card; quiz: boolean; notes: boolean }) {
  const useful = card.useful === undefined ? null : Math.round((card.useful / 3) * 100);
  const hard =
    card.hard === undefined ? null : card.hard < 0.7 ? "easy" : card.hard < 1.4 ? "medium" : "hard";
  const byAI = useful !== null || hard !== null;
  const rows: [string, ReactNode][] = [];
  if (quiz) {
    rows.push(["This question", byAI ? "Answer checked by Sarvam Prism" : "One of our saved questions"]);
    rows.push(["If you get stuck", "Gemma 4 explains it again, on Sarvam Token Factory"]);
  } else {
    if (notes) rows.push(["Your notes were read by", "Sarvam Document AI"]);
    if (useful !== null) rows.push(["Sarvam Prism says it is", `${useful}% useful${hard ? `, ${hard}` : ""}`]);
    rows.push([
      "Where it comes from",
      <span key="from">
        {byAI ? "Written by Sarvam 105B" : card.checked ? "A saved fact with a source" : "Our saved cards"}
        {card.checked && (
          <a
            href={card.checked}
            target="_blank"
            rel="noreferrer"
            className={`block underline underline-offset-4 ${FOCUS}`}
          >
            Open the source
          </a>
        )}
      </span>,
    ]);
    if (card.by) rows.push([`Retold in ${card.language} by`, card.by]);
  }
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3 border-l-2 border-[var(--accent)] pl-5 text-lg leading-snug">
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt className="text-[var(--soft)]">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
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
      <legend className="mb-2.5 text-xl">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.id}
            className={`flex h-11 cursor-pointer items-center rounded border px-4 text-lg has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 ${
              option.id === value
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                : "border-[var(--line)]"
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
