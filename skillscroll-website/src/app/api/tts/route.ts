// Bulbul reads a card aloud, in the card's own language and with a voice made for it.

import { findLanguage, LANGUAGES } from "../../languages";
import { hasKey, sarvam } from "../sarvam";

export const maxDuration = 60;

// Small fixes so the voice reads the text the way a person would.
function forSpeech(text: string) {
  return text
    .replace(/(\p{L}[\p{L}\p{M}]*)-(\d)/gu, "$1 $2") // Chandrayaan-3: not "minus 3"
    .replace(/^\s*(\d+)[.)]\s+/gm, "$1, ") // step numbers
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/([.!?।])\s*\.\s/g, "$1 ")
    .slice(0, 2400);
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const text = typeof input?.text === "string" ? input.text.trim() : "";
  if (!text) return Response.json({ error: "Please send some text." }, { status: 400 });
  if (!hasKey()) return Response.json({ error: "The Sarvam key is missing." }, { status: 500 });

  const language = findLanguage(input?.language) ?? LANGUAGES[0];
  const body = {
    text: forSpeech(text),
    language_code: language.code,
    model: "bulbul:v4-flash",
    enable_preprocessing: true, // reads numbers and dates in the card's language
  };
  try {
    const data = await sarvam("/text-to-speech", { ...body, speaker: language.voice }).catch((problem) => {
      console.error(problem);
      return sarvam("/text-to-speech", body); // try again with Bulbul's default voice
    });
    if (!data?.audios?.[0]) throw new Error("Bulbul sent no audio");
    return Response.json({ audio: data.audios[0] });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "TTS failed" }, { status: 500 });
  }
}
