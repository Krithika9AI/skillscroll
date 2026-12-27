"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { FUN, LEVELS, SKILLS, nextFunCards, randomScene, retell, writeLessons, type Card } from "./cards";
import { useSpeaker } from "./hooks";
import { LANGUAGES } from "./languages";
import { Ask, Behind, Choices, FOCUS, Icon, LessonCard, Picture } from "./parts";
import Sky from "./Sky";
import { THEMES, THEME_ORDER, type ThemeName } from "./themes";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400..800&family=Anek+Devanagari:wght@400..800&family=Anek+Gujarati:wght@400..800&family=Anek+Gurmukhi:wght@400..800&family=Anek+Kannada:wght@400..800&family=Anek+Latin:wght@400..800&family=Anek+Malayalam:wght@400..800&family=Anek+Odia:wght@400..800&family=Anek+Tamil:wght@400..800&family=Anek+Telugu:wght@400..800&family=Kalam:wght@400;700&display=swap";
const INDIC =
  "'Anek Tamil', 'Anek Devanagari', 'Anek Telugu', 'Anek Kannada', 'Anek Malayalam', 'Anek Bangla', 'Anek Gujarati', 'Anek Gurmukhi', 'Anek Odia'";

function save(name: string, value: string) {
  try {
    localStorage.setItem(`skillscroll-${name}`, value);
  } catch {}
}

