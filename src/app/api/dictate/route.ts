// Sarvam Dictate turns speech into clean writing: no "um", no false starts, and the right technical words.
// Saaras is for the short wish on the home page. Dictate is for longer answers in a lesson.

import { findLanguage, LANGUAGES } from "../../languages";
import { hasKey, sarvam } from "../sarvam";

export const maxDuration = 45;

const MAX_BYTES = 4_000_000;

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof File) || audio.size === 0 || audio.size > MAX_BYTES) {
    return Response.json({ error: "Please send a recording of up to 30 seconds." }, { status: 400 });
  }
  if (!hasKey()) return Response.json({ error: "The Sarvam key is missing." }, { status: 500 });

  const language = findLanguage(form?.get("language")) ?? LANGUAGES[0];
  const idea = String(form?.get("idea") ?? "").trim().slice(0, 80);
  const type = audio.type.split(";")[0] || "audio/webm";
  const clean = new File([await audio.arrayBuffer()], type.includes("mp4") ? "speech.mp4" : "speech.webm", {
    type,
  });

  const start = () => {
    const body = new FormData();
    body.append("file", clean);
    body.append("language_code", language.id === "Odia" ? "auto" : language.code);
    if (language.id === "Tanglish") body.append("mode", "translit"); // Tamil in English letters
    return body;
  };
  const full = start();
  full.append("style", JSON.stringify({ preset: "clean" }));
  if (idea) {
    full.append("context", JSON.stringify({ text: `A student explains "${idea}" in their own words.` }));
    full.append("vocabulary", JSON.stringify([{ word: idea }]));
  }
  try {
    const data = await sarvam("/v2/dictate", full).catch((problem) => {
      console.error(problem);
      return sarvam("/v2/dictate", start()); // try again with only the recording
    });
    return Response.json({ text: String(data?.text ?? "").trim() });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "Dictate couldn't read that." }, { status: 502 });
  }
}
