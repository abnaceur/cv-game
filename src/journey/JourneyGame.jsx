import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHARACTER_FRAMES } from "../game/playerAnimations";
import { LANGUAGES, localeMeta, pick, resume } from "../data/resume";
import { getTranslation } from "../data/translations";

const STAGE_IDS = [
  "opening",
  "career",
  "skills",
  "education",
  "descent",
  "contact",
];
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

function Character({
  frame = CHARACTER_FRAMES.idleFront1,
  x = 18,
  y = 15,
  scale = 1,
  flip = false,
  riding = false,
}) {
  const column = frame % 6;
  const row = Math.floor(frame / 6);
  return (
    <div
      className={`journey-character${riding ? " is-riding" : ""}`}
      aria-hidden="true"
      style={{
        left: `${x}%`,
        bottom: `${y}%`,
        "--char-scale": scale,
        "--sprite-x": `${column * 20}%`,
        "--sprite-y": `${row * 33.333}%`,
        "--face": flip ? -1 : 1,
      }}
    />
  );
}

function Modal({ title, closeLabel, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          className="icon-button modal-close"
          onClick={onClose}
          aria-label={closeLabel}
        >
          ×
        </button>
        <h2 id="modal-title">{title}</h2>
        {children}
        <button className="modal-done" onClick={onClose}>
          {closeLabel}
        </button>
      </section>
    </div>
  );
}

function WorldGateway({ label, variant = "forward" }) {
  return (
    <div className={`world-gateway ${variant}`} aria-hidden="true">
      <i />
      <span>{label}</span>
      <b>→</b>
    </div>
  );
}

function OpeningScene({ language, t, x }) {
  return (
    <div className="scene opening-scene">
      <div className="opening-grid" />
      <div className="skyline-code" aria-hidden="true">
        01 — SYSTEMS
        <br />
        02 — PRODUCTS
        <br />
        03 — LEADERSHIP
      </div>
      <article className="hero-copy">
        <span>{t.introEyebrow}</span>
        <h1>{resume.profile.name}</h1>
        <h2>{pick(resume.profile.title, language)}</h2>
        <p>{pick(resume.profile.summary, language)}</p>
        <strong>{pick(resume.profile.location, language)}</strong>
      </article>
      <div className="opening-platform" />
      <WorldGateway label={t.stages[1]} />
      <Character
        x={x}
        y={14}
        frame={
          x > 20
            ? CHARACTER_FRAMES.walk[
                Math.floor(x / 4) % CHARACTER_FRAMES.walk.length
              ]
            : CHARACTER_FRAMES.idleFront1
        }
        scale={0.78}
        flip
      />
      <div className="scene-hint">{t.openingHint}</div>
    </div>
  );
}

function CareerScene({ language, t, progress, x, jumping, onDetails }) {
  const active = Math.min(
    resume.experiences.length - 1,
    Math.floor(progress * resume.experiences.length),
  );
  return (
    <div className="scene career-scene">
      <div className="career-sky-grid" />
      <div className="scene-heading">
        <span>02 · 06</span>
        <h1>{t.careerTitle}</h1>
        <p>{t.careerIntro}</p>
      </div>
      <div className="career-timeline">
        {resume.experiences.map((experience, index) => (
          <button
            key={experience.id}
            className={`career-capsule career-city-node ${index < active ? "passed" : index === active ? "active" : "waiting"}${[6, 8, 10].includes(index) ? " overlap" : ""}`}
            style={{ "--i": index }}
            onClick={() => onDetails(experience)}
          >
            <span className="career-year">
              {experience.period.split(" ").at(-1)}
            </span>
            <strong>{experience.company}</strong>
            <small>{pick(experience.role, language)}</small>
            {[6, 8, 10].includes(index) && <em>{t.overlap}</em>}
          </button>
        ))}
      </div>
      <div className="career-causeway" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <WorldGateway label={t.stages[2]} />
      <Character
        x={x}
        y={jumping ? 29 : 14}
        frame={
          jumping
            ? CHARACTER_FRAMES.jumpApex
            : CHARACTER_FRAMES.walk[
                Math.floor(x / 4) % CHARACTER_FRAMES.walk.length
              ]
        }
        scale={0.72}
        flip
      />
    </div>
  );
}

