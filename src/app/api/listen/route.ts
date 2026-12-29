// Saaras listens to a short recording in any Indian language and gives back English text.

import { hasKey, sarvam } from "../sarvam";

const MAX_BYTES = 3_000_000;

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof File) || audio.size === 0 || audio.size > MAX_BYTES) {
    return Response.json({ error: "Please send a short recording." }, { status: 400 });
  }
  if (!hasKey()) return Response.json({ error: "The Sarvam key is missing." }, { status: 500 });

  // Browsers add extra details like ";codecs=opus". Keep only the simple type.
  const type = audio.type.split(";")[0] || "audio/webm";
  const clean = new File([await audio.arrayBuffer()], type.includes("mp4") ? "speech.mp4" : "speech.webm", {
    type,
  });
  const body = new FormData();
  body.append("file", clean);
  body.append("model", "saaras:v4");
  body.append("mode", "translate");
  try {
    const data = await sarvam("/speech-to-text", body);
    const text = String(data?.transcript ?? "")
      .trim()
      .replace(/[.।!?]+$/, "")
      .slice(0, 200);
    return Response.json({ text });
  } catch (problem) {
    console.error(problem);
    return Response.json({ error: "Saaras couldn't read that." }, { status: 500 });
  }
}
