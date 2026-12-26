import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text, language } = await req.json();

    const langMap: Record<string, string> = {
      English: "en-IN",
      Tamil: "ta-IN",
      Hindi: "hi-IN",
      Tanglish: "en-IN",
    };

    const language_code = langMap[language] || "en-IN";

    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": process.env.SARVAM_API_KEY || "",
      },
      body: JSON.stringify({
        text: text.slice(0, 2400),
        language_code,
        model: "bulbul:v4-flash",
        speaker: "shubh_enhi_ads",
      }),
    });

    const data = await response.json();
    const audioBase64 = data.audios?.[0];

    if (!audioBase64) {
      return NextResponse.json({ error: "No audio returned" }, { status: 500 });
    }

    return NextResponse.json({ audio: audioBase64 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "TTS failed" }, { status: 500 });
  }
}