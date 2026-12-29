"use client";

/* eslint-disable @next/next/no-img-element -- the pictures are small SVG files, so they need no resizing */

import { useEffect, useState, type ReactNode } from "react";
import { Cover } from "./art";
import { LEVELS } from "./cards";
import { Ask, FOCUS, Icon, MAIN } from "./parts";
import type { Mode } from "./themes";
import { FOUNDATION, PARTS, TOPICS, type Topic } from "./topics";
import type { Say } from "./words";
import Extras from "./Extras";
import Workspace from "./Workspace";

type Shared = { say: Say; nameOf: (topic: Topic) => string };

export function Tabs({ here, say, onOpen }: { here: string; say: Say; onOpen: (name: string) => void }) {
  return ["Topics", "My path", "Code", "Just curious"].map((name) => (
    <button
      key={name}
      type="button"
      onClick={() => onOpen(name)}
      aria-current={name === here ? "page" : undefined}
      className={`min-h-11 whitespace-nowrap rounded text-lg ${name === here ? "text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-8" : "text-[var(--soft)] hover:text-[var(--ink)]"} ${FOCUS}`}
    >
      {say(name)}
    </button>
  ));
}

const CURVE = { x: 720, y: 2120, r: 1420 }; // the edge of the planet
const edge = (x: number) => CURVE.y - Math.sqrt(CURVE.r ** 2 - (x - CURVE.x) ** 2);

const STORY: [x: number, year: number, title: string, taught: boolean, up: number][] = [
  [130, 1986, "Backpropagation", true, 50],
  [330, 1998, "Convolutional networks", true, 50],
  [545, 2011, "Why copying drifts", false, 50],
  [740, 2017, "Transformers", false, 50],
  [935, 2023, "Moves in chunks", false, 50],
  [1115, 2023, "Robots that read", false, 50],
];
const TOP = 545; // the part of the picture above this line is only sky

// The dark picture: ideas along a planet's edge, with the sun rising at "Today".
function Horizon({ say }: { say: Say }) {
  return (
    <div aria-hidden="true" className="relative aspect-[1440/355] w-full overflow-hidden max-lg:aspect-[2/1]">
      <img
        src="/art/horizon.svg"
        alt=""
        className="absolute bottom-0 left-0 w-full max-w-none max-lg:left-[-62%] max-lg:w-[180%]"
      />
      <div className="absolute inset-0 hidden lg:block">
        {STORY.map(([x, year, title, taught, up]) => (
          <div
            key={title}
            className="absolute flex w-[12.5%] -translate-x-1/2 flex-col items-center text-center text-lg leading-tight"
            style={{ left: `${x / 14.4}%`, bottom: `${((900 - edge(x)) / (900 - TOP)) * 100}%` }}
          >
            <span className="text-[var(--soft)]">{year}</span>
            <span className="text-balance">{say(title)}</span>
            <span
              className="mt-2 w-px opacity-60"
              style={{ height: `${up / 14.4}vw`, background: taught ? "#8CB8FF" : "#FFB366" }}
            />
            <span
              className="absolute -bottom-1.5 h-3 w-3 rounded-full border-2"
              style={{
                borderColor: taught ? "#8CB8FF" : "#FFB366",
                background: taught ? "#8CB8FF" : "#05070B",
              }}
            />
          </div>
        ))}
        <span
          className="absolute -translate-x-1/2 text-2xl italic"
          style={{ left: `${1245 / 14.4}%`, bottom: `${((900 - edge(1245)) / (900 - TOP)) * 100 + 6}%` }}
        >
          {say("Today")}
        </span>
      </div>
    </div>
  );
}

