// Checks that a rewritten card still says the same thing as the original.

import type { Language } from "../languages";

// All the numbers in a text, so we can see if any of them changed.
export function numbersIn(text: string) {
  const clean = text
    // Indian digits all sit in the same place inside their script's block.
    .replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (digit) => String((digit.charCodeAt(0) & 0x7f) - 0x66))
    .replace(/(\d),(?=\d)/g, "$1");
  return new Set(clean.match(/\d+/g) ?? []);
}

export function rightScript(text: string, language: Language) {
  return !language.script || language.script.test(text);
}

export const LEVELS: Record<string, string> = {
  kid: "a curious 8 year old. Use very short sentences and easy words, with a playful tone",
  student: "a student. Be clear and friendly",
  adult: "a busy grown-up. Be short and get straight to the point",
};