function SkillsScene({ language, t, x, y, progress, unlocked }) {
  const visible = resume.technicalSkills.slice(
    0,
    Math.max(5, Math.ceil(progress * resume.technicalSkills.length)),
  );
  return (
    <div className="scene skills-scene">
      <div className="scene-heading">
        <span>03 · 06</span>
        <h1>{t.skillTitle}</h1>
        <p>{t.skillIntro}</p>
      </div>
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <div className="cloud cloud-three" />
      <div className="skill-field">
        {visible.map((skill, index) => (
          <div
            key={skill.id}
            className={`skill-module${unlocked.has(skill.id) ? " unlocked" : ""}`}
            style={{
              left: `${12 + ((index * 23) % 78)}%`,
              top: `${18 + ((index * 31) % 58)}%`,
            }}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{pick(skill.label, language)}</strong>
            <small>{skill.context}</small>
          </div>
        ))}
      </div>
      <div className="balloon-rig" style={{ left: `${x}%`, bottom: `${y}%` }}>
        <img src="/journey/balloon.svg" alt="Hot-air balloon" />
        <Character
          frame={CHARACTER_FRAMES.idleFront1}
          x={50}
          y={3}
          scale={0.42}
          riding
        />
      </div>
      <div className="unlock-counter">
        {t.unlocked}{" "}
        <strong>
          {unlocked.size}/{resume.technicalSkills.length}
        </strong>
      </div>
    </div>
  );
}

function EducationScene({ t, x, jumping, unlocked, onReveal }) {
  return (
    <div className="scene education-scene">
      <div className="scene-heading">
        <span>04 · 06</span>
        <h1>{t.educationTitle}</h1>
        <p>{t.educationIntro}</p>
      </div>
      <img
        className="education-station"
        src="/journey/education-station.svg"
        alt="Floating education station"
      />
      <div className="knowledge-row">
        {resume.education.map((item, index) => (
          <button
            key={item.id}
            className={`knowledge-block${unlocked.has(item.id) ? " opened" : ""}`}
            onClick={() => onReveal(item)}
            aria-label={`${t.reveal}: ${item.institution}`}
          >
            <img
              src="/vendor/kenney-pixel-platformer/knowledge-block.png"
              alt=""
            />
            <span>{index + 1}</span>
          </button>
        ))}
      </div>
      <Character
        x={x}
        y={jumping ? 30 : 18}
        frame={jumping ? CHARACTER_FRAMES.jumpApex : CHARACTER_FRAMES.idleSide1}
        scale={0.68}
        flip
      />
      <div className="qualification-count">
        {t.qualificationsUnlocked}{" "}
        <strong>
          {unlocked.size}/{resume.education.length}
        </strong>
      </div>
    </div>
  );
}

function DescentScene({ language, t, x, progress }) {
  const skillCount = Math.max(
    1,
    Math.ceil(progress * resume.softSkills.length),
  );
  return (
    <div className="scene descent-scene">
      <div className="scene-heading">
        <span>05 · 06</span>
        <h1>{t.descentTitle}</h1>
        <p>{t.descentIntro}</p>
      </div>
      <div className="mountain far" />
      <div className="mountain near" />
      <div className="wind-zone wind-one">→ → →</div>
      <div className="wind-zone wind-two">← ← ←</div>
      <div className="soft-skill-stream">
        {resume.softSkills.slice(0, skillCount).map((skill, index) => (
          <span
            key={skill}
            style={{
              left: `${8 + ((index * 29) % 82)}%`,
              top: `${20 + ((index * 19) % 65)}%`,
            }}
          >
            {skill}
          </span>
        ))}
      </div>
      <aside className="language-flags">
        <h3>{t.languages}</h3>
        {resume.spokenLanguages.map((item) => (
          <div key={pick(item.name, "en")}>
            <strong>{pick(item.name, language)}</strong>
            <small>{pick(item.level, language)}</small>
          </div>
        ))}
      </aside>
      <div
        className="parachute-rig"
        style={{ left: `${x}%`, top: `${12 + progress * 53}%` }}
      >
        <img src="/journey/parachute.svg" alt="Deployed parachute" />
        <Character
          frame={CHARACTER_FRAMES.jumpFall}
          x={50}
          y={-5}
          scale={0.42}
          riding
        />
      </div>
    </div>
  );
}