export function HomeView({
  mode,
  say,
  nameOf,
  error,
  languages,
  language,
  level,
  going,
  onAsk,
  onTopic,
  onNotes,
  onAll,
}: Shared & {
  mode: Mode;
  error: string;
  languages: ReactNode;
  language: string;
  level: string;
  going: { topic: Topic; done: number; next: string; open: () => void } | null; // the path they are on
  onAsk: (wish: string) => void;
  onTopic: (topic: Topic) => void;
  onNotes: () => void;
  onAll: () => void;
}) {
  const dark = mode === "dark";
  return (
    <section className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
      <div
        className={
          dark
            ? "pt-6 lg:pt-10"
            : "grid grid-cols-[minmax(0,1fr)] items-end gap-x-10 px-5 pt-6 lg:min-h-[calc(100dvh-76px-5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:px-16 lg:pt-8"
        }
      >
        <div
          className={`flex flex-col gap-6 lg:gap-7 ${dark ? "px-5 lg:items-center lg:px-16 lg:text-center" : "self-center pb-10"}`}
        >
          <h1 className={`h-xl text-balance ${dark ? "lg:max-w-[20ch]" : ""}`}>
            {say("From your syllabus to today")}
          </h1>
          <p className="max-w-[52ch] text-xl leading-normal text-[var(--soft)] lg:text-[1.4rem]">
            {say(
              "Start from zero, write real code, and reach what people are building right now. Say what you want to learn.",
            )}
          </p>
          <div className={`w-full ${dark ? "lg:max-w-[780px]" : ""}`}>
            <Ask onAsk={onAsk} say={say} />
            {error && (
              <p role="alert" className="mt-3 text-lg text-[var(--accent)]">
                {error}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onNotes}
            className={`flex min-h-11 items-center gap-2.5 self-start rounded text-left text-lg underline decoration-[var(--line)] underline-offset-[6px] hover:decoration-[var(--ink)] lg:text-xl ${dark ? "lg:self-center" : ""} ${FOCUS}`}
          >
            <Icon name="notes" />
            {say("Use a photo of my notes or syllabus")}
          </button>
          <div className="w-full">{languages}</div>
        </div>
        {dark ? (
          <div className="mt-8">
            <Horizon say={say} />
          </div>
        ) : (
          <img
            src="/art/home.svg"
            alt=""
            className="hidden max-h-[calc(100dvh-76px-5rem)] w-full object-contain object-bottom lg:block"
          />
        )}
      </div>

      {going && (
        <div className="px-5 pt-12 lg:px-16 lg:pt-16">
          <button
            type="button"
            onClick={going.open}
            className={`flex w-full flex-wrap items-center justify-between gap-x-10 gap-y-3 rounded bg-[var(--accent)] px-6 py-5 text-left text-[var(--accent-ink)] lg:px-8 ${FOCUS}`}
          >
            <span className="h-md">
              {say("Keep going")}: {going.next}
            </span>
            <span className="text-xl">
              {say(going.topic.field)}, {going.done} / {going.topic.ideas.length}
            </span>
          </button>
        </div>
      )}

      <div className="px-5 pt-14 lg:px-16 lg:pt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="h-lg">{say("What's moving now")}</h2>
          <button
            type="button"
            onClick={onAll}
            className={`min-h-11 rounded text-xl underline decoration-[var(--line)] underline-offset-[6px] hover:decoration-[var(--ink)] ${FOCUS}`}
          >
            {say("All topics")}
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-6">
          {TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onTopic(topic)}
              className={`flex flex-col gap-2.5 rounded text-left text-lg text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`}
            >
              <Cover topic={topic} title={nameOf(topic)} />
              {say(topic.field)}
            </button>
          ))}
        </div>
      </div>

      <Extras language={language} say={say} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 px-5 pb-16 pt-16 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] lg:px-16 lg:pb-24 lg:pt-24">
        <div className="flex flex-col gap-5">
          <h2 className="h-lg text-balance">{say("Never written code? Try it here")}</h2>
          <p className="max-w-[44ch] text-xl leading-normal text-[var(--soft)]">
            {say(
              "Every idea comes with a place to practise. First you run it, then you finish it, then you write it yourself. Nothing to install.",
            )}
          </p>
        </div>
        <div className="min-h-[470px]">
          <Workspace idea={FOUNDATION[0]} topic="home" language={language} level={level} say={say} />
        </div>
      </div>
    </section>
  );
}

// A place to write Python: our own exercises, or a blank page.
export function CodeView({ say, language, level }: { say: Say; language: string; level: string }) {
  const [at, setAt] = useState(-1);
  const idea = at < 0 ? null : FOUNDATION[at];
  return (
    <section className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pb-8 pt-4 lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-14 lg:px-16 lg:pt-8">
      <div className="flex flex-col gap-3 lg:gap-5">
        <h1 className="h-md">{say("Write some code")}</h1>
        <div
          role="group"
          aria-label={say("Choose an exercise")}
          className="-mx-5 flex gap-x-6 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:px-0"
        >
          {[{ title: "Blank page" }, ...FOUNDATION].map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={at === i - 1}
              onClick={() => setAt(i - 1)}
              className={`min-h-11 flex-none whitespace-nowrap text-left text-lg lg:whitespace-normal lg:border-t lg:border-[var(--line)] lg:py-2.5 ${FOCUS} ${at === i - 1 ? "text-[var(--accent)]" : "text-[var(--soft)] hover:text-[var(--ink)]"}`}
            >
              {say(item.title)}
            </button>
          ))}
        </div>
      </div>
      <Workspace key={at} idea={idea} topic="code" language={language} level={level} say={say} early />
    </section>
  );
}

