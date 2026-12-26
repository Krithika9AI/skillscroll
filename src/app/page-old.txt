"use client";

import { useState } from "react";

export default function Home() {
  const [skill, setSkill] = useState("Python basics");
  const [cards, setCards] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const generateCard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill }),
      });
      const data = await res.json();
      setCards((prev) => [data.content, ...prev]);
    } catch (err) {
      alert("Failed to generate card");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-md mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold tracking-tight">SkillScroll</h1>
        <p className="text-zinc-400 mt-2">Scroll useful learning instead of doomscrolling</p>

        <div className="mt-8">
          <label className="text-sm text-zinc-400">What do you want to learn?</label>
          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="w-full mt-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white"
          >
            <option>Python basics</option>
            <option>Interview answers</option>
            <option>Investing basics</option>
            <option>English speaking</option>
            <option>Productivity</option>
          </select>
        </div>

        <button
          onClick={generateCard}
          disabled={loading}
          className="mt-6 w-full bg-gradient-to-r from-violet-600 to-pink-500 rounded-2xl py-4 font-semibold disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate new card"}
        </button>

        <div className="mt-10 space-y-4">
          {cards.map((card, i) => (
            <div
              key={i}
              className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-6"
            >
              <p className="whitespace-pre-line leading-relaxed">{card}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}