import { useEffect, useState } from "react";
import { skyFacts } from "./skyFacts";
import { getCopy, interpolate } from "./i18n";
import { localeMeta } from "../data/resume";
import "./skyStories.css";

export default function SkyStories({
  entry,
  language = "en",
  section,
  index,
  count,
  paused,
  reduced,
  onBrowse,
  onPause,
  bonus,
}) {
  const words = getCopy(language);
  const rtl = localeMeta[language].dir === "rtl";
  const facts = skyFacts(entry);
  const [page, setPage] = useState(0);
  const fact = facts[page % facts.length];
  useEffect(() => {
    if (paused || reduced || facts.length < 2) return;
    const timer = setInterval(
      () => setPage((n) => (n + 1) % facts.length),
      10000,
    );
    return () => clearInterval(timer);
  }, [paused, reduced, facts.length, page]);
  return (
    <section
      className={`live-cv story-sky ${paused ? "is-reading" : ""}`}
      aria-label={interpolate(words.skyLabel, { section })}
      lang={language}
      dir={localeMeta[language].dir}
    >
      <div className="sky-chapter-label" data-scroll-hint={words.scroll}>
        <span>
          {bonus
            ? words.vault
            : `${words.entry} ${String(index + 1).padStart(2, "0")} / ${count}`}{" "}
          · {section}
        </span>
        <span>{words.curiosity}</span>
      </div>
      <div className="sky-story-layout">
        <article
          className="cv-cloud"
          aria-live="polite"
          aria-atomic="true"
          tabIndex={0}
        >
          <span className="cloud-kicker">{entry.meta || section}</span>
          <h1 dir="auto">{entry.title}</h1>
          <p>{entry.subtitle}</p>
        </article>
        <div className="leaf-branch">
          <article
            className="cv-leaf"
            key={page}
            aria-live={paused ? "polite" : "off"}
            tabIndex={0}
          >
            <span className="leaf-kicker">
              {bonus ? words.languageLeaf : words.storyLeaf}{" "}
              <span aria-hidden="true">❧</span>
            </span>
            <div className="leaf-copy">
              {fact.title && <h2>{fact.title}</h2>}
              {fact.text && <p>{fact.text}</p>}
              {fact.source && (
                <small className="fact-source">
                  <bdi>{fact.source}</bdi>
                </small>
              )}
              {fact.href && (
                <a
                  href={fact.href}
                  target={fact.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                >
                  <bdi>{fact.label}</bdi> ↗
                </a>
              )}
            </div>
          </article>
          <div className="leaf-pagination" aria-label={words.leafNavigation}>
            <button
              aria-label={words.previousLeaf}
              disabled={facts.length < 2}
              onClick={() =>
                setPage((n) => (n + facts.length - 1) % facts.length)
              }
            >
              {rtl ? "→" : "←"}
            </button>
            <span>
              {interpolate(words.leafCount, {
                current: (page % facts.length) + 1,
                total: facts.length,
              })}
            </span>
            <button
              aria-label={words.nextLeaf}
              disabled={facts.length < 2}
              onClick={() => setPage((n) => (n + 1) % facts.length)}
            >
              {rtl ? "←" : "→"}
            </button>
          </div>
        </div>
      </div>
      <div className="sky-story-navigation">
        {bonus ? (
          <span className="vault-directions">{words.vaultDirections}</span>
        ) : (
          <button
            aria-label={words.previousEntry}
            disabled={index === 0}
            onClick={() => onBrowse(index - 1)}
          >
            {rtl ? "→" : "←"} {words.previousEntry}
          </button>
        )}
        <button onClick={onPause}>
          {paused ? `▶ ${words.resumeExploring}` : `Ⅱ ${words.pauseRead}`}
        </button>
        {!bonus && (
          <button
            aria-label={words.nextEntry}
            disabled={index === count - 1}
            onClick={() => onBrowse(index + 1)}
          >
            {words.nextEntry} {rtl ? "←" : "→"}
          </button>
        )}
      </div>
      <div className="sky-foliage" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </section>
  );
}
