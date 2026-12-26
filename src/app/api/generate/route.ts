import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { skill } = await req.json();

    const response = await fetch("https://api.sarvam.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": process.env.SARVAM_API_KEY || "",
      },
      body: JSON.stringify({
        model: "sarvam-105b-conversations",
        messages: [
          {
            role: "user",
            content: "Create a short, useful learning card for someone learning " + skill + ". Keep it under 70 words. Make it practical and clear. Start with a short catchy title.",
          },
        ],
        max_tokens: 150,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "Could not generate a learning card right now.";

    return NextResponse.json({
      cards: [
        {
          title: skill + " Tip",
          body: content,
          example: "",
        },
      ],
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { cards: [], error: "Failed to generate card" },
      { status: 500 }
    );
  }
}