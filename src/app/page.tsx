"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Burst } from "./art";
import {
  FUN,
  LEVELS,
  NOTES,
  SKILLS,
  loadEarned,
  makeSteps,
  nextFunCards,
  readNotes,
  retell,
  writeLessons,
  type Card,
  type Earned,
} from "./cards";
import Collection from "./Collection";
import { useSpeaker } from "./hooks";
import { LANGUAGES } from "./languages";
import Lesson from "./Lesson";
import { Choices, FOCUS, MAIN, NotesForm } from "./parts";
import Sky from "./Sky";
import { MODES, type Mode } from "./themes";
import { loadMyTopics, planTopic, TOPICS, type Topic } from "./topics";
import { CodeView, HomeView, Tabs, TopicsView, TopicView } from "./views";
import { useWords } from "./words";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Archivo:wdth,wght@125,800&family=Michroma&family=Fraunces:opsz,wght@9..144,400&family=Unbounded:wght@600&family=Doto:wght@900&family=Instrument+Serif:ital@1&family=JetBrains+Mono&family=Anek+Bangla:wght@400..700&family=Anek+Devanagari:wght@400..700&family=Anek+Gujarati:wght@400..700&family=Anek+Gurmukhi:wght@400..700&family=Anek+Kannada:wght@400..700&family=Anek+Malayalam:wght@400..700&family=Anek+Odia:wght@400..700&family=Anek+Tamil:wght@400..700&family=Anek+Telugu:wght@400..700&display=swap";
const INDIC =
  "'Anek Tamil', 'Anek Devanagari', 'Anek Telugu', 'Anek Kannada', 'Anek Malayalam', 'Anek Bangla', 'Anek Gujarati', 'Anek Gurmukhi', 'Anek Odia'";

type View = "home" | "topics" | "topic" | "path" | "code" | "loading" | "feed";
// What the cards are about: an idea inside a topic, or just a name like "Wow facts".
type Plan = { name: string; topic?: Topic; idea?: number };