export function TopicsView({
  say,
  nameOf,
  topics,
  known,
  skills,
  onTopic,
  onSkill,
}: Shared & {
  topics: Topic[];
  known: Set<string>;
  skills: string[];
  onTopic: (topic: Topic) => void;
  onSkill: (skill: string) => void;
}) {
  return (
    <section className="min-h-0 flex-1 overflow-y-auto px-5 pb-12 pt-6 lg:px-16 lg:pt-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="h-xl text-balance">
          {say("What's moving now")}
        </h1>
        <p className="max-w-[34ch] text-balance text-xl leading-snug text-[var(--soft)] lg:text-[1.4rem]">
          {say("Open a topic to see the ideas between you and it.")}
        </p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:mt-10 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-11">
        {topics.map((topic) => {
          const away = topic.ideas.filter((idea) => !known.has(idea.title)).length;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onTopic(topic)}
              className={`group flex flex-col gap-3 rounded text-left text-lg lg:text-[1.35rem] ${FOCUS}`}
            >
              <Cover topic={topic} title={nameOf(topic)} />
              <span className="flex w-full flex-wrap justify-between gap-x-4">
                <span className="underline-offset-4 group-hover:underline">{say(topic.field)}</span>
                <span className="text-[var(--accent)]">
                  {away === 0
                    ? say("You reached today")
                    : away === 1
                      ? say("1 idea away")
                      : say("{n} ideas away", away)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <h2 className="h-md mt-14">
        {say("Or pick up a skill")}
      </h2>
      <div className="mt-5 border-b border-[var(--line)] lg:mt-7">
        {skills.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => onSkill(skill)}
            className={`block w-full border-t border-[var(--line)] py-4 text-left text-xl hover:text-[var(--accent)] lg:text-2xl ${FOCUS}`}
          >
            {say(skill)}
          </button>
        ))}
      </div>
    </section>
  );
}

type Paper = { title: string; url: string; date: string; line: string };

