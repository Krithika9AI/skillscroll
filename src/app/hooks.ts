"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

// Plays one card at a time with Bulbul.
export function useSpeaker() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0);
  const saved = useRef(new Map<string, string>());
  const [now, setNow] = useState<{ index: number; state: "loading" | "playing" } | null>(null);
  const [problem, setProblem] = useState("");

  const stop = useCallback(() => {
    turn.current += 1;
    audio.current?.pause();
    setNow(null);
  }, []);

  const play = useCallback(async (index: number, text: string, language: string, onEnd?: () => void) => {
    const mine = ++turn.current;
    const player = (audio.current ??= new Audio());
    player.pause();
    player.onended = null;
    // Phones only allow sound that starts right after a tap, so start a silent one now.
    player.src = SILENCE;
    player.play().catch(() => {});
    setProblem("");
    setNow({ index, state: "loading" });
    try {
      const key = `${language}|${text}`;
      let source = saved.current.get(key);
      if (!source) {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, language }),
        });
        const data = await response.json();
        if (!data.audio) throw new Error("No audio came back");
        source = `data:audio/wav;base64,${data.audio}`;
        saved.current.set(key, source);
      }
      if (mine !== turn.current) return;
      player.src = source;
      player.onended = () => {
        if (mine !== turn.current) return;
        setNow(null);
        onEnd?.();
      };
      await player.play();
      if (mine === turn.current) setNow({ index, state: "playing" });
    } catch (error) {
      if (mine !== turn.current) return;
      console.error(error);
      setNow(null);
      setProblem("The audio didn't load. Tap Listen to try again.");
    }
  }, []);

  useEffect(() => stop, [stop]);
  return { now, play, stop, problem };
}

// Records someone speaking. Saaras hears short wishes, and Dictate writes down longer answers.
export function useMic(
  onText: (text: string) => void,
  { address = "/api/listen", seconds = 8, extra = {} as Record<string, string> } = {},
) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [state, setState] = useState<"idle" | "listening" | "thinking">("idle");
  const [problem, setProblem] = useState("");

  async function toggle() {
    if (state === "listening") return recorder.current?.stop();
    if (state === "thinking") return;
    setProblem("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setProblem("Allow the microphone in your browser, then try again.");
      return;
    }
    const type = ["audio/webm", "audio/mp4"].find((kind) => MediaRecorder.isTypeSupported(kind));
    const machine = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    recorder.current = machine;
    const pieces: Blob[] = [];
    machine.ondataavailable = (event) => pieces.push(event.data);
    const timer = setTimeout(() => machine.state === "recording" && machine.stop(), seconds * 1000);
    machine.onstop = async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((track) => track.stop());
      setState("thinking");
      try {
        const form = new FormData();
        form.append("audio", new Blob(pieces, { type: machine.mimeType }), "speech");
        Object.entries(extra).forEach(([name, value]) => form.append(name, value));
        const response = await fetch(address, { method: "POST", body: form });
        const data = await response.json();
        if (!data.text) throw new Error("No words came back");
        onText(data.text);
      } catch (error) {
        console.error(error);
        setProblem("I couldn't hear that. Try again, or type it.");
      }
      setState("idle");
    };
    machine.start();
    setState("listening");
  }

  return { state, toggle, problem };
}
