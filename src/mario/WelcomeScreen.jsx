import { useEffect, useRef } from "react";
import { LANGUAGES, localeMeta, resume, pick } from "../data/resume";
import { getCopy } from "./i18n";
import { prepareCharacter } from "./graphics";
import "./welcome.css";

const copy = {
  en: {
    ready: "READY, PLAYER ONE?",
    label: "A CAREER WORTH EXPLORING",
    hello: "Welcome to",
    universe: "my universe.",
    description:
      "I’m Abdeljalil. I connect people, technology and AI to build useful products. Explore the leadership and engineering behind my story, one world at a time.",
    start: "Start adventure",
    keyboard: "or press Enter to play",
    player: "YOUR PLAYER",
    role: "Technical Director · Software Engineering Expert",
    map: "YOUR ADVENTURE",
    worlds: ["Profile", "Experience", "Skills", "Education", "Contact"],
    end: "5 worlds. One story. Yours to explore.",
    language: "Language",
    portrait: "Abdeljalil’s custom character, shown from the waist up",
    hint: "Move",
    jump: "Jump",
  },
  fr: {
    ready: "PRÊT À JOUER ?",
    label: "UN PARCOURS À EXPLORER",
    hello: "Bienvenue dans",
    universe: "mon univers.",
    description:
      "Moi, c’est Abdeljalil. Je relie les équipes, la technologie et l’IA pour créer des produits utiles. Découvrez le leadership et l’ingénierie derrière mon parcours, un monde à la fois.",
    start: "Commencer l’aventure",
    keyboard: "ou appuyez sur Entrée",
    player: "VOTRE PERSONNAGE",
    role: "Directeur Technique · Expert en Ingénierie Logicielle",
    map: "VOTRE AVENTURE",
    worlds: ["Profil", "Expérience", "Compétences", "Formation", "Contact"],
    end: "5 mondes. Une histoire. À vous de jouer.",
    language: "Langue",
    portrait: "Le personnage d’Abdeljalil, cadré à la taille",
    hint: "Bouger",
    jump: "Sauter",
  },
  ar: {
    ready: "هل أنت مستعد للعب؟",
    label: "مسيرة تستحق الاستكشاف",
    hello: "مرحبًا بكم في",
    universe: "عالمي.",
    description:
      "أنا عبد الجليل. أجمع بين الفرق والتقنية والذكاء الاصطناعي لبناء منتجات مفيدة. اكتشف القيادة والهندسة وراء مسيرتي، عالمًا بعد عالم.",
    start: "ابدأ المغامرة",
    keyboard: "أو اضغط Enter للعب",
    player: "شخصيتك",
    role: "مدير تقني · خبير في هندسة البرمجيات",
    map: "مغامرتك",
    worlds: ["نبذة", "الخبرة", "المهارات", "التعليم", "التواصل"],
    end: "خمسة عوالم. قصة واحدة. اكتشفها بنفسك.",
    language: "اللغة",
    portrait: "شخصية عبد الجليل من الخصر إلى أعلى",
    hint: "تحرّك",
    jump: "اقفز",
  },
  zh: {
    ready: "玩家一号，准备好了吗？",
    label: "值得探索的职业旅程",
    hello: "欢迎来到",
    universe: "我的世界。",
    description:
      "我是 Abdeljalil，将人才、技术与人工智能相连接，打造有用的产品。让我们逐个世界，探索我职业故事背后的领导力与工程实践。",
    start: "开始冒险",
    keyboard: "或按 Enter 开始游戏",
    player: "你的角色",
    role: "技术总监 · 软件工程专家",
    map: "你的冒险",
    worlds: ["个人简介", "工作经历", "技能", "教育", "联系"],
    end: "五个世界，一个故事，等你探索。",
    language: "语言",
    portrait: "Abdeljalil 的自定义角色半身像",
    hint: "移动",
    jump: "跳跃",
  },
};