// New research papers from arXiv, explained in one line by Sarvam.
function Papers({ topic, say }: { topic: Topic; say: Say }) {
  const [papers, setPapers] = useState<Paper[] | "missing" | null>(null);
  const find = topic.search.join(",");
  useEffect(() => {
    let wanted = true;
    fetch(`/api/now?find=${encodeURIComponent(find)}`)
      .then((response) => response.json())
      .then((data) => wanted && setPapers(data.papers?.length ? data.papers : "missing"))
      .catch(() => wanted && setPapers("missing"));
    return () => {
      wanted = false;
    };
  }, [find]);
  const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <section aria-label={say("The newest research")} className="mt-4">
      <h2 className="h-md">{say("The newest research")}</h2>
      {papers === null && (
        <p role="status" className="mt-3 text-lg text-[var(--soft)]">
          {say("Looking for the latest papers.")}
        </p>
      )}
      {papers === "missing" && (
        <p className="mt-3 text-lg text-[var(--soft)]">
          {say("No papers came back this time. The lessons still work.")}
        </p>
      )}
      {Array.isArray(papers) && (
        <>
          <ul className="mt-4 border-b border-[var(--line)]">
            {papers.map((paper) => (
              <li key={paper.url} className="border-t border-[var(--line)] py-4">
                <p className="text-xl leading-snug">{paper.line ? say(paper.line) : paper.title}</p>
                <p className="mt-1.5 text-lg leading-snug text-[var(--soft)]">
                  {date.format(new Date(paper.date))}.{" "}
                  <a
                    href={paper.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`underline underline-offset-4 hover:text-[var(--ink)] ${FOCUS}`}
                  >
                    {paper.line ? paper.title : say("Read the paper")}
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-lg text-[var(--soft)]">
            {say("Papers come from arXiv. New papers may not be checked by other scientists yet.")}
          </p>
        </>
      )}
    </section>
  );
}

export function TopicView({
  say,
  nameOf,
  topic,
  known,
  level,
  onLevel,
  onBack,
  onIdea,
  onKnown,
  onPath,
}: Shared & {
  topic: Topic;
  known: Set<string>;
  level: string;
  onLevel: (level: string) => void;
  onBack: () => void;
  onIdea: (index: number) => void;
  onKnown: (titles: string[], known: boolean) => void;
  onPath: () => void;
}) {
  const next = topic.ideas.findIndex((idea) => !known.has(idea.title));
  const done = topic.ideas.filter((idea) => known.has(idea.title)).length;
  return (
    <section className="min-h-0 flex-1 overflow-y-auto px-5 pb-16 pt-3 lg:px-16 lg:pt-4">
      <button
        type="button"
        onClick={onBack}
        className={`flex min-h-11 items-center gap-2 rounded text-lg text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`}
      >
        <Icon name="back" size={20} />
        {say("All topics")}
      </button>
      <div className="mt-3 flex items-start gap-6 lg:gap-12">
        <div className="hidden w-[230px] flex-none sm:block">
          <Cover topic={topic} title={nameOf(topic)} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
          <h1 className="h-lg text-balance">{nameOf(topic)}</h1>
          <p className="max-w-[60ch] text-xl leading-normal lg:text-[1.4rem]">{say(topic.lead)}</p>
          <p className="max-w-[60ch] text-xl leading-normal text-[var(--soft)]">{say(topic.body)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button type="button" onClick={() => (next < 0 ? onPath() : onIdea(next))} className={MAIN}>
              {next < 0
                ? say("See my path")
                : done === 0
                  ? say("Start from zero")
                  : `${say("Keep going")}: ${say(topic.ideas[next].title)}`}
            </button>
            <div role="group" aria-label={say("How should we explain it?")} className="flex flex-wrap gap-x-6">
              {LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === level}
                  onClick={() => onLevel(item.id)}
                  className={`min-h-11 border-b-2 text-lg ${FOCUS} ${item.id === level ? "border-[var(--accent)]" : "border-transparent text-[var(--soft)] hover:text-[var(--ink)]"}`}
                >
                  {say(item.label)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:mt-14 lg:grid-cols-3">
        {PARTS.map((part) => {
          const ideas = topic.ideas.flatMap((idea, i) => (idea.part === part.id ? [{ ...idea, i }] : []));
          if (!ideas.length) return null;
          const all = ideas.every((idea) => known.has(idea.title));
          return (
            <section key={part.id} aria-label={say(part.title)}>
              <h2 className="h-md">{say(part.title)}</h2>
              <button
                type="button"
                aria-pressed={all}
                onClick={() => onKnown(ideas.map((idea) => idea.title), !all)}
                className={`mt-1 min-h-11 rounded text-left text-lg text-[var(--soft)] underline decoration-[var(--line)] underline-offset-[5px] hover:text-[var(--ink)] ${FOCUS}`}
              >
                {all ? say("I want to learn this again") : say("I know all of this already")}
              </button>
              <ol className="mt-3 border-b border-[var(--line)]">
                {ideas.map((idea) => {
                  const has = known.has(idea.title);
                  return (
                    <li key={idea.title} className="flex items-start gap-3 border-t border-[var(--line)]">
                      <button
                        type="button"
                        onClick={() => onIdea(idea.i)}
                        className={`group min-w-0 flex-1 rounded py-3.5 text-left ${FOCUS}`}
                      >
                        <span className="h-sm block underline-offset-4 group-hover:underline">
                          {say(idea.title)}
                        </span>
                        <span className="mt-1 block text-lg leading-snug text-[var(--soft)]">
                          {say(idea.line)}
                        </span>
                        {idea.i === next && (
                          <span className="mt-1.5 block text-lg text-[var(--accent)]">{say("Start here")}</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onKnown([idea.title], !has)}
                        aria-pressed={has}
                        aria-label={`${say("I know this")}: ${say(idea.title)}`}
                        title={say("I know this")}
                        className={`mt-1.5 flex h-11 w-11 flex-none items-center justify-center rounded ${FOCUS}`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border ${has ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]" : "border-[var(--soft)]"}`}
                        >
                          {has && <Icon name="check" size={15} />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <div className="mt-12 max-w-[880px]">
        <Papers key={topic.id} topic={topic} say={say} />
      </div>
    </section>
  );
}
