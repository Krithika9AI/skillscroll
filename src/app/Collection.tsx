"use client";

import type { Earned } from "./cards";
import { FOCUS, Icon } from "./parts";
import { PARTS, type Topic } from "./topics";
import type { Say } from "./words";

type Node = { title: string; lit: boolean };

// Splits each part of the path into even columns, or into rows on a phone.
function layersFor(groups: number[], most: number) {
  return groups.flatMap((count) => {
    const parts = Math.ceil(count / most);
    return Array.from({ length: parts }, (_, i) => Math.floor((count + parts - 1 - i) / parts));
  });
}

const DISC = Array.from({ length: 37 }, (_, i) => {
  const far = Math.sqrt(i) * 5.4;
  return [Math.cos(i * 2.39996) * far, Math.sin(i * 2.39996) * far] as const;
});

// A neural network made of dots. Every idea someone learns lights up one more part of it.
export function Network({
  nodes,
  groups,
  tall = false,
  next = -1,
  onPick,
}: {
  nodes: Node[];
  groups: number[]; // how many ideas each part of the path has
  tall?: boolean;
  next?: number;
  onPick?: (index: number) => void;
}) {
  const layers = layersFor(groups, tall ? 2 : 3);
  const [width, height] = tall ? [360, layers.length * 164] : [layers.length * 270, 560];
  const places = layers.flatMap((count, layer) =>
    Array.from({ length: count }, (_, i) => {
      const along = (layer + 0.5) / layers.length;
      const across = (i + 0.5) / count;
      // Lean the layers a little, so it looks grown and not printed.
      const lean = layers.length > 1 && count === 1 && layer < layers.length - 1 ? 0.16 : 0;
      return tall
        ? { x: (across - lean) * width, y: along * height - 26, layer }
        : { x: along * width, y: (across + lean) * height - 30, layer };
    }),
  );
  const links = places.flatMap((from, a) =>
    places.flatMap((to, b) => (to.layer === from.layer + 1 ? [{ from, to, a, b }] : [])),
  );
  return (
    <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}`, maxWidth: width * 1.15 }}>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        strokeLinecap="round"
      >
        {links.map(({ from, to, a, b }) => {
          const lit = nodes[a].lit; // what you know flows on to the next ideas
          return (
            <path
              key={`${a}-${b}`}
              d={`M${from.x} ${from.y}L${to.x} ${to.y}`}
              stroke={lit ? "var(--accent)" : "var(--line)"}
              strokeWidth={lit ? 5 : 3.5}
              strokeDasharray="0 12"
              className={lit ? "flow" : ""}
            />
          );
        })}
        {places.map(({ x, y }, i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="43" fill="var(--bg)" />
            <g fill={nodes[i].lit || i === next ? "var(--accent)" : "var(--soft)"} className={i === next ? "breathe" : ""}>
              {DISC.map(([dx, dy], k) => (
                <circle
                  key={k}
                  cx={dx}
                  cy={dy}
                  r={nodes[i].lit ? 3.5 - k / 26 : 1.1}
                  style={{ transition: `r 0.5s ${k * 14}ms` }}
                />
              ))}
            </g>
          </g>
        ))}
      </svg>
      {places.map(({ x, y }, i) => {
        const place = {
          left: `${(x / width) * 100}%`,
          top: `${((y + 42) / height) * 100}%`,
        };
        const look = `absolute w-[10.5rem] max-w-[44%] -translate-x-1/2 text-balance text-center text-lg leading-tight lg:max-w-none ${nodes[i].lit || i === next ? "" : "text-[var(--soft)]"}`;
        return onPick ? (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            style={place}
            className={`${look} rounded underline-offset-4 before:absolute before:-top-20 before:left-1/2 before:h-24 before:w-24 before:-translate-x-1/2 hover:underline ${FOCUS}`}
          >
            <span className="box-decoration-clone bg-[var(--bg)] px-1.5">{nodes[i].title}</span>
          </button>
        ) : (
          <span key={i} style={place} className={look}>
            <span className="box-decoration-clone bg-[var(--bg)] px-1.5">{nodes[i].title}</span>
          </span>
        );
      })}
    </div>
  );
}

// "My path": the network for one topic, and everything someone has understood so far.
export default function Collection({
  topics,
  topic,
  known,
  earned,
  say,
  nameOf,
  sound,
  onTopic,
  onIdea,
  onListen,
}: {
  topics: Topic[];
  topic: Topic;
  known: Set<string>;
  earned: Earned[];
  say: Say;
  nameOf: (topic: Topic) => string;
  sound: { index: number; state: "loading" | "playing" } | null;
  onTopic: (topic: Topic) => void;
  onIdea: (index: number) => void;
  onListen: (index: number, item: Earned) => void;
}) {
  const groups = PARTS.map(({ id }) => topic.ideas.filter((idea) => idea.part === id).length).filter(Boolean);
  const nodes = topic.ideas.map((idea) => ({ title: say(idea.title), lit: known.has(idea.title) }));
  const left = nodes.filter((node) => !node.lit).length;
  const next = nodes.findIndex((node) => !node.lit);
  return (
    <section className="min-h-0 flex-1 overflow-y-auto px-5 pb-12 pt-6 lg:px-16 lg:pt-10">
      <div className="flex flex-col gap-3">
        <h1 className="h-lg text-balance">
          {left ? (left === 1 ? say("One idea to go") : say("{n} ideas to go", left)) : say("You reached today")}
        </h1>
        <p className="max-w-[56ch] text-lg leading-normal text-[var(--soft)] lg:text-[1.4rem]">
          {say("Every idea you learn lights up more of this network. Tap one to open it.")}
        </p>
      </div>
      <div
        role="group"
        aria-label={say("Choose a topic")}
        className="-mx-5 mt-6 flex gap-x-7 overflow-x-auto border-b border-[var(--line)] px-5 [scrollbar-width:none] lg:mx-0 lg:px-0"
      >
        {topics.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === topic.id}
            onClick={() => onTopic(item)}
            className={`-mb-px h-12 flex-none whitespace-nowrap border-b-2 text-lg lg:text-xl ${FOCUS} ${item.id === topic.id ? "border-[var(--accent)]" : "border-transparent text-[var(--soft)] hover:text-[var(--ink)]"}`}
          >
            {say(item.field)}
          </button>
        ))}
      </div>
      <p className="mt-6 text-xl lg:text-2xl">{nameOf(topic)}</p>
      <div className="mt-4 hidden justify-center lg:flex">
        <Network nodes={nodes} groups={groups} next={next} onPick={onIdea} />
      </div>
      <div className="mt-6 flex justify-center lg:hidden">
        <Network nodes={nodes} groups={groups} next={next} onPick={onIdea} tall />
      </div>

      <h2 className="h-md mt-14">
        {say("What you understand so far")}
      </h2>
      {earned.length === 0 ? (
        <p className="mt-3 text-lg text-[var(--soft)] lg:text-xl">
          {say("Answer a question right and the idea is kept here for you.")}
        </p>
      ) : (
        <ol className="mt-6 grid gap-x-14 lg:grid-cols-2">
          {earned.toReversed().map((item) => {
            const index = -2 - earned.indexOf(item);
            const state = sound?.index === index ? sound.state : null;
            return (
              <li key={item.id} className="flex items-start gap-4 border-t border-[var(--line)] py-5">
                <div className="min-w-0 flex-1">
                  <h3 className="h-sm">{item.title}</h3>
                  <p className="mt-1.5 text-lg leading-normal text-[var(--soft)]">{item.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onListen(index, item)}
                  aria-label={state ? say("Stop") : say("Listen")}
                  className={`flex h-12 w-12 flex-none items-center justify-center rounded-full border border-[var(--line)] ${state === "loading" ? "animate-pulse motion-reduce:animate-none" : ""} ${FOCUS}`}
                >
                  <Icon name={state ? "stop" : "sound"} />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
