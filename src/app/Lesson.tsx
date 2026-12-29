"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { type Card, type Step } from "./cards";
import { FOCUS, Icon, LessonCard, MAIN, PLAIN, QuizCard } from "./parts";
import type { Idea } from "./topics";
import Tutor from "./Tutor";
import type { Say } from "./words";
import Workspace from "./Workspace";

// Reading on the left, practice on the right. On a phone, two tabs switch between them.
export default function Lesson({
  name,
  place,
  steps,
  notes,
  idea,
  topic,
  language,
  level,
  say,
  problem,
  sound,
  box,
  next,
  onRead,
  onStop,
  onRight,
  onDone,
  onBack,
  onMore,
}: {
  name: string;
  place: string; // where we are, like "Robotics, idea 3 of 11"
  steps: Step[];
  notes: boolean;
  idea: Pick<Idea, "title" | "line"> | null; // null: these cards have no exercises
  topic: string;
  language: string;
  level: string;
  say: Say;
  problem: string;
  sound: { index: number; state: "loading" | "playing" } | null;
  box: RefObject<HTMLDivElement | null>;
  next: { title: string; open: () => void } | null;
  onRead: (index: number, words?: string) => void;
  onStop: () => void;
  onRight: (id: string, card: Card) => void;
  onDone: () => void;
  onBack: () => void;
  onMore: () => void;
}) {
  const [tab, setTab] = useState<"learn" | "practice">("learn");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex flex-none flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-[var(--line)] px-5 py-2 lg:px-16">
        <button
          type="button"
          onClick={onBack}
          className={`flex min-h-11 items-center gap-2 rounded text-lg text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`}
        >
          <Icon name="back" size={20} />
          {place}
        </button>
        {next && (
          <button
            type="button"
            onClick={next.open}
            className={`hidden min-h-11 rounded text-lg text-[var(--soft)] hover:text-[var(--ink)] lg:block ${FOCUS}`}
          >
            {say("Next idea")}: {next.title}
          </button>
        )}
        {idea && (
          <div role="group" aria-label={say("Learn or practise")} className="flex w-full gap-7 lg:hidden">
            {(["learn", "practice"] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-11 border-b-2 text-xl ${FOCUS} ${tab === id ? "border-[var(--accent)]" : "border-transparent text-[var(--soft)]"}`}
              >
                {id === "learn" ? say("Learn") : say("Practise")}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={`min-h-0 flex-1 ${idea ? "lg:grid lg:grid-cols-2" : ""}`}>
        <div
          ref={box}
          className={`h-full overflow-y-auto overscroll-contain px-5 pb-10 pt-6 lg:px-16 lg:pt-8 ${idea && tab !== "learn" ? "hidden lg:block" : ""}`}
        >
          <div className={idea ? "" : "mx-auto max-w-[780px]"}>
            <h1 ref={heading} tabIndex={-1} className="h-lg mb-5 text-balance outline-none">
              {name}
            </h1>
            {idea && <Tutor idea={idea.title} topic={topic} language={language} say={say} />}
            {problem && (
              <p role="status" className="mb-4 text-lg text-[var(--accent)]">
                {say(problem)}
              </p>
            )}
            {steps.map((step, i) => {
              const state = sound?.index === i ? sound.state : null;
              return step.quiz ? (
                <QuizCard
                  key={i}
                  card={step.card}
                  level={level}
                  sound={state}
                  say={say}
                  onListen={(words) => (state ? onStop() : onRead(i, words))}
                  onRight={() => onRight(step.id, step.card)}
                />
              ) : (
                <LessonCard
                  key={i}
                  card={step.card}
                  sound={state}
                  say={say}
                  notes={notes}
                  onListen={() => (state ? onStop() : onRead(i))}
                />
              );
            })}
            <div className="flex flex-wrap gap-3 border-t border-[var(--line)] pt-8">
              {idea && (
                <button type="button" onClick={() => setTab("practice")} className={`${MAIN} lg:hidden`}>
                  {say("Practise this")}
                </button>
              )}
              {next && (
                <button type="button" onClick={next.open} className={idea ? PLAIN : MAIN}>
                  {say("Next idea")}: {next.title}
                </button>
              )}
              <button type="button" onClick={onMore} className={PLAIN}>
                {say("More cards")}
              </button>
            </div>
          </div>
        </div>
        {idea && (
          <div
            className={`h-full overflow-y-auto border-[var(--line)] px-5 pb-8 pt-6 lg:border-l lg:px-12 lg:pt-8 ${tab !== "practice" ? "hidden lg:block" : ""}`}
          >
            <Workspace
              key={`${topic}-${idea.title}-${level}`}
              idea={idea}
              topic={topic}
              language={language}
              level={level}
              say={say}
              early
              onDone={onDone}
            />
          </div>
        )}
      </div>
    </section>
  );
}
