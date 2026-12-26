"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DAY_SCENES, SPACE_SCENES, type Scene } from "./scenes";

/* ------------------------------------------------------------------ */
/* 1. MATCH THESE TO YOUR OLD page.tsx                                 */
/* ------------------------------------------------------------------ */

const SKILLS = [
  "Python basics",
  "Interview answers",
  "Investing basics",
  "English speaking",
  "Productivity"
];

const API_URL = "/api/generate";

/* ------------------------------------------------------------------ */
/* 2. Reading the cards that come back from the API                    */
/* ------------------------------------------------------------------ */

type Card = { title: string; body: string; example: string };

function firstText(item: Record<string, unknown>, names: string[]) {
  for (const name of names) {
    const value = item[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function findList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (typeof data === "string") {
    const start = data.indexOf("[");
    const end = data.lastIndexOf("]");
    if (start === -1 || end <= start) return [];
    try {
      return findList(JSON.parse(data.slice(start, end + 1)));
    } catch {
      return [];
    }
  }
  if (data && typeof data === "object") {
    for (const value of Object.values(data)) {
      const list = findList(value);
      if (list.length > 0) return list;
    }
  }
  return [];
}

function toCards(data: unknown): Card[] {
  return findList(data)
    .map((item) => {
      if (typeof item === "string") return { title: "", body: item, example: "" };
      const card = (item ?? {}) as Record<string, unknown>;
      return {
        title: firstText(card, ["title", "heading", "question", "front"]),
        body: firstText(card, [
          "body", "content", "text", "explanation", "description", "answer", "back",
        ]),
        example: firstText(card, ["example", "code", "tip"]),
      };
    })
    .filter((card) => card.title || card.body);
}

/* ------------------------------------------------------------------ */
/* 3. The three themes                                                 */
/* ------------------------------------------------------------------ */

type ThemeName = "space" | "day" | "notebook";

type Theme = {
  label: string;
  swatch: string;
  scenes: Scene[];
  colors: Record<string, string>;
};

const THEMES: Record<ThemeName, Theme> = {
  notebook: {
    label: "Notebook theme",
    swatch: "conic-gradient(#C9182F 0 33%, #FFC629 0 66%, #1FA37A 0)",
    scenes: DAY_SCENES,
    colors: {
      "--bg": "#2450B2", "--ink": "#FFFFFF", "--text": "#1D1A4B",
      "--chip": "#FFFFFF", "--chip-ink": "#1D1A4B",
      "--chip-on": "#FFC629", "--chip-on-ink": "#1D1A4B",
      "--box": "transparent", "--box-ink": "#1F4FBF",
      "--button": "#FFC629", "--button-ink": "#1D1A4B",
    },
  },
  day: {
    label: "Day theme",
    swatch: "#BFE6FF",
    scenes: DAY_SCENES,
    colors: {
      "--bg": "#BFE6FF", "--ink": "#1D1A4B", "--text": "#1D1A4B",
      "--chip": "#FFFFFF", "--chip-ink": "#1D1A4B",
      "--chip-on": "#1D1A4B", "--chip-on-ink": "#FFFFFF",
      "--box": "#FFFFFF", "--box-ink": "#B0165A",
      "--button": "#1D1A4B", "--button-ink": "#FFFFFF",
    },
  },
  space: {
    label: "Space theme",
    swatch: "#14103A",
    scenes: SPACE_SCENES,
    colors: {
      "--bg": "#14103A", "--ink": "#FFFFFF", "--text": "#FFFFFF",
      "--chip": "#30296B", "--chip-ink": "#FFFFFF",
      "--chip-on": "#FFFFFF", "--chip-on-ink": "#14103A",
      "--box": "#30296B", "--box-ink": "#FFE58A",
      "--button": "#8FE3E0", "--button-ink": "#14103A",
    },
  },
};

const THEME_ORDER: ThemeName[] = ["notebook", "day", "space"];
const STICKER_COLORS = ["#C9182F", "#0B6E5A", "#8FD0F5", "#7C5CE0"];

const NOTEBOOK_PAGE: CSSProperties = {
  backgroundColor: "#FFFFFF",
  backgroundImage:
    "linear-gradient(90deg, transparent 30px, #E5637A 30px, #E5637A 32px, transparent 32px), repeating-linear-gradient(180deg, transparent 0 31px, #C9DAF7 31px 32px)",
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400..800&family=Anek+Latin:wght@400..800&family=Anek+Tamil:wght@400..800&family=Kalam:wght@400;700&display=swap";

const FOCUS =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]";

/* ------------------------------------------------------------------ */
/* 4. Small pieces of the screen                                       */
/* ------------------------------------------------------------------ */

function Picture({ scene }: { scene: Scene }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 380 300"
      className="block h-full w-full overflow-visible"
      dangerouslySetInnerHTML={{ __html: scene.art }}
    />
  );
}

function SceneBox({ scene, theme, index }: { scene: Scene; theme: ThemeName; index: number }) {
  if (theme !== "notebook") {
    return (
      <div className="aspect-[380/300] max-h-[42vh] w-full flex-none">
        <Picture scene={scene} />
      </div>
    );
  }
  return (
    <div
      className="h-[26vh] min-h-[150px] flex-auto rounded-md p-1.5"
      style={{
        background: STICKER_COLORS[index % STICKER_COLORS.length],
        transform: `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
      }}
    >
      <div className="h-full rounded-[3px] border-2 border-[#FFC629] p-1">
        <Picture scene={scene} />
      </div>
    </div>
  );
}

function LessonCard({ card, scene, theme, index }: {
  card: Card; scene: Scene; theme: ThemeName; index: number;
}) {
  const notebook = theme === "notebook";
  return (
    <article
      className={`flex snap-start flex-col ${
        notebook ? "mb-3 min-h-[calc(100%-52px)] gap-4 rounded-xl p-5" : "min-h-[calc(100%-96px)] gap-3 px-1 pb-5"
      }`}
      style={notebook ? NOTEBOOK_PAGE : undefined}
    >
      <SceneBox scene={scene} theme={theme} index={index} />
      <div className={`flex flex-none flex-col gap-3 text-[var(--text)] ${notebook ? "pl-6" : ""}`}>
        {card.title && (
          <h2 className="text-balance text-[2.1rem] font-extrabold leading-[1.05] tracking-tight">
            {card.title}
          </h2>
        )}
        {card.body && (
          <p
            className="whitespace-pre-line text-lg leading-snug"
            style={notebook ? { fontFamily: "Kalam, 'Anek Tamil', 'Anek Devanagari', cursive" } : undefined}
          >
            {card.body}
          </p>
        )}
        {card.example && (
          <p
            className={`whitespace-pre-wrap break-words rounded-xl bg-[var(--box)] text-[17px] font-semibold leading-normal text-[var(--box-ink)] ${
              notebook ? "" : "px-4 py-3"
            }`}
          >
            {card.example}
          </p>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* 5. The page                                                         */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [themeName, setThemeName] = useState<ThemeName>("space");
  const [skill, setSkill] = useState(SKILLS[0]);
  const [cards, setCards] = useState<Card[]>([]);
  const [firstScene, setFirstScene] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const feed = useRef<HTMLDivElement>(null);

  const theme = THEMES[themeName];
  const sceneFor = (i: number) => theme.scenes[(firstScene + i) % theme.scenes.length];

  useEffect(() => {
    try {
      const saved = localStorage.getItem("skillscroll-theme");
      if (saved && saved in THEMES) setThemeName(saved as ThemeName);
    } catch {}
  }, []);

  function chooseTheme(name: ThemeName) {
    setThemeName(name);
    try {
      localStorage.setItem("skillscroll-theme", name);
    } catch {}
  }

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill }),
      });
      if (!response.ok) throw new Error(`API answered with status ${response.status}`);
      const data = await response.json();
      const newCards = toCards(data);
      if (newCards.length === 0) throw new Error("No cards found in the API answer");
      setCards(newCards);
      setFirstScene(Math.floor(Math.random() * 6));
      feed.current?.scrollTo({ top: 0 });
    } catch (problem) {
      console.error(problem);
      setError("The cards didn't load. Check your connection and tap the button again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="h-[100dvh] bg-[var(--bg)] text-[var(--ink)] transition-colors duration-300 motion-reduce:transition-none"
      style={{
        ...(theme.colors as CSSProperties),
        fontFamily: "'Anek Latin', 'Anek Tamil', 'Anek Devanagari', system-ui, sans-serif",
      }}
    >
      <link rel="stylesheet" href={FONTS} precedence="default" />

      <div className="mx-auto flex h-full max-w-[460px] flex-col">
        <header className="flex flex-none flex-col gap-2 px-5 pt-4">
          <div className="flex items-center justify-between">
            <h1 className="text-[2.1rem] font-extrabold leading-none tracking-tight">SkillScroll</h1>
            <div className="-mr-2 flex">
              {THEME_ORDER.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-label={THEMES[name].label}
                  aria-pressed={name === themeName}
                  onClick={() => chooseTheme(name)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${FOCUS}`}
                >
                  <span
                    className="h-[22px] w-[22px] rounded-full border-2 border-[#8C9AC4]"
                    style={{
                      background: THEMES[name].swatch,
                      boxShadow: name === themeName ? "0 0 0 3px var(--ink)" : "none",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label="Choose a skill"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none]"
          >
            {SKILLS.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === skill}
                onClick={() => setSkill(name)}
                className={`h-11 flex-none whitespace-nowrap rounded-full px-4 text-[17px] font-semibold ${FOCUS} ${
                  name === skill
                    ? "bg-[var(--chip-on)] text-[var(--chip-on-ink)]"
                    : "bg-[var(--chip)] text-[var(--chip-ink)]"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </header>

        <div
          ref={feed}
          tabIndex={0}
          aria-label="Lesson cards"
          aria-busy={loading}
          className="mt-3 min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overflow-x-hidden overscroll-contain px-5 outline-none [scrollbar-width:none]"
        >
          {loading || cards.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className={`h-[42%] w-full ${loading ? "animate-pulse motion-reduce:animate-none" : ""}`}>
                <Picture scene={sceneFor(0)} />
              </div>
              <h2 className="text-[2rem] font-extrabold leading-tight tracking-tight">
                {loading ? `Writing your ${skill} cards` : "What do you want to learn?"}
              </h2>
              {!loading && <p className="text-lg">Pick a skill above, then generate your cards.</p>}
            </div>
          ) : (
            cards.map((card, i) => (
              <LessonCard key={i} card={card} scene={sceneFor(i)} theme={themeName} index={i} />
            ))
          )}
        </div>

        <footer className="flex-none px-5 pb-5 pt-3">
          {error && (
            <p role="alert" className="mb-2 text-center text-base font-semibold">{error}</p>
          )}
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className={`h-14 w-full rounded-full bg-[var(--button)] text-xl font-bold text-[var(--button-ink)] active:scale-[0.98] disabled:opacity-60 motion-reduce:active:scale-100 ${FOCUS}`}
          >
            {loading ? "Generating…" : "Generate cards"}
          </button>
        </footer>
      </div>
    </main>
  );
}