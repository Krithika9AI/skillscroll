"use client";

import { useEffect, useRef, useState } from "react";
import { FOCUS, Icon, PLAIN } from "./parts";
import type { Say } from "./words";

const MINUTES = 4; // a call ends by itself after this

type Line = { role: string; content: string };
type Call = { start(): Promise<void>; stop(): Promise<void>; waitForConnect(seconds: number): Promise<boolean> };
type Kit = {
  ConversationAgent: new (options: object) => Call;
  BrowserAudioInterface: new (rate?: number) => object;
};

let ready: Promise<boolean> | null = null;

// The button only shows when a tutor has been set up on the server.
const isReady = () =>
  (ready ??= fetch("/api/agent")
    .then((response) => response.json())
    .then((data) => data.ready === true)
    .catch(() => false));

// A live voice call about this idea, with Sarvam Voice Agents.
export default function Tutor({
  idea,
  topic,
  language,
  say,
}: {
  idea: string;
  topic: string;
  language: string;
  say: Say;
}) {
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<"off" | "calling" | "listening" | "speaking">("off");
  const [lines, setLines] = useState<Line[]>([]);
  const [problem, setProblem] = useState("");
  const call = useRef<Call | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    let here = true;
    isReady().then((yes) => here && setShown(yes));
    return () => {
      here = false;
      clearTimeout(timer.current);
      call.current?.stop().catch(() => {});
      call.current = null;
    };
  }, []);

  async function end() {
    clearTimeout(timer.current);
    const old = call.current;
    call.current = null;
    setState("off");
    await old?.stop().catch(() => {});
  }

  async function start() {
    setProblem("");
    setLines([]);
    setState("calling");
    let mine: Call | null = null;
    try {
      const file = "/voice-agent.js"; // Sarvam's own browser code, loaded only when it is needed
      const kit = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ file)) as Kit;
      const current = () => call.current === mine;
      mine = new kit.ConversationAgent({
        apiKey: "", // our server adds the key
        baseUrl: "/api/agent?call=", // Sarvam's code adds the rest
        audioInterface: new kit.BrowserAudioInterface(16000),
        config: {
          org_id: "ours",
          workspace_id: "ours",
          app_id: "tutor",
          user_identifier_type: "custom",
          user_identifier: "skillscroll-learner",
          interaction_type: "call",
          input_sample_rate: 16000,
          output_sample_rate: 16000,
          agent_variables: { idea, topic },
          initial_language_name: language === "Tanglish" ? "Tamil" : language,
        },
        transcriptCallback: async ({ role, content }: Line) => {
          if (current() && content) setLines((old) => [...old, { role, content }].slice(-12));
        },
        stateCallback: (now: string) => {
          if (current() && (now === "speaking" || now === "listening")) setState(now);
        },
        endCallback: async () => {
          if (current()) end();
        },
      });
      call.current = mine;
      await mine.start();
      const connected = await mine.waitForConnect(12);
      if (!current()) {
        mine.stop().catch(() => {}); // they hung up, or left the page, while we were connecting
        return;
      }
      if (!connected) throw new Error("The call didn't connect");
      setState((old) => (old === "calling" ? "listening" : old));
      timer.current = setTimeout(end, MINUTES * 60 * 1000);
    } catch (error) {
      console.error(error);
      if (mine && call.current !== mine) return;
      await end();
      setProblem("The tutor couldn't join. Allow the microphone, then try again.");
    }
  }

  if (!shown) return null;
  return (
    <div className="mb-7 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={state === "off" ? start : end}
          className={`${PLAIN} ${state === "off" ? "" : "border-[var(--accent)] text-[var(--accent)]"} ${FOCUS}`}
        >
          <Icon name={state === "off" ? "mic" : "stop"} />
          {state === "off" ? say("Talk to a tutor") : say("End the call")}
        </button>
        <p role="status" className="text-lg text-[var(--soft)]">
          {state === "calling" && say("Calling your tutor")}
          {state === "listening" && say("Your tutor is listening")}
          {state === "speaking" && say("Your tutor is speaking")}
        </p>
      </div>
      {problem && (
        <p role="alert" className="text-lg text-[var(--accent)]">
          {say(problem)}
        </p>
      )}
      {lines.length > 0 && (
        <ol className="flex max-h-64 flex-col gap-2 overflow-y-auto rounded bg-[var(--panel)] px-5 py-4 text-lg leading-snug">
          {lines.map((line, i) => (
            <li key={i} className={line.role === "user" ? "" : "text-[var(--accent)]"}>
              {line.content}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
