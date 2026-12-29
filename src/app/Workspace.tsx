"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useMic } from "./hooks";
import { FOCUS, Icon, MAIN, PLAIN } from "./parts";
import { askCoach, getPractice, type Practice, type Task } from "./practice";
import { runPython, sameOutput, warmUp } from "./python";
import type { Say } from "./words";

const MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
const LINE = 27; // the height of one line of code

// A small code editor: line numbers, Tab makes spaces, and Enter keeps the indent.
export function Editor({
  value,
  label,
  onChange,
  onRun,
}: {
  value: string;
  label: string;
  onChange: (code: string) => void;
  onRun: () => void;
}) {
  const leaving = useRef(false);
  const lines = value.split("\n").length;

  function press(event: KeyboardEvent<HTMLTextAreaElement>) {
    const box = event.currentTarget;
    const type = (text: string) => {
      event.preventDefault();
      document.execCommand("insertText", false, text); // keeps Undo working
    };
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onRun();
    } else if (event.key === "Escape") {
      leaving.current = true; // Esc, then Tab, moves out of the editor
      return;
    } else if (event.key === "Tab" && !event.shiftKey && !leaving.current) {
      type("    ");
    } else if (event.key === "Enter") {
      const line = value.slice(0, box.selectionStart).split("\n").at(-1) ?? "";
      const indent = line.match(/^ */)![0];
      type(`\n${indent}${line.trimEnd().endsWith(":") ? "    " : ""}`);
    }
    leaving.current = false;
  }

  return (
    <div
      className="min-h-0 flex-1 overflow-auto rounded bg-[#0E131B] text-[16px] text-[#EAF0F7] focus-within:ring-2 focus-within:ring-[var(--accent)] lg:text-[17px]"
      style={{ fontFamily: MONO, lineHeight: `${LINE}px`, colorScheme: "dark" }}
    >
      <div className="relative flex min-h-full min-w-max py-4">
        <div aria-hidden="true" className="w-12 flex-none select-none pr-4 text-right text-[#7C8899]">
          {Array.from({ length: lines }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={press}
          aria-label={label}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          wrap="off"
          className="block min-w-[32rem] flex-1 resize-none overflow-hidden whitespace-pre bg-transparent pr-4 outline-none"
          style={{
            height: Math.max(lines + 1, 7) * LINE,
            width: `${Math.max(...value.split("\n").map((line) => line.length)) + 3}ch`,
          }}
        />
      </div>
    </div>
  );
}

type Outcome = { output: string; error: string; good: boolean; tip: string };

function Exercise({
  kind,
  idea,
  task,
  draft,
  language,
  level,
  say,
  onDraft,
  onGood,
}: {
  kind: "code" | "write";
  idea: string;
  task: Task;
  draft: string;
  language: string;
  level: string;
  say: Say;
  onDraft: (text: string) => void;
  onGood: () => void;
}) {
  const [busy, setBusy] = useState<"" | "running" | "checking">("");
  const [result, setResult] = useState<Outcome | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const isCode = kind === "code";
  const mic = useMic((words) => onDraft(`${draft.trim()} ${words}`.trim()), {
    address: "/api/dictate",
    seconds: 28,
    extra: { language, idea },
  });

  async function run() {
    if (busy) return;
    if (draft.includes("___")) {
      setResult({
        output: "",
        error: "",
        good: false,
        tip: "Write your answer where the ___ is, then run it.",
      });
      return;
    }
    setBusy("running");
    try {
      const { output, error } = await runPython(draft);
      const good = !error && (task.goal === undefined ? output.trim() !== "" : sameOutput(output, task.goal));
      setResult({ output, error, good, tip: "" });
      if (good) onGood();
    } catch (problem) {
      console.error(problem);
      setResult({
        output: "",
        error: "",
        good: false,
        tip: "Python didn't load. Check your connection and press Run again.",
      });
    }
    setBusy("");
  }

  async function help() {
    if (busy || !draft.trim()) return;
    setBusy("checking");
    try {
      const { good, say: tip } = await askCoach({
        kind,
        task: isCode ? task.task : `${task.task} The idea is "${idea}".`,
        answer: draft,
        output: result ? `${result.output}\n${result.error}` : "",
        goal: task.goal,
        language,
        level,
      });
      setResult((old) => ({ output: old?.output ?? "", error: old?.error ?? "", good, tip }));
      if (good) onGood();
    } catch (problem) {
      console.error(problem);
      setResult((old) => ({
        output: old?.output ?? "",
        error: old?.error ?? "",
        good: false,
        tip: "The teacher is busy. Try the hint, or ask again in a moment.",
      }));
    }
    setBusy("");
  }

  const link = `min-h-11 rounded text-lg text-[var(--soft)] underline decoration-[var(--line)] underline-offset-[5px] hover:text-[var(--ink)] ${FOCUS}`;
  return (
    <div className="flex flex-[1_0_auto] flex-col gap-4">
      <p className="text-xl leading-snug">{say(task.task)}</p>
      {isCode ? (
        <div className="flex min-h-[250px] flex-[3_1_0] flex-col">
          <Editor value={draft} onChange={onDraft} onRun={run} label={say("Write your Python code here")} />
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={mic.toggle}
            disabled={mic.state === "thinking"}
            className={`${PLAIN} self-start ${mic.state === "listening" ? "animate-pulse border-[var(--accent)] text-[var(--accent)] motion-reduce:animate-none" : ""} disabled:opacity-60`}
          >
            <Icon name={mic.state === "listening" ? "stop" : "mic"} />
            {mic.state === "listening"
              ? say("Listening. Tap to stop")
              : mic.state === "thinking"
                ? say("Writing down what you said")
                : say("Say it out loud")}
          </button>
          {mic.problem && (
            <p role="alert" className="text-lg text-[var(--accent)]">
              {say(mic.problem)}
            </p>
          )}
          <textarea
            value={draft}
            onChange={(event) => onDraft(event.target.value)}
            aria-label={say("Write your answer here")}
            placeholder={say("Write your answer here")}
            maxLength={3000}
            className="min-h-[200px] flex-1 resize-none rounded border border-[var(--soft)] bg-transparent p-4 text-xl leading-normal outline-none placeholder:text-[var(--soft)] focus:border-[var(--accent)]"
          />
        </>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          onClick={isCode ? run : help}
          disabled={busy !== ""}
          className={`${MAIN} disabled:opacity-60`}
        >
          {busy === "running"
            ? say("Running")
            : isCode
              ? say("Run")
              : busy
                ? say("Reading it")
                : say("Check my answer")}
        </button>
        {!showHint && (
          <button type="button" onClick={() => setShowHint(true)} className={link}>
            {say("Give me a hint")}
          </button>
        )}
        {isCode && result && !result.good && (
          <button type="button" onClick={help} disabled={busy !== ""} className={link}>
            {busy === "checking" ? say("Reading your code") : say("What went wrong?")}
          </button>
        )}
        <button type="button" onClick={() => setShowAnswer(!showAnswer)} className={link}>
          {showAnswer ? say("Hide the answer") : say("Show the answer")}
        </button>
        {isCode && draft !== task.starter && (
          <button
            type="button"
            onClick={() => {
              onDraft(task.starter);
              setResult(null);
            }}
            className={link}
          >
            {say("Start again")}
          </button>
        )}
      </div>
      <div aria-live="polite" className="flex flex-col gap-3 text-lg leading-snug">
        {showHint && <p className="text-[var(--soft)]">{say(task.hint)}</p>}
        {result?.good && <p className="h-sm text-[var(--accent)]">{say("Yes, that works")}</p>}
        {result?.tip && <p>{result.good || !result.tip.includes("___") ? say(result.tip) : result.tip}</p>}
        {isCode && result && (result.output || result.error) && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className={result.good || task.goal === undefined || result.error ? "sm:col-span-2" : ""}>
              <p className="mb-1.5 text-[var(--soft)]">{say("Your code printed")}</p>
              <pre
                className="max-h-52 overflow-auto rounded bg-[var(--panel)] px-4 py-3 text-base"
                style={{ fontFamily: MONO }}
              >
                {result.output}
                {result.output && result.error && "\n"}
                {result.error && <span className="text-[var(--accent)]">{result.error}</span>}
              </pre>
            </div>
            {!result.good && !result.error && task.goal !== undefined && (
              <div>
                <p className="mb-1.5 text-[var(--soft)]">{say("It should print")}</p>
                <pre
                  className="max-h-52 overflow-auto rounded bg-[var(--panel)] px-4 py-3 text-base"
                  style={{ fontFamily: MONO }}
                >
                  {task.goal}
                </pre>
              </div>
            )}
          </div>
        )}
        {showAnswer && (
          <pre
            className="max-h-72 overflow-auto whitespace-pre-wrap rounded bg-[var(--panel)] px-4 py-3 text-base leading-normal"
            style={isCode ? { fontFamily: MONO } : { fontFamily: "inherit", fontSize: "1.15rem" }}
          >
            {isCode ? task.solution : say(task.solution)}
          </pre>
        )}
      </div>
    </div>
  );
}

function loadDrafts(name: string): Record<number, string> {
  try {
    return JSON.parse(localStorage.getItem(`skillscroll-code-${name}`) ?? "{}");
  } catch {
    return {};
  }
}

const NOTHING: Practice = {
  kind: "code",
  tasks: [
    {
      title: "Blank page",
      task: "Write any Python you like, and press Run.",
      starter: 'print("Hello")\n',
      solution: 'for i in range(1, 6):\n    print("*" * i)',
      hint: "Try a loop that prints something five times.",
    },
  ],
};

// The place to practise: exercises for one idea, or a blank page.
export default function Workspace({
  idea,
  topic,
  language,
  level,
  say,
  early = false,
  onDone,
}: {
  idea: { title: string; line: string } | null;
  topic: string;
  language: string;
  level: string;
  say: Say;
  early?: boolean; // load Python before someone presses Run
  onDone?: () => void;
}) {
  const name = idea ? `${topic}-${idea.title}` : "blank";
  const [practice, setPractice] = useState<Practice | "missing" | null>(idea ? null : NOTHING);
  const [at, setAt] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [done, setDone] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const title = idea?.title ?? "";
  const line = idea?.line ?? "";

  useEffect(() => {
    if (early) warmUp();
  }, [early]);

  useEffect(() => {
    let wanted = true;
    queueMicrotask(() => wanted && setDrafts(loadDrafts(name)));
    if (title) {
      getPractice({ title, line }, topic, level)
        .then((found) => wanted && setPractice(found))
        .catch((problem) => {
          console.error(problem);
          if (wanted) setPractice("missing");
        });
    }
    return () => {
      wanted = false;
    };
  }, [name, title, line, topic, level, tries]);

  if (practice === null)
    return (
      <p role="status" className="text-xl text-[var(--soft)]">
        {say("Sarvam is writing exercises for this idea, and testing the answers.")}
      </p>
    );
  if (practice === "missing")
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-xl">{say("The exercises didn't load.")}</p>
        <button
          type="button"
          className={PLAIN}
          onClick={() => {
            setPractice(null);
            setTries(tries + 1);
          }}
        >
          {say("Try again")}
        </button>
      </div>
    );

  // Every idea ends with saying it back, in any language.
  const tasks: Task[] = idea
    ? [
        ...practice.tasks,
        {
          title: "Say it back",
          task: "Explain this idea in your own words, as if you were telling a friend. Speak or type, in any language.",
          starter: "",
          solution: line,
          hint: "Start with what it does. Then give one small example.",
        },
      ]
    : practice.tasks;
  const sayingBack = Boolean(idea) && at === tasks.length - 1;
  const task = tasks[at];
  const all = done.length === tasks.length;
  return (
    <div className="flex min-h-full flex-col gap-4">
      {tasks.length > 1 && (
        <div
          role="group"
          aria-label={say("Exercises")}
          className="flex flex-wrap gap-x-6 border-b border-[var(--line)]"
        >
          {tasks.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`-mb-px min-h-11 border-b-2 text-lg ${FOCUS} ${i === at ? "border-[var(--accent)]" : "border-transparent text-[var(--soft)] hover:text-[var(--ink)]"}`}
            >
              {say(item.title)}
              {done.includes(i) && <span className="ml-2 text-[var(--accent)]">✓</span>}
            </button>
          ))}
        </div>
      )}
      <Exercise
        key={at}
        kind={sayingBack ? "write" : practice.kind}
        idea={title}
        task={task}
        draft={drafts[at] ?? task.starter}
        language={language}
        level={level}
        say={say}
        onDraft={(text) => {
          const next = { ...drafts, [at]: text };
          setDrafts(next);
          try {
            localStorage.setItem(`skillscroll-code-${name}`, JSON.stringify(next));
          } catch {}
        }}
        onGood={() => {
          if (done.includes(at)) return;
          const next = [...done, at];
          setDone(next);
          // The idea is learned when the exercises are done, or when they can explain it.
          const exercises = next.filter((i) => i < practice.tasks.length).length;
          if (
            sayingBack
              ? !done.length || exercises < practice.tasks.length
              : exercises === practice.tasks.length
          )
            onDone?.();
        }}
      />
      {tasks.length > 1 && done.includes(at) && !all && (
        <button
          type="button"
          onClick={() => setAt((at + 1) % tasks.length)}
          className={`${PLAIN} self-start`}
        >
          {say("Next exercise")}
        </button>
      )}
    </div>
  );
}