export default function Home() {
  const [themeName, setThemeName] = useState<ThemeName>("space");
  const [language, setLanguage] = useState("English");
  const [level, setLevel] = useState("student");
  const [handsFree, setHandsFree] = useState(false);
  const [topic, setTopic] = useState("");
  const [source, setSource] = useState<Card[]>([]); // the cards in English
  const [cards, setCards] = useState<Card[]>([]); // the cards people see
  const [active, setActive] = useState(0);
  const [firstScene, setFirstScene] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const feed = useRef<HTMLDivElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const opened = useRef({ language, level });
  const free = useRef(handsFree);
  const speaker = useSpeaker();

  const theme = THEMES[themeName];
  const sceneFor = (i: number) => theme.scenes[(firstScene + i) % theme.scenes.length];
  const languageLabel = LANGUAGES.find((item) => item.id === language)?.label ?? language;
  const view = loading ? "loading" : cards.length ? "feed" : "home";

  useEffect(() => {
    free.current = handsFree;
  }, [handsFree]);

  // Bring back the choices from last time.
  useEffect(() => {
    try {
      const theme = localStorage.getItem("skillscroll-theme");
      if (theme && theme in THEMES) setThemeName(theme as ThemeName);
      const language = localStorage.getItem("skillscroll-language");
      if (LANGUAGES.some((item) => item.id === language)) setLanguage(language!);
      const level = localStorage.getItem("skillscroll-level");
      if (LEVELS.some((item) => item.id === level)) setLevel(level!);
    } catch {}
  }, []);

  const goTo = useCallback((index: number) => {
    const articles = feed.current?.querySelectorAll("article");
    const target = articles?.[index];
    if (!target || !feed.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    feed.current.scrollTo({
      top: target.offsetTop - feed.current.offsetTop,
      behavior: calm ? "auto" : "smooth",
    });
  }, []);

  // Arrow keys move one card at a time.
  useEffect(() => {
    if (view !== "feed") return;
    function press(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (settings.current?.open || target.closest("input, textarea, select")) return;
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      goTo(active + (event.key === "ArrowDown" ? 1 : -1));
    }
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [view, active, goTo]);

  function watchScroll() {
    const box = feed.current;
    if (!box) return;
    const middle = box.scrollTop + box.clientHeight * 0.4;
    const articles = [...box.querySelectorAll("article")];
    const index = articles.findLastIndex((article) => article.offsetTop - box.offsetTop <= middle);
    if (index >= 0 && index !== active) setActive(index);
  }

  // Shows cards for a topic. With "again", it keeps the same cards but in the new language.
  async function show(name: string, again?: Card[]) {
    const mine = ++request.current;
    speaker.stop();
    setTopic(name);
    setLoading(true);
    setError("");
    setNotice("");
    try {
      let english = again;
      if (!english) {
        if (FUN.includes(name)) {
          english = nextFunCards(name);
          // Saved cards are instant, so wait a moment to enjoy the flight.
          const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!calm) await new Promise((done) => setTimeout(done, 1100));
          if (mine !== request.current) return;
        } else {
          const lessons = await writeLessons(name);
          if (mine !== request.current) return;
          if (lessons.blocked) {
            setCards([]);
            setError("SkillScroll can't make cards about that. Try another skill.");
            return;
          }
          english = lessons.cards;
        }
      }
      const result = await retell(english, language, level);
      if (mine !== request.current) return;
      setSource(english);
      setCards(result.cards);
      setNotice(result.notice);
      setActive(0);
      if (!again) setFirstScene(randomScene());
      feed.current?.scrollTo({ top: 0 });
    } catch (problem) {
      if (mine !== request.current) return;
      console.error(problem);
      setError("The cards didn't load. Check your connection and try again.");
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }

  function goHome() {
    request.current += 1;
    speaker.stop();
    setLoading(false);
    setCards([]);
    setError("");
    setNotice("");
  }

  function read(index: number) {
    const card = cards[index];
    if (!card) return;
    const text = [card.title, card.body, card.example].filter(Boolean).join("\n");
    speaker.play(index, text, card.language ?? "English", () => {
      if (!free.current || index + 1 >= cards.length) return;
      goTo(index + 1);
      read(index + 1);
    });
  }

  function openSettings() {
    opened.current = { language, level };
    settings.current?.showModal();
  }

  function closeSettings() {
    const changed = opened.current.language !== language || opened.current.level !== level;
    if (changed && cards.length) show(topic, source);
  }

  const topicButton = (name: string, extra: string) => (
    <button
      key={name}
      type="button"
      onClick={() => show(name)}
      aria-pressed={view !== "home" && name === topic}
      className={`flex-none whitespace-nowrap font-semibold ${FOCUS} ${extra} ${
        view !== "home" && name === topic
          ? "bg-[var(--chip-on)] text-[var(--chip-on-ink)]"
          : "bg-[var(--chip)] text-[var(--chip-ink)]"
      }`}
    >
      {name}
    </button>
  );

  return (
    <main
      className="relative h-[100dvh] overflow-hidden bg-[var(--bg)] text-[var(--ink)]"
      style={
        {
          ...(theme.colors as CSSProperties),
          "--indic": INDIC,
          fontFamily: `'Anek Latin', ${INDIC}, system-ui, sans-serif`,
        } as CSSProperties
      }
    >
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <div className={view === "feed" ? "hidden lg:block" : ""}>
        <Sky key={themeName} kind={themeName} fast={loading} />
      </div>

      <div className="relative mx-auto flex h-full max-w-[1680px] flex-col">
        <header className="flex flex-none items-center justify-between gap-6 px-5 pt-4 lg:px-10 lg:pt-6">
          <button
            type="button"
            onClick={goHome}
            aria-label="SkillScroll home"
            className={`rounded-lg text-[2.1rem] font-extrabold leading-none tracking-tight ${FOCUS}`}
          >
            SkillScroll
          </button>
          {view !== "home" && (
            <div className="hidden max-w-[560px] flex-1 lg:block">
              <Ask onAsk={show} />
            </div>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openSettings}
              aria-label={`Language and age. Now ${language}`}
              className={`mr-2 hidden h-12 rounded-full bg-[var(--chip)] px-5 text-[17px] font-semibold text-[var(--chip-ink)] lg:block ${FOCUS}`}
            >
              {languageLabel}
            </button>
            {THEME_ORDER.map((name) => (
              <button
                key={name}
                type="button"
                aria-label={THEMES[name].label}
                aria-pressed={name === themeName}
                onClick={() => {
                  setThemeName(name);
                  save("theme", name);
                }}
                className={`flex h-11 w-10 items-center justify-center rounded-full ${FOCUS}`}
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
        </header>

        {view === "home" && (
          <section className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-6 lg:px-10">
            <div className="my-auto flex flex-col gap-5 py-4 lg:flex-row-reverse lg:items-center lg:gap-12">
              <div className="mx-auto h-[17vh] w-full max-w-[380px] flex-none lg:h-[62vh] lg:w-[42%] lg:max-w-none">
                <Picture scene={sceneFor(0)} className="drift" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-[3.2vh]">
                <h1 className="text-balance text-[clamp(2.7rem,min(7.2vw,12vh),7.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
                  Scroll something worth knowing
                </h1>
                <p className="max-w-[46ch] text-lg leading-snug text-[var(--soft)] lg:text-2xl lg:leading-snug">
                  Short cards that teach you one thing at a time, in the language you think in.
                </p>
                {error && (
                  <p role="alert" className="text-lg font-semibold">
                    {error}
                  </p>
                )}
                <div className="max-w-[640px]">
                  <Ask big onAsk={show} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {[...FUN, ...SKILLS].map((name) => topicButton(name, "h-11 rounded-full px-4 text-[17px]"))}
                </div>
              </div>
            </div>
            <div
              role="group"
              aria-label="Choose your language"
              className="-mx-5 flex flex-none items-baseline gap-x-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:justify-between lg:gap-x-4 lg:px-1"
            >
              {LANGUAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === language}
                  aria-label={item.id}
                  onClick={() => {
                    setLanguage(item.id);
                    save("language", item.id);
                  }}
                  className={`min-h-12 flex-none rounded text-lg font-semibold lg:text-[clamp(1.1rem,1.6vw,1.6rem)] ${FOCUS} ${item.id === language ? "underline decoration-[var(--button)] decoration-4 underline-offset-8" : "text-[var(--soft)] hover:text-[var(--ink)]"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {view !== "home" && (
          <div className="flex-none px-5 pt-2 lg:hidden">
            <div
              role="group"
              aria-label="Choose what to see"
              className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none]"
            >
              <button
                type="button"
                onClick={goHome}
                aria-label="Search for a skill"
                className={`flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[var(--chip)] text-[var(--chip-ink)] ${FOCUS}`}
              >
                <Icon name="search" />
              </button>
              {[...(topic && ![...FUN, ...SKILLS].includes(topic) ? [topic] : []), ...FUN, ...SKILLS].map(
                (name) => topicButton(name, "h-11 max-w-[70vw] truncate rounded-full px-4 text-[17px]"),
              )}
            </div>
          </div>
        )}

        {view === "loading" && (
          <div
            role="status"
            className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
          >
            <div
              className="flex max-w-3xl flex-col gap-3 px-10 py-16 sm:px-24 sm:py-28"
              style={{ background: "radial-gradient(closest-side, var(--bg) 55%, transparent)" }}
            >
              <p className="text-balance text-[clamp(2rem,5vw,4.5rem)] font-extrabold leading-none tracking-tight">
                {topic}
              </p>
              <p className="text-balance text-lg text-[var(--soft)] lg:text-2xl">
                {FUN.includes(topic)
                  ? `Getting your cards ready in ${language}`
                  : `Sarvam 105B is writing. Prism is picking the best ones.`}
              </p>
            </div>
          </div>
        )}

        {view === "feed" && (
          <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[200px_minmax(0,1fr)_250px] lg:gap-8 lg:px-10 lg:pt-6">
            <nav
              aria-label="Topics"
              className="hidden min-h-0 flex-col gap-6 overflow-y-auto p-1 pb-6 lg:flex"
            >
              {[
                ["For fun", FUN],
                ["Learn a skill", SKILLS],
              ].map(([title, names]) => (
                <div key={title as string} className="flex flex-col gap-2">
                  <h2 className="text-lg font-bold">{title}</h2>
                  {(names as string[]).map((name) =>
                    topicButton(name, "h-11 rounded-xl px-4 text-left text-[17px]"),
                  )}
                </div>
              ))}
            </nav>

            <div
              ref={feed}
              onScroll={watchScroll}
              tabIndex={0}
              aria-label="Lesson cards"
              className="mt-3 min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overflow-x-hidden overscroll-contain px-5 outline-none [scrollbar-width:none] lg:mt-0 lg:rounded-t-[28px] lg:px-0"
            >
              {cards.map((card, i) => (
                <LessonCard
                  key={`${i}-${card.title}`}
                  card={card}
                  scene={sceneFor(i)}
                  theme={themeName}
                  index={i}
                  sound={speaker.now?.index === i ? speaker.now.state : null}
                  onListen={() => (speaker.now?.index === i ? speaker.stop() : read(i))}
                />
              ))}
            </div>

            <aside
              aria-label="Your trip"
              className="hidden min-h-0 flex-col gap-8 overflow-y-auto p-1 pb-6 lg:flex"
            >
              <ol className="relative flex flex-col gap-1">
                {cards.map((card, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === active ? "step" : undefined}
                      className={`flex w-full gap-3 rounded-lg py-1.5 text-left text-base leading-snug ${FOCUS} ${i === active ? "font-bold" : "text-[var(--soft)] hover:text-[var(--ink)]"}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1 h-3.5 w-3.5 flex-none rounded-full border-2 border-[var(--button)] ${i <= active ? "bg-[var(--button)]" : ""}`}
                      />
                      <span className="line-clamp-2">{card.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="border-t-2 border-[var(--line)] pt-6">
                {cards[active] && <Behind card={cards[active]} />}
              </div>
              <button
                type="button"
                onClick={() => show(topic)}
                className={`h-12 flex-none rounded-full bg-[var(--button)] text-lg font-bold text-[var(--button-ink)] ${FOCUS}`}
              >
                More cards
              </button>
              <div className="text-base">
                {speaker.problem && <p role="alert">{speaker.problem}</p>}
                {notice && <p role="status">{notice}</p>}
                {error && <p role="alert">{error}</p>}
              </div>
            </aside>
          </div>
        )}

        <footer className="flex-none px-5 pb-5 pt-3 lg:hidden">
          {view === "feed" && (
            <>
              {(speaker.problem || error || notice) && (
                <p role="status" className="mb-2 text-center text-base">
                  {speaker.problem || error || notice}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openSettings}
                  aria-label={`Language and age. Now ${language}`}
                  className={`h-14 flex-none rounded-full bg-[var(--chip)] px-5 text-[17px] font-semibold text-[var(--chip-ink)] ${FOCUS}`}
                >
                  {languageLabel}
                </button>
                <button
                  type="button"
                  onClick={() => show(topic)}
                  className={`h-14 min-w-0 flex-1 rounded-full bg-[var(--button)] text-xl font-bold text-[var(--button-ink)] ${FOCUS}`}
                >
                  More cards
                </button>
              </div>
            </>
          )}
        </footer>
      </div>

      <dialog
        ref={settings}
        aria-label="Language and age"
        onClose={closeSettings}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[90dvh] w-[min(92vw,560px)] overflow-y-auto rounded-3xl bg-white p-0 text-[#14103A] backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-6 p-6 lg:p-8">
          <Choices
            title="Which language feels like home?"
            name="language"
            options={LANGUAGES}
            value={language}
            onChange={(id) => {
              setLanguage(id);
              save("language", id);
            }}
          />
          <Choices
            title="Who is learning?"
            name="level"
            options={LEVELS}
            value={level}
            onChange={(id) => {
              setLevel(id);
              save("level", id);
            }}
          />
          <label className="flex cursor-pointer items-center gap-3 text-lg font-semibold">
            <input
              type="checkbox"
              checked={handsFree}
              onChange={(event) => setHandsFree(event.target.checked)}
              className="h-6 w-6 accent-[#14103A]"
            />
            Keep reading the next cards to me
          </label>
          <button
            type="button"
            onClick={() => settings.current?.close()}
            className="h-14 flex-none rounded-full bg-[#14103A] text-xl font-bold text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2"
          >
            Done
          </button>
        </div>
      </dialog>
    </main>
  );
}
