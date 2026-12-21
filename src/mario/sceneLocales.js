import { sceneStories } from "./journey.js";
import { getCopy } from "./i18n.js";
// Title, introduction, CV fact and gameplay tip for each chapter.
const localized = {
  fr: [
    [
      "Diriger les équipes. Construire la suite.",
      "Abdeljalil Naceur — leader technologique et CTO, à la croisée des objectifs métier, des équipes techniques et de l’adoption responsable de l’IA. Plus de dix ans à bâtir des produits et des systèmes.",
      "Plus de 10 ans d’expérience",
      "Sautez sur les insectes du code ou appuyez sur X pour tirer une impulsion.",
    ],
    [
      "Du premier code à la direction technique.",
      "Découvrez 12 postes en cybersécurité, ingénierie logicielle, finance technologique et direction technique, de la France à Abou Dabi.",
      "12 postes · un parcours en évolution",
      "Les sauteurs bondissent. Ajustez votre saut ou utilisez une impulsion de code.",
    ],
    [
      "Enrichissez votre boîte à outils.",
      "Explorez les technologies de mon parcours : ingénierie de l’IA, architecture logicielle, développement full-stack, infrastructure cloud et stratégie technique.",
      "20 compétences techniques, leadership et langues",
      "Les drones volent. Sautez et tirez, ou retombez sur eux.",
    ],
    [
      "La curiosité comme fondation.",
      "Découvrez mon parcours de formation, des études initiales au master à 42 : Expert en architecture des systèmes, RNCP niveau 7, et aux certifications professionnelles.",
      "5 formations et des certifications",
      "Les sentinelles blindées résistent à deux impulsions, mais un saut bien placé suffit.",
    ],
    [
      "Votre prochain collaborateur est ici.",
      "Vous connaissez maintenant la personne derrière le personnage. Franchissez l’arrivée, puis échangeons sur ce que nous pourrions construire ensemble.",
      "Abou Dabi, Émirats arabes unis",
      "Le drapeau final se débloque après avoir exploré les cinq chapitres.",
    ],
  ],
  ar: [
    [
      "قيادة الفرق وبناء المستقبل.",
      "عبد الجليل ناصر — قائد تقني ومدير تكنولوجيا يربط أهداف الأعمال بالفرق الهندسية والتبنّي المسؤول للذكاء الاصطناعي. أكثر من عشر سنوات في بناء المنتجات والأنظمة.",
      "أكثر من 10 سنوات من الخبرة",
      "اقفز فوق حشرات البرمجة أو اضغط X لإطلاق نبضة برمجية.",
    ],
    [
      "من أول سطر برمجي إلى القيادة التقنية.",
      "اكتشف 12 منصبًا في الأمن السيبراني وهندسة البرمجيات والتقنية المالية والقيادة التقنية، من فرنسا إلى أبوظبي.",
      "12 منصبًا · مسيرة متطورة",
      "الأعداء القافزون يثبون. اضبط توقيت هبوطك أو استخدم نبضة برمجية.",
    ],
    [
      "عزّز أدواتك ومهاراتك.",
      "اكتشف التقنيات وراء العمل: هندسة الذكاء الاصطناعي ومعمارية البرمجيات والتطوير المتكامل والبنية السحابية والاستراتيجية التقنية.",
      "20 مهارة تقنية، إضافة إلى القيادة واللغات",
      "الطائرات المسيّرة تحلّق. اقفز وأطلق نبضة أو اهبط فوقها.",
    ],
    [
      "أساسه الفضول وحب التعلم.",
      "اكتشف رحلة التعلم، من الدراسات الأساسية إلى درجة الماجستير في 42: خبير في معمارية الأنظمة، RNCP المستوى 7، والشهادات المهنية.",
      "5 مؤهلات تعليمية وشهادات مهنية",
      "يحتاج الحرّاس المدرّعون إلى نبضتين أو قفزة واحدة دقيقة فوقهم.",
    ],
    [
      "شريكك القادم هنا.",
      "تعرّفت إلى الشخص وراء شخصية اللعبة. اعبر خط النهاية، ثم لنتحدث عما يمكننا بناؤه معًا.",
      "أبوظبي، الإمارات العربية المتحدة",
      "يُفتح العلم النهائي بعد استكشاف الفصول الخمسة.",
    ],
  ],
  zh: [
    [
      "引领团队，创造未来。",
      "Abdeljalil Naceur，连接业务目标、工程团队与负责任人工智能应用的技术领导者和 CTO，拥有十余年产品与系统建设经验。",
      "十余年专业经验",
      "踩踏代码小虫，或按 X 发射代码脉冲。",
    ],
    [
      "从第一行代码到技术领导者。",
      "探索从法国到阿布扎比的 12 段任职经历，涵盖网络安全、软件工程、金融科技与技术领导。",
      "12 段经历 · 不断成长的旅程",
      "跳跃敌人会弹起。把握落地时机，或使用代码脉冲。",
    ],
    [
      "升级你的技能工具箱。",
      "探索工作背后的技术：人工智能工程、软件架构、全栈开发、云基础设施与技术战略。",
      "20 项技术技能，以及领导力与语言能力",
      "无人机会飞行。跳跃发射脉冲，或从上方踩踏它们。",
    ],
    [
      "以好奇心为基石。",
      "了解从基础学习到 42 的硕士学位（系统架构专家，RNCP 7级）及专业认证的学习历程。",
      "5 段教育经历及专业认证",
      "装甲守卫需要两次脉冲，或一次准确的踩踏。",
    ],
    [
      "你的下一位合作伙伴就在这里。",
      "你已认识游戏角色背后的我。穿过终点后，让我们聊聊可以共同创造什么。",
      "阿拉伯联合酋长国阿布扎比",
      "探索全部五章后，终点旗帜才会解锁。",
    ],
  ],
};
const cache = { en: sceneStories };
for (const [language, stories] of Object.entries(localized))
  cache[language] = stories.map(([title, intro, fact, lesson], index) => ({
    section: getCopy(language).sections[index],
    title,
    intro,
    fact,
    lesson,
  }));
export const getSceneStories = (language = "en") => cache[language] || cache.en;