function ContactScene({ language, t, x, finished }) {
  return (
    <div className="scene contact-scene">
      <img
        className="landing-backdrop"
        src="/journey/landing.svg"
        alt="Abu Dhabi-inspired landing skyline"
      />
      <div className="finish-gate">
        <span>CAREER JOURNEY</span>
      </div>
      <Character
        x={x}
        y={12}
        frame={
          finished
            ? CHARACTER_FRAMES.arrive[0]
            : CHARACTER_FRAMES.walk[
                Math.floor(x / 4) % CHARACTER_FRAMES.walk.length
              ]
        }
        scale={0.72}
        flip
      />
      <article className={`contact-pavilion${finished ? " revealed" : ""}`}>
        <span>06 · 06</span>
        <h1>{t.contactTitle}</h1>
        <p>{t.contactIntro}</p>
        <address>{pick(resume.profile.location, language)}</address>
        <div className="contact-actions">
          <a href={`mailto:${resume.contact.email}`}>{t.email}</a>
          <a
            href={resume.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.linkedIn}
          </a>
          <a
            href={resume.contact.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.website}
          </a>
        </div>
      </article>
    </div>
  );
}

function ResumeView({ language, t, onClose, onJump }) {
  return (
    <div
      className="resume-view"
      role="dialog"
      aria-modal="true"
      aria-label={t.resumeView}
    >
      <header>
        <div>
          <span>CURRICULUM VITAE</span>
          <h1>{resume.profile.name}</h1>
          <p>{pick(resume.profile.title, language)}</p>
        </div>
        <button className="icon-button" onClick={onClose} aria-label={t.close}>
          ×
        </button>
      </header>
      <p className="resume-summary">{pick(resume.profile.summary, language)}</p>
      <nav>
        {t.stages.slice(1).map((label, index) => (
          <button
            key={label}
            onClick={() => {
              onJump(index + 1);
              onClose();
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <section>
        <h2>{t.stages[1]}</h2>
        {resume.experiences.map((item) => (
          <article key={item.id}>
            <div>
              <h3>{item.company}</h3>
              <strong>{pick(item.role, language)}</strong>
            </div>
            <p>
              {item.period} · {item.location}
            </p>
            <ul>
              {item.highlights.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <section>
        <h2>{t.stages[2]}</h2>
        <div className="tag-list">
          {resume.technicalSkills.map((item) => (
            <span key={item.id}>{pick(item.label, language)}</span>
          ))}
        </div>
      </section>
      <section>
        <h2>{t.stages[3]}</h2>
        {resume.education.map((item) => (
          <article key={item.id}>
            <h3>{item.institution}</h3>
            <strong>{pick(item.award, language)}</strong>
            <p>{item.period}</p>
            {item.note && <small>{pick(item.note, language)}</small>}
          </article>
        ))}
        <h3>{t.certifications}</h3>
        <ul>
          {resume.certifications.map((item) => (
            <li key={pick(item, "en")}>{pick(item, language)}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t.stages[4]}</h2>
        <div className="tag-list">
          {resume.softSkills.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <h3>{t.languages}</h3>
        {resume.spokenLanguages.map((item) => (
          <p key={pick(item.name, "en")}>
            <strong>{pick(item.name, language)}</strong> —{" "}
            {pick(item.level, language)}
          </p>
        ))}
      </section>
      <section>
        <h2>{t.stages[5]}</h2>
        <p>
          <a href={`mailto:${resume.contact.email}`}>{resume.contact.email}</a>
        </p>
        <p>
          <a
            href={resume.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
        </p>
        <p>
          <a
            href={resume.contact.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            {resume.contact.website}
          </a>
        </p>
        <small>{t.downloadUnavailable}</small>
      </section>
    </div>
  );
}

function Controls({ t, input, stage, onInteract }) {
  const bind = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      input.current[key] = true;
    },
    onPointerUp: () => {
      input.current[key] = false;
    },
    onPointerCancel: () => {
      input.current[key] = false;
    },
  });
  return (
    <div className="mobile-controls" aria-label={t.touch}>
      <div>
        <button {...bind("left")} aria-label="Move left">
          ←
        </button>
        <button {...bind("right")} aria-label="Move right">
          →
        </button>
      </div>
      {(stage === 2 || stage === 4) && (
        <div className="altitude-controls">
          <button {...bind("up")} aria-label="Move up">
            △
          </button>
          <button {...bind("down")} aria-label="Move down">
            ▽
          </button>
        </div>
      )}
      <button className="jump-control" {...bind("jump")} aria-label={t.jump}>
        ↑
      </button>
      <button onClick={onInteract}>E</button>
    </div>
  );
}

export default function JourneyGame() {
  const [language, setLanguage] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get("lang");
    return LANGUAGES.includes(requested)
      ? requested
      : localStorage.getItem("cv-language") || "en";
  });
  const [stage, setStage] = useState(() =>
    clamp(
      Number(new URLSearchParams(window.location.search).get("stage")) || 0,
      0,
      5,
    ),
  );
  const [progress, setProgress] = useState(() =>
    clamp(
      Number(new URLSearchParams(window.location.search).get("progress")) || 0,
    ),
  );
  const [x, setX] = useState(14);
  const [y, setY] = useState(25);
  const [auto, setAuto] = useState(
    () => new URLSearchParams(window.location.search).get("auto") === "1",
  );
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      localStorage.getItem("cv-reduced-motion") === "true" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [detail, setDetail] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [skills, setSkills] = useState(new Set());
  const [qualifications, setQualifications] = useState(new Set());
  const [finished, setFinished] = useState(
    () => new URLSearchParams(window.location.search).get("complete") === "1",
  );
  const [transitioning, setTransitioning] = useState(false);
  const transitionRef = useRef(false);
  const transitionTimer = useRef();
  const input = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
  });
  const t = useMemo(() => getTranslation(language), [language]);
  const beep = useCallback(() => {
    if (!sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const context = new Ctx();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 520;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.12);
    oscillator.addEventListener("ended", () => context.close());
  }, [sound]);
  const goStage = useCallback(
    (next) => {
      const value = clamp(next, 0, 5);
      if (transitionRef.current) return;
      transitionRef.current = true;
      setTransitioning(true);
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(
        () => {
          window.history.replaceState(
            {},
            "",
            value ? `?stage=${value}` : window.location.pathname,
          );
          setStage(value);
          setProgress(0);
          setX(value === 0 ? 14 : value === 4 ? 50 : 8);
          setY(25);
          setJumping(false);
          if (value !== 5) setFinished(false);
          beep();
          setTransitioning(false);
          transitionRef.current = false;
        },
        reducedMotion ? 0 : 240,
      );
    },
    [beep, reducedMotion],
  );
  const interact = useCallback(() => {
    if (stage === 0) goStage(1);
    else if (stage === 1 && progress > 0.72) goStage(2);
    else if (stage === 2 && progress > 0.72) goStage(3);
    else if (stage === 3) {
      const next = resume.education.find(
        (item) => !qualifications.has(item.id),
      );
      if (next) {
        setQualifications((old) => new Set(old).add(next.id));
        setDetail(next);
      } else goStage(4);
    } else if (stage === 4 && progress > 0.75) goStage(5);
    else if (stage === 5 && x > 53) setFinished(true);
  }, [stage, progress, x, qualifications, goStage]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = localeMeta[language].dir;
    localStorage.setItem("cv-language", language);
  }, [language]);
  useEffect(() => {
    localStorage.setItem("cv-reduced-motion", reducedMotion);
  }, [reducedMotion]);
  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);
  useEffect(() => {
    const down = (event) => {
      if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(
          event.code,
        )
      )
        event.preventDefault();
      if (["ArrowLeft", "KeyA"].includes(event.code)) input.current.left = true;
      if (["ArrowRight", "KeyD"].includes(event.code))
        input.current.right = true;
      if (["ArrowUp", "KeyW"].includes(event.code)) input.current.up = true;
      if (["ArrowDown", "KeyS"].includes(event.code)) input.current.down = true;
      if (event.code === "Space") input.current.jump = true;
      if (["KeyE", "Enter"].includes(event.code) && !event.repeat) interact();
    };
    const up = (event) => {
      if (["ArrowLeft", "KeyA"].includes(event.code))
        input.current.left = false;
      if (["ArrowRight", "KeyD"].includes(event.code))
        input.current.right = false;
      if (["ArrowUp", "KeyW"].includes(event.code)) input.current.up = false;
      if (["ArrowDown", "KeyS"].includes(event.code))
        input.current.down = false;
      if (event.code === "Space") input.current.jump = false;
    };
    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [interact]);
  useEffect(() => {
    const config = {
      stage,
      progress,
      auto,
      sound,
      paused: paused || transitioning || Boolean(detail) || resumeOpen,
      reducedMotion,
      input: input.current,
    };
    window.__journeyConfig = config;
    window.dispatchEvent(
      new CustomEvent("journey-engine-config", { detail: config }),
    );
  }, [
    stage,
    progress,
    auto,
    sound,
    paused,
    transitioning,
    detail,
    resumeOpen,
    reducedMotion,
  ]);
  useEffect(() => {
    const onState = ({ detail: state }) => {
      if (state.stage !== stage) return;
      setX(state.x);
      setY(state.y);
      setProgress(state.progress);
      setJumping(state.jumping);
      if (stage === 2) {
        const count = Math.min(
          resume.technicalSkills.length,
          Math.floor(state.progress * resume.technicalSkills.length) + 1,
        );
        setSkills((current) =>
          current.size === count
            ? current
            : new Set(
                resume.technicalSkills.slice(0, count).map((item) => item.id),
              ),
        );
      }
      if (stage === 3)
        setQualifications((current) =>
          current.size === state.qualifications
            ? current
            : new Set(
                resume.education
                  .slice(0, state.qualifications)
                  .map((item) => item.id),
              ),
        );
      if (stage === 5 && state.finished) setFinished(true);
    };
    const onComplete = ({ detail: state }) => {
      if (state.stage === stage && stage < 5) goStage(stage + 1);
    };
    window.addEventListener("journey-engine-state", onState);
    window.addEventListener("journey-engine-complete", onComplete);
    return () => {
      window.removeEventListener("journey-engine-state", onState);
      window.removeEventListener("journey-engine-complete", onComplete);
    };
  }, [stage, goStage]);

  const activeExperience = detail?.role ? detail : null;
  const activeEducation = detail?.award ? detail : null;
  return (
    <main
      className={`journey-app stage-${STAGE_IDS[stage]}${reducedMotion ? " reduced-motion" : ""}${transitioning ? " is-transitioning" : ""}`}
    >
      <a className="skip-link" href="#resume-access">
        {t.resumeView}
      </a>
      <header className="journey-header">
        <button className="brand-button" onClick={() => goStage(0)}>
          <b>AN</b>
          <span>
            Abdeljalil Naceur<small>Interactive CV</small>
          </span>
        </button>
        <nav className="stage-map" aria-label={t.progress}>
          {t.stages.map((label, index) => (
            <button
              key={label}
              className={
                index === stage ? "active" : index < stage ? "complete" : ""
              }
              onClick={() => goStage(index)}
              aria-current={index === stage ? "step" : undefined}
            >
              <i>{index < stage ? "✓" : index + 1}</i>
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className={auto ? "active" : ""}
            onClick={() => setAuto((value) => !value)}
          >
            ▶ <span>{auto ? t.manual : t.explore}</span>
          </button>
          <button onClick={() => setResumeOpen(true)}>
            ≡ <span>{t.resumeView}</span>
          </button>
        </div>
      </header>
      <section
        className="game-viewport"
        aria-label={`${t.currentScene}: ${t.stages[stage]}`}
      >
        {stage === 0 && <OpeningScene language={language} t={t} x={x} />}{" "}
        {stage === 1 && (
          <CareerScene
            language={language}
            t={t}
            progress={progress}
            x={x}
            jumping={jumping}
            onDetails={setDetail}
          />
        )}{" "}
        {stage === 2 && (
          <SkillsScene
            language={language}
            t={t}
            x={x}
            y={y}
            progress={progress}
            unlocked={skills}
          />
        )}{" "}
        {stage === 3 && (
          <EducationScene
            language={language}
            t={t}
            x={x}
            jumping={jumping}
            unlocked={qualifications}
            onReveal={(item) => {
              setQualifications((old) => new Set(old).add(item.id));
              setDetail(item);
              beep();
            }}
          />
        )}{" "}
        {stage === 4 && (
          <DescentScene language={language} t={t} x={x} progress={progress} />
        )}{" "}
        {stage === 5 && (
          <ContactScene language={language} t={t} x={x} finished={finished} />
        )}
        <div className="world-seam previous" aria-hidden="true" />
        <div className="world-seam next" aria-hidden="true" />
        <div className="journey-wipe" aria-hidden="true">
          <span>{t.stages[Math.min(stage + 1, 5)]}</span>
        </div>
        <div className="desktop-tutorial">
          <kbd>←</kbd>
          <kbd>→</kbd>
          <span>{t.keyboard}</span>
        </div>
        <button className="primary-action" onClick={interact}>
          {stage === 0
            ? t.board
            : stage === 1
              ? t.exitTrain
              : stage === 2
                ? t.reachStation
                : stage === 3
                  ? qualifications.size < resume.education.length
                    ? t.reveal
                    : t.parachute
                  : stage === 4
                    ? t.parachute
                    : finished
                      ? t.replay
                      : t.finish}
        </button>
        {stage > 0 && stage < 5 && (
          <button className="skip-scene" onClick={() => goStage(stage + 1)}>
            {t.skip} →
          </button>
        )}
        {finished && (
          <button
            className="replay-button"
            onClick={() => {
              setSkills(new Set());
              setQualifications(new Set());
              setAuto(false);
              goStage(0);
            }}
          >
            {t.replay}
          </button>
        )}
        <Controls t={t} input={input} stage={stage} onInteract={interact} />
      </section>
      <footer className="settings-bar">
        <label>
          <span className="sr-only">Language</span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {localeMeta[code].label}
              </option>
            ))}
          </select>
        </label>
        <button
          aria-pressed={sound}
          onClick={() => setSound((value) => !value)}
        >
          ◉ {t.sound}: {sound ? "On" : "Off"}
        </button>
        <button
          aria-pressed={reducedMotion}
          onClick={() => setReducedMotion((value) => !value)}
        >
          ◌ {t.motion}
        </button>
        <button onClick={() => setPaused((value) => !value)}>
          {paused ? t.resume : t.pause}
        </button>
        <span>
          {t.stages[stage]} · {Math.round(((stage + progress) / 5) * 100)}%
        </span>
      </footer>
      <section id="resume-access" className="sr-resume">
        <h2>{t.resumeView}</h2>
        <p>{t.allContent}</p>
        <button onClick={() => setResumeOpen(true)}>{t.resumeView}</button>
      </section>
      {resumeOpen && (
        <ResumeView
          language={language}
          t={t}
          onClose={() => setResumeOpen(false)}
          onJump={goStage}
        />
      )}{" "}
      {detail && (
        <Modal
          title={
            activeExperience
              ? activeExperience.company
              : activeEducation.institution
          }
          closeLabel={t.close}
          onClose={() => setDetail(null)}
        >
          {activeExperience && (
            <>
              <h3>{pick(activeExperience.role, language)}</h3>
              <p>
                {activeExperience.period} · {activeExperience.location}
              </p>
              <ul>
                {activeExperience.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
          {activeEducation && (
            <>
              <h3>{pick(activeEducation.award, language)}</h3>
              <p>{activeEducation.period}</p>
              {activeEducation.note && (
                <p>{pick(activeEducation.note, language)}</p>
              )}
              {activeEducation.details && (
                <ul>
                  {activeEducation.details.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
