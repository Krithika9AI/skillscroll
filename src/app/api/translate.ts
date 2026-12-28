// Mayura translates one piece of text.

import type { Language } from "../languages";
import { sarvam } from "./sarvam";

export async function translate(text: string, language: Language) {
  if (!text) return "";
  const data = await sarvam(
    "/translate",
    {
      input: text,
      source_language_code: "en-IN",
      target_language_code: language.code,
      model: "mayura:v1",
      mode: language.id === "Tanglish" ? "code-mixed" : "modern-colloquial",
      numerals_format: "international",
      ...(language.id === "Tanglish" ? { output_script: "roman" } : {}),
    },
    10,
  );
  return String(data?.translated_text ?? "");
}