function save(name: string, value: string) {
  try {
    localStorage.setItem(`skillscroll-${name}`, value);
  } catch {}
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("light");
  const [language, setLanguage] = useState("English");
  const [level, setLevel] = useState("student");
  const [handsFree, setHandsFree] = useState(false);
  const [view, setView] = useState<View>("home");
  const [myTopics, setMyTopics] = useState<Topic[]>([]); // topics made from what someone typed
  const [topic, setTopic] = useState<Topic>(TOPICS[0]);
  const [known, setKnown] = useState<Set<string>>(() => new Set());
  const [lesson, setLesson] = useState<Plan>({ name: "" });
  const [source, setSource] = useState<Card[]>([]); // the cards in English
  const [cards, setCards] = useState<Card[]>([]); // the cards people see
  const [set, setSet] = useState(0); // goes up with every new set of cards
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [stage, setStage] = useState("");
  const [earned, setEarned] = useState<Earned[]>([]); // ideas people have understood
  const [burst, setBurst] = useState(0);
  const notes = useRef("");
  const notesBox = useRef<HTMLDialogElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const opened = useRef({ language, level });
  const free = useRef(handsFree);
  const speaker = useSpeaker();
  const say = useWords(language);

  const topics = useMemo(() => [...myTopics, ...TOPICS], [myTopics]);
  const nameOf = useCallback((item: Topic) => item.names?.[language] ?? say(item.title), [language, say]);
  const languageLabel = LANGUAGES.find((item) => item.id === language)?.label ?? language;
  const steps = useMemo(() => makeSteps(cards, source), [cards, source]);
  const inLesson = view === "loading" || view === "feed";
  const styled = view === "topic" ? topic.look : inLesson ? lesson.topic?.look : undefined;
  const colors = {
    ...MODES[mode],
    ...(styled ? { "--accent": styled[mode] } : {}),
    "--indic": INDIC,
  } as CSSProperties;
  const script = LANGUAGES.find((item) => item.id === language)?.script;
  const nextIdea =
    lesson.topic?.ideas.findIndex((idea, i) => i !== lesson.idea && !known.has(idea.title)) ?? -1;
  // The topic someone is in the middle of, to show on the home page.
  const current = topics.find((item) => {
    const done = item.ideas.filter((idea) => known.has(idea.title)).length;
    return item.id === topic.id && done > 0 && done < item.ideas.length;
  });

  useEffect(() => {
    free.current = handsFree;
  }, [handsFree]);

  // Bring back everything from last time.
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const mode = localStorage.getItem("skillscroll-mode");
        if (mode === "light" || mode === "dark") setMode(mode);
        const language = localStorage.getItem("skillscroll-language");
        if (LANGUAGES.some((item) => item.id === language)) setLanguage(language!);
        const level = localStorage.getItem("skillscroll-level");
        if (LEVELS.some((item) => item.id === level)) setLevel(level!);
        setEarned(loadEarned());
        const mine = loadMyTopics();
        setMyTopics(mine);
        const last = localStorage.getItem("skillscroll-topic");
        const found = [...mine, ...TOPICS].find((item) => item.id === last);
        if (found) setTopic(found);
        const known = JSON.parse(localStorage.getItem("skillscroll-learned") ?? "null");
        if (Array.isArray(known)) setKnown(new Set(known.map(String)));
      } catch {}
    });
  }, []);

  const goTo = useCallback((index: number) => {
    const target = feed.current?.querySelectorAll("article")[index];
    if (!target || !feed.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    feed.current.scrollTo({
      top: target.offsetTop - feed.current.offsetTop,
      behavior: calm ? "auto" : "smooth",
    });
  }, []);

  function saveKnown(next: Set<string>) {
    setKnown(next);
    save("learned", JSON.stringify([...next]));
  }

  function mark(titles: string[], now: boolean) {
    const next = new Set(known);
    titles.forEach((title) => (now ? next.add(title) : next.delete(title)));
    saveKnown(next);
  }

  // A right answer or finished exercises light up the idea in the network.
  function learned() {
    setBurst((count) => count + 1);
    const idea = lesson.topic?.ideas[lesson.idea ?? -1];
    if (idea && !known.has(idea.title)) mark([idea.title], true);
  }

  // A right answer also keeps the card.
  function earn(id: string, card: Card) {
    learned();
    if (earned.some((item) => item.id === id)) return;
    const next = [
      ...earned,
      { id, title: card.title, body: card.body, language: card.language ?? "English" },
    ];
    setEarned(next);
    save("earned", JSON.stringify(next));
  }

  function go(to: View) {
    request.current += 1; // forget anything that is still loading
    speaker.stop();
    setError("");
    setNotice("");
    setView(to);
  }

  function chooseTopic(item: Topic) {
    setTopic(item);
    save("topic", item.id);
  }

  function openTopic(item: Topic) {
    chooseTopic(item);
    go("topic");
  }

  // Someone typed or said what they study and want to build.
  async function ask(wish: string) {
    go("loading");
    const mine = request.current;
    setLesson({ name: wish });
    setStage("Sarvam 105B is planning the ideas between you and that.");
    try {
      const planned = await planTopic(wish);
      if (mine !== request.current) return;
      if (planned === "blocked") {
        setView("home");
        setError("SkillScroll can't make a path for that. Try something else.");
        return;
      }
      const next = [planned, ...myTopics.filter((item) => item.id !== planned.id)].slice(0, 6);
      setMyTopics(next);
      save("topics", JSON.stringify(next));
      openTopic(planned);
    } catch (problem) {
      if (mine !== request.current) return;
      console.error(problem);
      setView("home");
      setError("Your path didn't load. Check your connection and try again.");
    }
  }

  // Gets cards for a lesson. With "again", it keeps the same cards but in the new language.
  async function show(next: Plan, again?: Card[], file?: { file: File; language: string }) {
    go("loading");
    const mine = request.current;
    const back: View = next.topic ? "topic" : "home";
    if (next.topic) chooseTopic(next.topic);
    setLesson(next);
    try {
      let english = again;
      if (!english) {
        if (FUN.includes(next.name)) {
          english = nextFunCards(next.name);
          setStage("Getting your cards ready.");
          // Saved cards are instant, so wait a moment to enjoy the flight.
          const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!calm) await new Promise((done) => setTimeout(done, 1100));
          if (mine !== request.current) return;
        } else {
          if (file) {
            setStage("Sarvam Document AI is reading your notes. This can take a minute.");
            const text = await readNotes(file.file, file.language, () => mine === request.current);
            if (mine !== request.current) return;
            if (text.length < 40) {
              setView("home");
              setError("There wasn't enough text to read. Try a clearer photo.");
              return;
            }
            notes.current = text;
          }
          setStage("Sarvam 105B is writing. Prism is checking every card and question.");
          const idea = next.topic?.ideas[next.idea ?? -1];
          const about = idea ? `${idea.title}. ${idea.line} (one idea in the topic "${next.topic!.title}"${idea.part === "basics" ? ", for someone who has never done this before" : ""})` : next.name;
          const lessons = await writeLessons(about, next.name === NOTES ? notes.current : "");
          if (mine !== request.current) return;
          if (lessons.blocked) {
            setView(back);
            setError("SkillScroll can't make cards about that. Try another skill.");
            return;
          }
          english = lessons.cards;
        }
      }
      if (language !== "English" || level !== "student")
        setStage("Sarvam 105B is retelling the cards your way.");
      const result = await retell(english, language, level);
      if (mine !== request.current) return;
      setSource(english);
      setCards(result.cards);
      setSet((count) => count + 1);
      setNotice(result.notice);
      setView("feed");
    } catch (problem) {
      if (mine !== request.current) return;
      console.error(problem);
      setView(back);
      setError(
        file
          ? "Your notes couldn't be read. Try a clear JPG, PNG or a PDF under 4 MB."
          : "The cards didn't load. Check your connection and try again.",
      );
    }
  }

  const openIdea = (item: Topic, idea: number) => show({ name: item.ideas[idea].title, topic: item, idea });

  function read(index: number, words?: string) {
    const step = steps[index];
    if (!step) return;
    const { card, quiz } = step;
    const text =
      words ?? (quiz ? card.question! : [card.title, card.body, card.example].filter(Boolean).join("\n"));
    speaker.play(index, text, card.language ?? "English", () => {
      if (!free.current || quiz || index + 1 >= steps.length) return;
      goTo(index + 1);
      read(index + 1);
    });
  }

  function chooseLanguage(id: string) {
    setLanguage(id);
    save("language", id);
  }

  function chooseLevel(id: string) {
    setLevel(id);
    save("level", id);
  }

  function openSettings() {
    opened.current = { language, level };
    settings.current?.showModal();
  }

  function closeSettings() {
    const changed = opened.current.language !== language || opened.current.level !== level;
    if (changed && view === "feed") show(lesson, source);
  }

  function openPlace(name: string) {
    if (name === "Topics") go("topics");
    else if (name === "My path") go("path");
    else if (name === "Code") go("code");
    else show({ name: FUN[0] });
  }

  const here =
    view === "topics" || view === "topic"
      ? "Topics"
      : view === "path"
        ? "My path"
        : view === "code"
          ? "Code"
          : inLesson && FUN.includes(lesson.name)
          ? "Just curious"
          : "";
  const languages = (
    <div
      role="group"
      aria-label={say("Choose your language")}
      className={`-mx-5 flex gap-x-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 ${mode === "dark" ? "lg:justify-center" : ""}`}
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === language}
          aria-label={item.id}
          onClick={() => chooseLanguage(item.id)}
          className={`min-h-11 flex-none rounded text-lg ${FOCUS} ${item.id === language ? "underline decoration-[var(--accent)] decoration-2 underline-offset-8" : "text-[var(--soft)] hover:text-[var(--ink)]"}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  const lessonName = lesson.topic ? say(lesson.name) : FUN.includes(lesson.name) ? say(lesson.name) : lesson.name;
  const problem = speaker.problem || error || notice;

  return (
    <main
      className="relative flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg)] text-[var(--ink)]"
      data-indic={script ? "" : undefined}
      style={{ ...colors, colorScheme: mode, fontFamily: `'Newsreader', ${INDIC}, Georgia, serif` }}
    >
      <link rel="stylesheet" href={FONTS} precedence="default" />
      {view === "loading" && <Sky colors={[MODES[mode]["--ink"], styled?.[mode] ?? MODES[mode]["--accent"]]} />}
      {burst > 0 && <Burst key={burst} />}

      <header className="relative flex flex-none items-center gap-11 px-5 pt-3 lg:h-[76px] lg:px-16 lg:pt-0">
        <button
          type="button"
          onClick={() => go("home")}
          aria-label="SkillScroll home"
          className={`min-h-11 rounded text-[1.65rem] font-medium tracking-[-0.02em] ${FOCUS}`}
        >
          SkillScroll
        </button>
        <nav aria-label="Main" className="hidden min-w-0 gap-7 overflow-x-auto [scrollbar-width:none] lg:flex">
          <Tabs here={here} say={say} onOpen={openPlace} />
        </nav>
        <div className="ml-auto flex flex-none gap-5 text-lg lg:gap-7">
          <button
            type="button"
            onClick={openSettings}
            aria-label={`${say("Language and age")}. ${language}`}
            className={`min-h-11 rounded text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`}
          >
            {languageLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = mode === "light" ? "dark" : "light";
              setMode(next);
              save("mode", next);
            }}
            className={`min-h-11 rounded text-[var(--soft)] hover:text-[var(--ink)] ${FOCUS}`}
          >
            {mode === "light" ? say("Dark") : say("Light")}
          </button>
        </div>
      </header>

      {view === "home" && (
        <HomeView
          mode={mode}
          say={say}
          nameOf={nameOf}
          error={error && say(error)}
          languages={languages}
          language={language}
          level={level}
          going={
            current
              ? {
                  topic: current,
                  done: current.ideas.filter((idea) => known.has(idea.title)).length,
                  next: say(current.ideas.find((idea) => !known.has(idea.title))!.title),
                  open: () => openIdea(current, current.ideas.findIndex((idea) => !known.has(idea.title))),
                }
              : null
          }
          onAll={() => go("topics")}
          onAsk={ask}
          onTopic={openTopic}
          onNotes={() => notesBox.current?.showModal()}
        />
      )}

      {view === "topics" && (
        <TopicsView
          say={say}
          nameOf={nameOf}
          topics={topics}
          known={known}
          skills={[...FUN, ...SKILLS]}
          onTopic={openTopic}
          onSkill={(name) => show({ name })}
        />
      )}

      {view === "code" && <CodeView say={say} language={language} level={level} />}

      {view === "topic" && (
        <TopicView
          say={say}
          nameOf={nameOf}
          topic={topic}
          known={known}
          level={level}
          onLevel={chooseLevel}
          onBack={() => go("topics")}
          onIdea={(idea) => openIdea(topic, idea)}
          onKnown={mark}
          onPath={() => go("path")}
        />
      )}

      {view === "path" && (
        <Collection
          topics={topics}
          topic={topic}
          known={known}
          earned={earned}
          say={say}
          nameOf={nameOf}
          sound={speaker.now}
          onTopic={chooseTopic}
          onIdea={(idea) => openIdea(topic, idea)}
          onListen={(index, item) =>
            speaker.now?.index === index
              ? speaker.stop()
              : speaker.play(index, `${item.title}\n${item.body}`, item.language)
          }
        />
      )}

      {view === "loading" && (
        <div role="status" className="relative flex min-h-0 flex-1 items-center justify-center px-6 text-center">
          <div
            className="flex max-w-3xl flex-col gap-4 px-6 py-24 lg:px-28 lg:py-36"
            style={{ background: "radial-gradient(closest-side, var(--bg) 58%, transparent)" }}
          >
            <p className="h-lg text-balance">
              {lessonName}
            </p>
            <p className="text-balance text-xl leading-snug text-[var(--soft)] lg:text-2xl">{say(stage)}</p>
          </div>
        </div>
      )}

      {view === "feed" && (
        <Lesson
          key={set}
          name={lessonName}
          place={
            lesson.topic
              ? `${say(lesson.topic.field)}, ${(lesson.idea ?? 0) + 1} / ${lesson.topic.ideas.length}`
              : say("Home")
          }
          steps={steps}
          notes={lesson.name === NOTES}
          idea={
            lesson.topic
              ? lesson.topic.ideas[lesson.idea ?? 0]
              : FUN.includes(lesson.name)
                ? null
                : { title: lesson.name === NOTES ? source[0]?.title : lesson.name, line: source[0]?.body ?? "" }
          }
          topic={lesson.topic?.title ?? lesson.name}
          language={language}
          level={level}
          say={say}
          problem={problem}
          sound={speaker.now}
          box={feed}
          next={
            lesson.topic && nextIdea >= 0
              ? {
                  title: say(lesson.topic.ideas[nextIdea].title),
                  open: () => openIdea(lesson.topic!, nextIdea),
                }
              : null
          }
          onRead={read}
          onStop={speaker.stop}
          onRight={(id, card) => {
            speaker.stop();
            earn(id, card);
          }}
          onDone={learned}
          onBack={() => go(lesson.topic ? "topic" : "home")}
          onMore={() => show(lesson)}
        />
      )}

      {(view !== "home" && view !== "feed" ? error || speaker.problem : "") && (
        <p role="alert" className="relative flex-none px-5 py-3 text-lg text-[var(--accent)] lg:px-16">
          {say(error || speaker.problem)}
        </p>
      )}

      <nav
        aria-label="Main"
        className="relative flex flex-none justify-between gap-x-5 overflow-x-auto border-t [scrollbar-width:none] border-[var(--line)] bg-[var(--bg)] px-5 py-1.5 lg:hidden"
      >
        <Tabs here={here} say={say} onOpen={openPlace} />
      </nav>

      <dialog
        ref={notesBox}
        aria-label={say("Turn your notes or syllabus into cards")}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[90dvh] w-[min(92vw,540px)] overflow-y-auto rounded border border-[var(--line)] bg-[var(--bg)] p-0 text-[var(--ink)] backdrop:bg-black/60"
      >
        <NotesForm
          say={say}
          onFile={(file, notesLanguage) => {
            notesBox.current?.close();
            show({ name: NOTES }, undefined, { file, language: notesLanguage });
          }}
        />
      </dialog>

      <dialog
        ref={settings}
        aria-label={say("Language and age")}
        onClose={closeSettings}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[90dvh] w-[min(92vw,580px)] overflow-y-auto rounded border border-[var(--line)] bg-[var(--bg)] p-0 text-[var(--ink)] backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-7 p-6 lg:p-8">
          <Choices
            title={say("Which language feels like home?")}
            name="language"
            options={LANGUAGES}
            value={language}
            onChange={chooseLanguage}
          />
          <Choices
            title={say("How should we explain it?")}
            name="level"
            options={LEVELS.map((item) => ({ ...item, label: say(item.label) }))}
            value={level}
            onChange={chooseLevel}
          />
          <label className="flex cursor-pointer items-center gap-3 text-lg">
            <input
              type="checkbox"
              checked={handsFree}
              onChange={(event) => setHandsFree(event.target.checked)}
              className="h-6 w-6 accent-[var(--accent)]"
            />
            {say("Keep reading the next cards to me")}
          </label>
          <button type="button" onClick={() => settings.current?.close()} className={MAIN}>
            {say("Done")}
          </button>
        </div>
      </dialog>
    </main>
  );
}
