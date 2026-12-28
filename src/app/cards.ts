import { FACTS, HOW_TOS } from "./facts";

export type Card = {
  title: string;
  body: string;
  example: string;
  why?: string;
  question?: string;
  right?: string;
  wrong1?: string;
  wrong2?: string;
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

export const NOTES = "My notes";

export const FUN = ["Surprise me", "Wow facts", "How to"];

export const LEVELS = [
  { id: "kid", label: "Explain it to a kid" },
  { id: "student", label: "To a student" },
  { id: "adult", label: "Straight to the point" },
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

export async function writeLessons(skill: string, notes = ""): Promise<{ cards: Card[]; blocked: boolean }> {
  const data = await post("/api/generate", { skill, notes });
  const cards: Card[] = Array.isArray(data.cards) ? data.cards : [];
  if (!cards.length && !data.blocked) throw new Error("No cards came back");
  return { cards, blocked: Boolean(data.blocked) };
}

// Gives back the cards in another language or level, and a message if some couldn't be changed.
export async function retell(cards: Card[], language: string, level: string) {
  if (language === "English" && level === "student") return { cards, notice: "" };
  const data = await post("/api/retell", {
    cards: cards.map(({ title, body, example, why, question, right, wrong1, wrong2 }) => ({
      title,
      body,
      example,
      why,
      question,
      right,
      wrong1,
      wrong2,
    })),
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

// The feed: lesson cards, with a quick question after every two of them.
export type Step = { card: Card; id: string; quiz: boolean };

export function makeSteps(cards: Card[], source: Card[]): Step[] {
  const steps: Step[] = [];
  cards.forEach((card, i) => {
    steps.push({ card, id: source[i].title, quiz: false });
    if (i % 2 === 0) return;
    const about = [i - 1, i].find((index) => cards[index].question);
    if (about !== undefined) steps.push({ card: cards[about], id: source[about].title, quiz: true });
  });
  return steps;
}

export async function explainAgain(card: Card, picked: string, level: string) {
  const { title, body, example, why, question, right, language } = card;
  return post("/api/simpler", {
    title,
    body,
    example,
    why,
    question,
    right,
    picked,
    language,
    level,
  }) as Promise<{
    title: string;
    body: string;
  }>;
}

// Phone photos are big, so make them smaller before sending.
async function shrink(file: File) {
  if (!file.type.startsWith("image/")) return file;
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2200 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!blob) throw new Error("The photo couldn't be opened");
  return new File([blob], "notes.jpg", { type: "image/jpeg" });
}

// Sends notes to Document AI and waits for the text.
export async function readNotes(file: File, language: string, stillWanted: () => boolean): Promise<string> {
  const small = await shrink(file);
  if (small.size > 4_000_000) throw new Error("too big");
  const form = new FormData();
  form.append("file", small);
  form.append("language", language);
  const started = await fetch("/api/notes", { method: "POST", body: form });
  const { job } = await started.json();
  if (!job) throw new Error("Document AI didn't start");
  for (let tries = 0; tries < 60 && stillWanted(); tries++) {
    await new Promise((done) => setTimeout(done, 2000));
    const answer = await fetch(`/api/notes?job=${encodeURIComponent(job)}`).then((response) =>
      response.json(),
    );
    if (answer.state === "done") return answer.text;
    if (answer.state !== "reading") throw new Error("Document AI couldn't read it");
  }
  throw new Error("Document AI took too long");
}

// Something a person has understood. It stays in their browser.
export type Earned = { id: string; title: string; body: string; language: string };

export function loadEarned(): Earned[] {
  const saved = JSON.parse(localStorage.getItem("skillscroll-earned") ?? "[]");
  if (!Array.isArray(saved)) return [];
  const everyCard = [...FACTS, ...HOW_TOS];
  return saved.flatMap((item) => {
    // The first version saved only the title.
    const id = typeof item === "string" ? item : item?.id;
    if (typeof id !== "string") return [];
    const card = everyCard.find((one) => one.title === id);
    return [
      {
        id,
        title: String(item.title ?? id),
        body: String(item.body ?? card?.body ?? ""),
        language: String(item.language ?? "English"),
      },
    ];
  });
}
