import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resume, pick, LANGUAGES, localeMeta } from "../data/resume";
import World from "./World";
import SkyStories from "./SkyStories";
import { getLanguageEntry } from "./skyFacts";
import { createAudio } from "./audio";
import { getChapters, storyIndex } from "./story";
import { scenes } from "./scenes";
import { journeyExit } from "./journey";
import { getSceneStories } from "./sceneLocales";
import { getCopy, interpolate } from "./i18n";
import useLanguagePreference from "./useLanguagePreference";
import WelcomeScreen from "./WelcomeScreen";
import "./fullscreen.css";
import "./responsive.css";

const levels = [
  {
    name: "Profile",
    title: "Every adventure starts somewhere.",
    subtitle: "Meet the person behind the pixels.",
    icon: "mushroom",
    color: "green",
  },
  {
    name: "Experience",
    title: "Built, shipped. Leveled up.",
    subtitle: "12 roles. One ever-evolving journey.",
    icon: "brick",
    color: "orange",
  },
  {
    name: "Skills",
    title: "A well-equipped inventory.",
    subtitle: "The tools that turn ideas into impact.",
    icon: "star",
    color: "yellow",
  },
  {
    name: "Education",
    title: "Always a student of possibility.",
    subtitle: "Foundations for a lifetime of building.",
    icon: "block",
    color: "blue",
  },
  {
    name: "Contact",
    title: "Let’s build the next level.",
    subtitle: "Great things start with a conversation.",
    icon: "flag",
    color: "pink",
  },
];
function PixelIcon({ type, className = "" }) {
  return (
    <svg
      className={`pixel-icon ${className}`}
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {type === "mushroom" ? (
        <>
          <path fill="#d6533f" d="M8 3h16v4h4v5h3v9H1v-9h3V7h4z" />
          <path fill="#fff4d9" d="M7 10h6v7H7zm14-2h5v6h-5zM11 21h12v9H9v-9z" />
          <path fill="#284b3a" d="M13 23h2v4h-2zm6 0h2v4h-2z" />
        </>
      ) : type === "star" ? (
        <>
          <path
            fill="#ca9131"
            d="M13 1h6v9h12v7h-6v5h2v9h-7v-4h-8v4H5v-9h2v-5H1v-7h12z"
          />
          <path
            fill="#f4c958"
            d="M14 3h4v9h11v3h-6v8h2v5h-4v-4H11v4H7v-5h2v-8H3v-3h11z"
          />
          <path fill="#67552d" d="M12 14h2v5h-2zm7 0h2v5h-2z" />
        </>
      ) : type === "flag" ? (
        <>
          <path fill="#48664c" d="M7 3h3v27H7zM3 29h14v3H3z" />
          <path fill="#da6e64" d="M10 5h19v14H10z" />
          <path fill="#fff0d6" d="M16 9h7v6h-7z" />
          <path fill="#e4bb4f" d="M5 0h7v5H5z" />
        </>
      ) : type === "brick" ? (
        <>
          <path fill="#925a38" d="M1 3h30v27H1z" />
          <path
            fill="#d69a65"
            d="M3 5h12v9H3zm14 0h12v9H17zM3 16h6v11H3zm8 0h12v11H11zm14 0h4v11h-4z"
          />
        </>
      ) : (
        <>
          <path fill="#aa7c34" d="M2 2h28v28H2z" />
          <path fill="#f4c55e" d="M4 4h24v22H4z" />
          <path fill="#fff0ae" d="M6 5h20v3H6z" />
          <path
            fill="#8a632a"
            d="M10 10h12v8h-5v3h-4v-6h5v-2h-8zm3 13h4v4h-4z"
          />
        </>
      )}
    </svg>
  );
}
function SoundIcon({ muted }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M11 4 5 9H2v6h3l6 5z" />
      {muted ? (
        <path d="m16 9 6 6m0-6-6 6" />
      ) : (
        <>
          <path d="M15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16" />
        </>
      )}
    </svg>
  );
}
function CVReader({ section, language, setLanguage, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    if (section)
      dialog.current.querySelector(`#cv-${section}`)?.scrollIntoView();
    let printCopy;
    const afterPrint = () => {
      printCopy?.remove();
      printCopy = undefined;
    };
    const beforePrint = () => {
      afterPrint();
      printCopy = document.createElement("div");
      printCopy.className = "print-resume";
      printCopy.setAttribute("aria-hidden", "true");
      const documentCopy = dialog.current
        .querySelector(".cv-document")
        .cloneNode(true);
      documentCopy
        .querySelectorAll("[id]")
        .forEach((node) => node.removeAttribute("id"));
      printCopy.append(documentCopy);
      document.body.append(printCopy);
    };
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      afterPrint();
      previous?.focus();
    };
  }, [section]);
  const p = (value) => pick(value, language);
  const words = getCopy(language);
  return (
    <dialog
      ref={dialog}
      className="cv-dialog"
      lang={language}
      dir={localeMeta[language].dir}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cv-toolbar">
        <span>{words.personBehind}</span>
        <div>
          <select
            aria-label={words.cvLanguage}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {localeMeta[l].label}
              </option>
            ))}
          </select>
          <button onClick={() => window.print()}>{words.print}</button>
          <button onClick={onClose} aria-label={words.closeCV}>
            ✕
          </button>
        </div>
      </div>
      <div
        className="cv-document"
        dir={localeMeta[language].dir}
        lang={language}
      >
        <header id="cv-about">
          <span className="eyebrow">
            ABDELJALIL NACEUR · {words.curriculumVitae}
          </span>
          <h1>{resume.profile.name}</h1>
          <h2>{p(resume.profile.title)}</h2>
          <p>{p(resume.profile.location)}</p>
          <div className="cv-summary">
            {p(resume.profile.summary)
              .split(/\n\n/)
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </div>
          <div className="contact-links">
            <a href={`mailto:${resume.contact.email}`}>{words.email}</a>
            <a href={resume.contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={resume.contact.website} target="_blank" rel="noreferrer">
              {words.website} ↗
            </a>
          </div>
        </header>
        <nav aria-label={words.cvSections}>
          {["experience", "skills", "education", "contact"].map((id) => (
            <a key={id} href={`#cv-${id}`}>
              {
                words.sections[
                  ["experience", "skills", "education", "contact"].indexOf(id) +
                    1
                ]
              }
            </a>
          ))}
        </nav>
        <section id="cv-experience">
          <span className="eyebrow">01 / {words.careerJourney}</span>
          <h2>{words.sections[1]}</h2>
          <p className="section-note">{words.newestFirst}</p>
          {[...resume.experiences].reverse().map((job) => (
            <article className="cv-job" key={job.id}>
              <div>
                <h3>{p(job.role)}</h3>
                <strong>
                  <bdi>{p(job.companyLocalized || job.company)}</bdi>
                </strong>
                <p>{p(job.locationLocalized)}</p>
              </div>
              <time>
                {p(job.periodLocalized)} · {p(job.durationSource)}
              </time>
              <ul>
                {p(job.highlightsLocalized).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
        <section id="cv-skills">
          <span className="eyebrow">02 / {words.toolkit}</span>
          <h2>{words.topSkills}</h2>
          <div className="tags primary-skills">
            {resume.primarySkills.map((skill) => (
              <span key={skill.en}>{p(skill)}</span>
            ))}
          </div>
          <article className="cv-ai-focus">
            <h2>{p(resume.aiEngineering.title)}</h2>
            <p className="ai-focus-subtitle">
              {p(resume.aiEngineering.subtitle)}
            </p>
            <p>{p(resume.aiEngineering.description)}</p>
            <ul>
              {p(resume.aiEngineering.bulletsLocalized).map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
          <h2>{words.technicalSkills}</h2>
          <div className="cv-skills">
            {resume.technicalSkills.map((skill) => (
              <article key={skill.id}>
                <h3>{p(skill.label)}</h3>
                <p>{p(skill.descriptionLocalized)}</p>
                <p className="skill-context">
                  <bdi>{p(skill.contextLocalized)}</bdi>
                </p>
              </article>
            ))}
          </div>
          <h2>{words.leadership}</h2>
          <div className="tags">
            {p(resume.softSkillsLocalized).map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
          <h2>{words.languages}</h2>
          <div className="cv-skills">
            {resume.spokenLanguages.map((item) => (
              <article key={item.name.en}>
                <h3>{p(item.name)}</h3>
                <p>{p(item.level)}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="cv-education">
          <span className="eyebrow">03 / {words.foundations}</span>
          <h2>{words.sections[3]}</h2>
          {resume.education.map((item) => (
            <article className="cv-job" key={item.id}>
              <div>
                <h3>{p(item.award)}</h3>
                <strong>
                  <bdi>{p(item.institutionLocalized)}</bdi>
                </strong>
                <p>{p(item.descriptionLocalized)}</p>
                {item.note && <p>{p(item.note)}</p>}
              </div>
              <time>{item.period}</time>
              {item.details && (
                <ul>
                  {(item.detailsLocalized
                    ? p(item.detailsLocalized)
                    : item.details
                  ).map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          <h2>{words.certifications}</h2>
          <ul>
            {resume.certifications.map((item) => (
              <li key={item.en}>{p(item)}</li>
            ))}
          </ul>
        </section>
        <section id="cv-contact">
          <span className="eyebrow">04 / {words.nextChapter}</span>
          <h2>{words.buildChapter}</h2>
          <p>{p(resume.profile.location)}</p>
          <div className="contact-links">
            <a href={`mailto:${resume.contact.email}`}>
              {resume.contact.email} ↗
            </a>
            <a href={resume.contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={resume.contact.website} target="_blank" rel="noreferrer">
              {words.personalWebsite} ↗
            </a>
          </div>
        </section>
      </div>
    </dialog>
  );
}
function SceneArrival({ stage, language, onDismiss, onBegin }) {
  const words = getCopy(language);
  const sceneStories = getSceneStories(language);
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss]);
  const story = sceneStories[stage];
  return (
    <aside className="chapter-arrival" role="status">
      <span className="arrival-number">0{stage + 1}</span>
      <div>
        <span className="eyebrow">
          {interpolate(words.chapter, { number: stage + 1 })} · {story.section}
        </span>
        <h2>{story.title}</h2>
        <p>{story.intro}</p>
        <strong>{story.fact}</strong>
        <span className="arrival-lesson">{story.lesson}</span>
        <button className="primary-button" onClick={onBegin}>
          {interpolate(words.enterSection, { section: story.section })} →
        </button>
      </div>
    </aside>
  );
}
function ScenePassage({ destination, language, onEnter }) {
  const words = getCopy(language);
  const sceneStories = getSceneStories(language);
  useEffect(() => {
    const timer = setTimeout(() => onEnter(destination), 1100);
    return () => clearTimeout(timer);
  }, [destination, onEnter]);
  return (
    <div className="scene-passage" role="status">
      <PixelIcon type={levels[destination].icon} />
      <span>{words.adventureContinues}</span>
      <h2>{sceneStories[destination].section}</h2>
      <p>{sceneStories[destination].title}</p>
    </div>
  );
}

export default function MarioCV() {
  const [welcome, setWelcome] = useState(
    () => !new URLSearchParams(location.search).has("stage"),
  );
  const [stage, setStage] = useState(() =>
    Math.max(
      0,
      Math.min(
        4,
        Number(new URLSearchParams(location.search).get("stage")) || 0,
      ),
    ),
  );
  const [playing, setPlaying] = useState(() => stage > 0),
    [sound, setSound] = useState(false),
    [paused, setPaused] = useState(false),
    [auto, setAuto] = useState(false);
  const [language, setLanguage] = useLanguagePreference();
  const words = getCopy(language);
  const sceneStories = getSceneStories(language);
  const [reader, setReader] = useState(null),
    [complete, setComplete] = useState(false),
    [visited, setVisited] = useState(new Set());
  const [coins, setCoins] = useState(new Set()),
    [progress, setProgress] = useState(0),
    [run, setRun] = useState(0);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [audioMessage, setAudioMessage] = useState("");
  const [largeText, setLargeText] = useState(false);
  const [entryOverride, setEntryOverride] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [defeated, setDefeated] = useState(new Set());
  const [entering, setEntering] = useState(true);
  const [transition, setTransition] = useState(null);
  const [room, setRoom] = useState(null);
  const [pipeReady, setPipeReady] = useState(null);
  const handleRoom = useCallback((value) => {
    setRoom(value);
    if (value === "languages") setAuto(false);
  }, []);
  const dismissArrival = useCallback(() => setEntering(false), []);
  const recordDefeat = useCallback(
    (world, id) =>
      setDefeated((previous) => new Set([...previous, `${world}-${id}`])),
    [],
  );
  const finalUnlocked = [0, 1, 2, 3].every((index) => visited.has(index));
  const [life, setLife] = useState({
    dead: false,
    protected: false,
    deaths: 0,
  });
  const chapters = useMemo(() => getChapters(language), [language]);
  const languageEntry = useMemo(() => getLanguageEntry(language), [language]);
  const activeEntry =
    entryOverride ?? storyIndex(progress, chapters[stage].length);
  const entry = chapters[stage][activeEntry];
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setAudioMessage("fullscreenUnavailable");
    }
  };
  const browseEntry = (index) => {
    setEntryOverride(Math.max(0, Math.min(chapters[stage].length - 1, index)));
    setPaused(true);
  };
  const togglePause = () => {
    if (paused) setEntryOverride(null);
    setPaused(!paused);
    setPlaying(true);
    game.current.focus();
  };
  const controls = useRef({}),
    audio = useRef(null),
    game = useRef(null),
    soundChosen = useRef(false);
  useEffect(() => {
    if (!welcome) game.current?.focus();
  }, [welcome]);
  useEffect(() => {
    const instance = createAudio();
    audio.current = instance;
    return () => instance.destroy();
  }, []);
  const collect = useCallback(
    (world, index) =>
      setCoins((prev) => new Set([...prev, `${world}-${index}`])),
    [],
  );
  const finish = useCallback(
    (world) => {
      const result = journeyExit(world, visited);
      setVisited(result.explored);
      setComplete(result.complete);
      if (!result.complete) setTransition(result.next);
    },
    [visited],
  );
  const changeStage = useCallback(
    (index) => {
      setPlaying(true);
      game.current?.focus();
      setStage(index);
      setLife({ dead: false, protected: false, deaths: 0 });
      setEntryOverride(null);
      setComplete(false);
      setProgress(0);
      setPaused(false);
      setEntering(true);
      setTransition(null);
      setRoom(null);
      setPipeReady(null);
      controls.current = {};
      setRun((n) => n + 1);
    },
    [setEntryOverride],
  );
  const continueJourney = useCallback(
    (index) => {
      changeStage(index);
      setEntering(false);
    },
    [changeStage],
  );
  const toggleSound = async () => {
    soundChosen.current = true;
    const enabled = await audio.current.setEnabled(!sound);
    setSound(enabled);
    setAudioMessage(!sound && !enabled ? "audioUnavailable" : "");
  };
  const start = () => {
    setWelcome(false);
    setEntering(false);
    setPlaying(true);
    setPaused(false);
    game.current?.focus();
    if (!soundChosen.current) {
      soundChosen.current = true;
      audio.current.setEnabled(true).then(setSound);
    }
  };
  const replay = () => {
    setCoins(new Set());
    setDefeated(new Set());
    setVisited(new Set());
    changeStage(0);
    setPlaying(true);
    setAuto(false);
    game.current.focus();
  };
  const touch = (key, value, e) => {
    e.preventDefault();
    if (value) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setPlaying(true);
      setEntering(false);
    }
    controls.current[key] = value;
  };
  if (welcome)
    return (
      <WelcomeScreen
        language={language}
        setLanguage={setLanguage}
        onStart={start}
      />
    );
  return (
    <div
      className={`immersive-game ${reduced ? "less-motion" : ""}`}
      data-scene={room === "languages" ? "languages" : scenes[stage].id}
      data-room={room || "main"}
      data-large-text={largeText}
      lang={language}
      dir={localeMeta[language].dir}
    >
      <a href="#chapter-navigation" className="skip-link">
        {words.skipChapters}
      </a>
      <main
        className="fullscreen-world"
        ref={game}
        tabIndex={0}
        aria-label={words.gameInstructions}
      >
        <World
          key={`${stage}-${run}`}
          stage={stage}
          language={language}
          collectedCoins={coins}
          defeatedEnemies={defeated}
          finalUnlocked={finalUnlocked}
          playing={playing}
          awaitingStart={entering}
          paused={paused || reader !== null || entering || transition !== null}
          auto={auto}
          reduced={reduced}
          controls={controls}
          audio={audio}
          onCoin={collect}
          onFinish={finish}
          onProgress={setProgress}
          onStart={start}
          onLife={setLife}
          onDefeat={recordDefeat}
          onRoom={handleRoom}
          onPipeReady={setPipeReady}
        />
      </main>
      <header className="adventure-hud">
        <button
          className="player-identity"
          onClick={() => setReader("about")}
          aria-label={words.readCV}
        >
          <span className="avatar-portrait">
            <img src="/player/v2-idle-front.png" alt={words.portrait} />
          </span>
          <span>
            <strong>Abdeljalil Naceur</strong>
            <small>{words.identity}</small>
          </span>
        </button>
        <div className="adventure-score">
          <span className="coin-mark" />
          <strong aria-live="polite">
            {String(coins.size).padStart(2, "0")}
          </strong>
          <span
            className="combat-score"
            aria-label={interpolate(words.defeated, { count: defeated.size })}
          >
            ✦ {defeated.size}
          </span>
          <span className="score-separator" />
          <span>
            {words.world} <strong dir="ltr">1–{stage + 1}</strong>
          </span>
        </div>
        <div className="hud-actions">
          <button
            className="hud-resume"
            onClick={() =>
              setReader(
                ["about", "experience", "skills", "education", "contact"][
                  stage
                ],
              )
            }
          >
            {words.fullCV}
          </button>
          <select
            className="game-cv-language"
            aria-label={words.gameLanguage}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {LANGUAGES.map((locale) => (
              <option key={locale} value={locale}>
                {locale.toUpperCase()}
              </option>
            ))}
          </select>
          <button
            onClick={toggleSound}
            aria-label={sound ? words.mute : words.enableSound}
            aria-pressed={sound}
          >
            <SoundIcon muted={!sound} />
          </button>
          <button
            onClick={() => setLargeText(!largeText)}
            aria-label={words.largerText}
            aria-pressed={largeText}
          >
            <bdi>A+</bdi>
          </button>
          <button
            className="motion-toggle"
            onClick={() => setReduced(!reduced)}
            aria-label={words.reduceMotion}
            aria-pressed={reduced}
          >
            ◌
          </button>
          {document.fullscreenEnabled && (
            <button
              className="fullscreen-toggle"
              onClick={toggleFullscreen}
              aria-label={
                fullscreen ? words.exitFullscreen : words.enterFullscreen
              }
            >
              {fullscreen ? "⊡" : "⛶"}
            </button>
          )}
        </div>
      </header>
      {!complete && room !== "castle-entry" && (
        <SkyStories
          key={`${stage}-${activeEntry}-${room}-${language}`}
          entry={room === "languages" ? languageEntry : entry}
          language={language}
          section={
            room === "languages" ? words.languages : words.sections[stage]
          }
          index={room === "languages" ? 0 : activeEntry}
          count={room === "languages" ? 1 : chapters[stage].length}
          paused={
            paused ||
            !playing ||
            entering ||
            reader !== null ||
            transition !== null
          }
          reduced={reduced}
          onBrowse={browseEntry}
          onPause={togglePause}
          bonus={room === "languages"}
        />
      )}
      {pipeReady && (
        <button
          className="pipe-prompt"
          onClick={() => {
            if (pipeReady === "exit") controls.current.jump = true;
            else controls.current.enterPipe = true;
            setPaused(false);
            game.current.focus();
          }}
        >
          {pipeReady === "exit"
            ? `↑ ${words.pipeExit}`
            : `↓ ${words.pipeEnter}`}
        </button>
      )}
      {room === "castle-entry" && !complete && (
        <div className="castle-entry-message" role="status">
          {words.castleWelcome}
        </div>
      )}
      <aside className="world-objective">
        <PixelIcon type={levels[stage].icon} />
        <div>
          <span>
            {words.world} <bdi>1–{stage + 1}</bdi>
          </span>
          <h2>{words.sceneNames[stage]}</h2>
          <p>{auto ? words.guideHint : sceneStories[stage].lesson}</p>
        </div>
      </aside>
      {(life.dead || life.protected) && (
        <div
          className={`retry-message ${life.dead ? "is-dead" : ""}`}
          role="status"
        >
          <strong>{life.dead ? words.ouch : words.back}</strong>
          <span>{life.dead ? words.respawn : words.protection}</span>
        </div>
      )}
      {life.deaths > 0 && (
        <span className="retry-count">
          {words.retries} {String(life.deaths).padStart(2, "0")}
        </span>
      )}
      {entering && (
        <SceneArrival
          key={`${stage}-${run}`}
          stage={stage}
          language={language}
          onDismiss={dismissArrival}
          onBegin={start}
        />
      )}
      {transition !== null && (
        <ScenePassage
          destination={transition}
          language={language}
          onEnter={continueJourney}
        />
      )}
      {!playing && !entering && (
        <div className="start-adventure">
          <button className="primary-button" onClick={start}>
            ▶ {words.startExploring} <span>→</span>
          </button>
          <span>{words.arrowStart}</span>
        </div>
      )}
      {complete && (
        <aside className="world-finish final-celebration" role="status">
          <PixelIcon type="star" />
          <span className="eyebrow">{words.complete}</span>
          <h2>
            {words.home}
            <br />
            {words.ahead}
          </h2>
          <p>
            {interpolate(words.collected, { count: coins.size })} ·{" "}
            {interpolate(words.defeated, { count: defeated.size })}
          </p>
          <a className="primary-button" href={`mailto:${resume.contact.email}`}>
            {words.buildTogether}
          </a>
          <button className="read-button" onClick={() => setReader("about")}>
            {words.readComplete}
          </button>
          <button className="read-button" onClick={replay}>
            {words.playAgain}
          </button>
        </aside>
      )}
      <div className="exploration-controls">
        <div className="keyboard-hints">
          <span>
            <kbd>←</kbd>
            <kbd>→</kbd> {words.move}
          </span>
          <span>
            <kbd>{words.spaceKey}</kbd> {words.jump}
          </span>
          <span>
            <kbd>SHIFT</kbd> {words.run}
          </span>
          <span>
            <kbd>↓</kbd> {words.crouch}
          </span>
          <span>
            <kbd>X</kbd> {words.codePulse}
          </span>
        </div>
        <div className="touch-pad">
          <div>
            {[
              ["left", "←"],
              ["right", "→"],
              ["crouch", "↓"],
            ].map(([key, label]) => (
              <button
                key={key}
                aria-label={words[key]}
                onPointerDown={(e) => touch(key, true, e)}
                onPointerUp={(e) => touch(key, false, e)}
                onPointerCancel={(e) => touch(key, false, e)}
                onLostPointerCapture={() => {
                  controls.current[key] = false;
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="pulse-control"
            aria-label={words.fire}
            onPointerDown={(e) => touch("attack", true, e)}
            onPointerUp={(e) => touch("attack", false, e)}
            onPointerCancel={(e) => touch("attack", false, e)}
            onLostPointerCapture={() => {
              controls.current.attack = false;
            }}
          >
            ⌁
          </button>
          <button
            aria-label={words.jump}
            onPointerDown={(e) => touch("jump", true, e)}
          >
            ↑
          </button>
        </div>
        <div className="exploration-options">
          <button
            aria-pressed={auto}
            onClick={() => {
              setAuto(!auto);
              setPlaying(true);
              setPaused(false);
              setEntryOverride(null);
              game.current.focus();
            }}
          >
            {auto ? `◼ ${words.stopTour}` : `▷ ${words.guidedTour}`}
          </button>
          <button
            onClick={togglePause}
            aria-label={paused ? words.resumeGame : words.pauseGame}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          <button onClick={replay} aria-label={words.restart}>
            ↻
          </button>
        </div>
      </div>
      <nav
        className="chapter-dock"
        id="chapter-navigation"
        aria-label={words.cvChapters}
      >
        {levels.map((level, index) => (
          <button
            key={level.name}
            onClick={() => changeStage(index)}
            aria-current={stage === index ? "step" : undefined}
          >
            <PixelIcon type={level.icon} />
            <span>
              <small>
                {words.world} <bdi>1–{index + 1}</bdi>
              </small>
              <strong>{words.sections[index]}</strong>
            </span>
            <span className="chapter-check">
              {visited.has(index) ? "✓" : String(index + 1).padStart(2, "0")}
            </span>
            {stage === index && (
              <i style={{ width: `${Math.max(3, progress)}%` }} />
            )}
          </button>
        ))}
      </nav>
      <span className="sr-only" role="status">
        {audioMessage && words[audioMessage]}
      </span>
      {reader !== null && (
        <CVReader
          section={reader}
          language={language}
          setLanguage={setLanguage}
          onClose={() => setReader(null)}
        />
      )}
    </div>
  );
}
