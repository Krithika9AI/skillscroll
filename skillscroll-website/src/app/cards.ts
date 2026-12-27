import { FACTS, HOW_TOS } from "./facts";

export type Card = {
  title: string;
  body: string;
  example: string;
  why?: string;
  checked?: string; // link where a fact was confirmed
  useful?: number; // Sarvam Prism, 0 to 3
  hard?: number; // Sarvam Prism, 0 to 2
  language?: string;
  by?: string; // who retold it: Sarvam 105B or Mayura
};

export const SKILLS = [
  "Python basics",
  "Interview answers",
  "Investing basics",
  "English speaking",
  "Productivity",
];

export const FUN = ["Surprise me", "Wow facts", "How to"];

export const LEVELS = [
  { id: "kid", label: "A kid" },
  { id: "student", label: "A student" },
  { id: "adult", label: "A grown-up" },
];

const CARDS_AT_ONCE = 6;
const decks: Record<string, Card[]> = {};

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function newDeck(topic: string): Card[] {
  const facts = shuffle(FACTS);
  const howTos = shuffle(HOW_TOS);
  if (topic === "Wow facts") return facts;
  if (topic === "How to") return howTos;
  return facts.flatMap((fact, i) => (howTos[i] ? [fact, howTos[i]] : [fact]));
}

// Takes the next few fun cards. Nothing repeats until the whole deck is used.
export function nextFunCards(topic: string) {
  let deck = decks[topic] ?? [];
  if (deck.length < CARDS_AT_ONCE) deck = newDeck(topic);
  decks[topic] = deck.slice(CARDS_AT_ONCE);
  return deck.slice(0, CARDS_AT_ONCE);
}

async function post(url: string, body: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

export async function writeLessons(skill: string): Promise<{ cards: Card[]; blocked: boolean }> {
  const data = await post("/api/generate", { skill });
  const cards: Card[] = Array.isArray(data.cards) ? data.cards : [];
  if (!cards.length && !data.blocked) throw new Error("No cards came back");
  return { cards, blocked: Boolean(data.blocked) };
}

// Gives back the cards in another language or level, and a message if some couldn't be changed.
export async function retell(cards: Card[], language: string, level: string) {
  if (language === "English" && level === "student") return { cards, notice: "" };
  const data = await post("/api/retell", {
    cards: cards.map(({ title, body, example, why }) => ({ title, body, example, why })),
    language,
    level,
  }).catch((problem) => {
    console.error(problem);
    return null;
  });
  if (!data) {
    return { cards, notice: "Sarvam couldn't rewrite these cards, so they are in their original words." };
  }
  return {
    cards: cards.map((card, i) => ({ ...card, ...data.cards[i] })),
    notice:
      data.unchanged > 0 ? "Some cards couldn't be rewritten, so they are in their original words." : "",
  };
}

export function randomScene() {
  return Math.floor(Math.random() * 6);
}
