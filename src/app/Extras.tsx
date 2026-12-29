"use client";

import { useEffect, useState } from "react";
import { findLanguage } from "./languages";
import news from "./news.json";
import { FOCUS } from "./parts";
import type { Say } from "./words";

type Item = { title: string; why: string; field: string; link: string };
type Videos = Record<string, string>; // language code to file, written by scripts/dub.mjs

// Two parts of the home page. Each one shows only when it has something to show.
export default function Extras({ language, say }: { language: string; say: Say }) {
  const [videos, setVideos] = useState<Videos>({});
  const items = (news.items as Item[]).filter((item) => item.title && item.link?.startsWith("https://"));
  const code = findLanguage(language)?.code ?? "en-IN";
  const video = videos[code] ?? videos["en-IN"];

  useEffect(() => {
    let here = true;
    fetch("/video/list.json")
      .then((response) => (response.ok ? response.json() : {}))
      .then((list) => here && setVideos(list))
      .catch(() => {});
    return () => {
      here = false;
    };
  }, []);

  return (
    <>
      {items.length > 0 && (
        <section className="px-5 pt-16 lg:px-16 lg:pt-20">
          <h2 className="h-lg">{say("New this week")}</h2>
          <p className="mt-2 text-lg text-[var(--soft)]">
            {say("Found with Sarvam's Indus Cowork, and checked by us.")} {news.date}
          </p>
          <ul className="mt-6 grid gap-x-14 border-b border-[var(--line)] lg:grid-cols-2">
            {items.map((item) => (
              <li key={item.link} className="border-t border-[var(--line)] py-5">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className={`h-sm rounded underline-offset-4 hover:underline ${FOCUS}`}
                >
                  {say(item.title)}
                </a>
                <p className="mt-1.5 text-lg leading-snug text-[var(--soft)]">{say(item.why)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {video && (
        <section className="px-5 pt-16 lg:px-16 lg:pt-20">
          <h2 className="h-lg">{say("See how it works")}</h2>
          <p className="mt-2 text-lg text-[var(--soft)]">
            {say("Change the language, and the voice changes too. Dubbed with Sarvam Content Studio.")}
          </p>
          <video key={video} src={video} controls playsInline preload="metadata" className="mt-6 w-full rounded bg-black" />
        </section>
      )}
    </>
  );
}
