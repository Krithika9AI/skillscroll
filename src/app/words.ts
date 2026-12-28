"use client";

// Puts the whole page in the chosen language. Sarvam translates each sentence once,
// and the browser remembers it.

import { useMemo, useSyncExternalStore } from "react";

type Book = Record<string, string>;

const books = new Map<string, Book>();
const waiting = new Map<string, Set<string>>();
const asked = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

const nameOf = (language: string) => `skillscroll-words-${language}`;

function bookFor(language: string): Book {
  let book = books.get(language);
  if (!book) {
    try {
      book = JSON.parse(localStorage.getItem(nameOf(language)) ?? "{}") as Book;
    } catch {
      book = {};
    }
    books.set(language, book);
  }
  return book;
}

async function fetchWords(language: string, texts: string[]) {
  try {
    const response = await fetch("/api/words", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, texts }),
    });
    if (!response.ok) throw new Error(`/api/words answered ${response.status}`);
    const { words } = (await response.json()) as { words: (string | null)[] };
    const book = bookFor(language);
    texts.forEach((text, i) => {
      if (words[i]) book[text] = words[i];
    });
    try {
      localStorage.setItem(nameOf(language), JSON.stringify(book));
    } catch {}
    version += 1;
    listeners.forEach((tell) => tell());
  } catch (problem) {
    console.error(problem); // the page stays in English
  }
}

function askFor(language: string, text: string) {
  const key = `${language}|${text}`;
  if (asked.has(key)) return;
  asked.add(key);
  const list = waiting.get(language);
  if (list) {
    list.add(text);
    return;
  }
  // Wait a moment, so everything on the page goes in a few requests.
  waiting.set(language, new Set([text]));
  setTimeout(() => {
    const texts = [...(waiting.get(language) ?? [])];
    waiting.delete(language);
    for (let i = 0; i < texts.length; i += 12) fetchWords(language, texts.slice(i, i + 12));
  }, 60);
}

export type Say = (text: string, number?: number) => string;

export function useWords(language: string): Say {
  const now = useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => version,
    () => 0,
  );
  return useMemo(() => {
    void now; // a new version means new words have arrived
    return (text, number) => {
      let said = text;
      if (language !== "English" && text) {
        said = bookFor(language)[text] ?? text;
        if (said === text) askFor(language, text);
      }
      return number === undefined ? said : said.replace("{n}", String(number));
    };
  }, [language, now]);
}