function Star({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="#f7cc57"
        stroke="#ad7629"
        strokeWidth="1.3"
        d="M13 2h6v8h10v7h-6v5h3v7h-7v-5h-6v5H6v-7h3v-5H3v-7h10z"
      />
      <path fill="#34573f" d="M12 13h2v6h-2zm6 0h2v6h-2z" />
    </svg>
  );
}

export default function WelcomeScreen({ language, setLanguage, onStart }) {
  const text = copy[language] || copy.en;
  const words = getCopy(language);
  const startButton = useRef(null);
  useEffect(() => {
    prepareCharacter().catch(() => {});
    const enter = (event) => {
      if (
        event.key === "Enter" &&
        !event.repeat &&
        !event.target.closest("button,select,a,input,textarea")
      ) {
        event.preventDefault();
        startButton.current?.click();
      }
    };
    window.addEventListener("keydown", enter);
    return () => window.removeEventListener("keydown", enter);
  }, []);
  return (
    <main
      className="universe-welcome"
      lang={language}
      dir={localeMeta[language].dir}
    >
      <div className="welcome-scenery" aria-hidden="true">
        <i className="welcome-cloud cloud-one" />
        <i className="welcome-cloud cloud-two" />
        <i className="welcome-hill hill-one" />
        <i className="welcome-hill hill-two" />
        <div className="welcome-ground" />
      </div>
      <header className="welcome-header">
        <div className="welcome-brand">
          <span className="welcome-brand-mark">AN</span>
          <span>
            ABDELJALIL
            <br />
            <strong>NACEUR</strong>
          </span>
        </div>
        <span className="welcome-ready">
          <i />
          {text.ready}
        </span>
        <label className="welcome-language">
          <span className="sr-only">{text.language}</span>
          <span aria-hidden="true">◎</span>
          <select
            aria-label={words.welcomeLanguage}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {LANGUAGES.map((value) => (
              <option value={value} key={value}>
                {localeMeta[value].label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <section className="welcome-hero" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <span className="welcome-eyebrow">
            <Star />
            {text.label}
          </span>
          <h1 id="welcome-title">
            {text.hello}
            <br />
            <em>{text.universe}</em>
          </h1>
          <p>{text.description}</p>
          <div className="welcome-action">
            <button
              ref={startButton}
              className="welcome-start"
              onClick={onStart}
            >
              <span aria-hidden="true">▶</span>
              {text.start}
              <span aria-hidden="true">→</span>
            </button>
            <span className="welcome-enter">{text.keyboard}</span>
          </div>
          <div className="welcome-controls">
            <span>
              <kbd>←</kbd>
              <kbd>→</kbd> {text.hint}
            </span>
            <span>
              <kbd>{words.spaceKey}</kbd> {text.jump}
            </span>
          </div>
        </div>
        <div className="welcome-character">
          <div className="welcome-orbit" aria-hidden="true" />
          <span className="welcome-question question-one" aria-hidden="true">
            ?
          </span>
          <span className="welcome-question question-two" aria-hidden="true">
            ?
          </span>
          <span className="welcome-coin coin-one" aria-hidden="true" />
          <span className="welcome-coin coin-two" aria-hidden="true" />
          <Star className="welcome-floating-star" />
          <span className="welcome-player-tag">★ &nbsp; {words.player}</span>
          <div className="welcome-portrait">
            <img
              src="/player/v2-idle-front.png"
              alt={text.portrait}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="welcome-character-caption">
            <span>{text.player}</span>
            <strong>Abdeljalil Naceur</strong>
            <p>{pick(resume.profile.headline, language)}</p>
          </div>
        </div>
      </section>
      <footer className="welcome-map">
        <span className="welcome-map-label">
          {text.map}
          <span>01 — 05</span>
        </span>
        <ol>
          {text.worlds.map((world, index) => (
            <li key={world}>
              <span className={`welcome-level level-${index}`}>
                {index === 4 ? "⚑" : String(index + 1).padStart(2, "0")}
              </span>
              <span>{world}</span>
            </li>
          ))}
        </ol>
        <p>{text.end}</p>
      </footer>
    </main>
  );
}
