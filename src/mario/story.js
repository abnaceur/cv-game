import { resume, pick } from "../data/resume.js";
import { getCopy } from "./i18n.js";
import { availablePipe } from "./travel.js";

const groups = (items, size) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  );
export function getChapters(language = "en") {
  const p = (value) => pick(value, language);
  const words = getCopy(language);
  const titles = [resume.profile.name, ...words.profileTitles];
  return [
    p(resume.profile.summary)
      .split(/\n\n/)
      .map((description, i) => ({
        title: titles[i],
        subtitle: p(resume.profile.title),
        description,
        meta: p(resume.profile.location),
      })),
    [...resume.experiences].reverse().map((job) => ({
      title: p(job.companyLocalized || job.company),
      subtitle: p(job.role),
      meta: [
        p(job.periodLocalized),
        `(${p(job.durationSource)})`,
        p(job.locationLocalized),
      ]
        .filter(Boolean)
        .join(" · "),
      bullets: p(job.highlightsLocalized),
      note: words.concurrent,
    })),
    [
      {
        title: words.topSkills,
        subtitle: words.topSkillsIntro,
        tags: resume.primarySkills.map(p),
      },
      {
        title: p(resume.aiEngineering.title),
        subtitle: p(resume.aiEngineering.subtitle),
        description: p(resume.aiEngineering.description),
        bullets: p(resume.aiEngineering.bulletsLocalized),
      },
      ...groups(resume.technicalSkills, 4).map((skills, index) => ({
        title: words.skillTitles[index],
        subtitle: words.technicalSkills,
        details: skills.map((skill) => ({
          label: p(skill.label),
          context: p(skill.descriptionLocalized),
          source: p(skill.contextLocalized),
        })),
      })),
      ...groups(p(resume.softSkillsLocalized), 7).map((skills, index) => ({
        title: index ? words.howWork : words.howLead,
        subtitle: words.leadership,
        tags: skills,
      })),
      {
        title: words.cultures,
        subtitle: words.languages,
        details: resume.spokenLanguages.map((item) => ({
          label: p(item.name),
          context: p(item.level),
        })),
      },
    ],
    [
      ...resume.education.map((item) => ({
        title: p(item.institutionLocalized),
        subtitle: p(item.award),
        meta: item.period,
        description: p(item.descriptionLocalized),
        bullets: item.detailsLocalized
          ? p(item.detailsLocalized)
          : item.details,
        note: item.note && p(item.note),
      })),
      {
        title: words.continuing,
        subtitle: words.certifications,
        bullets: resume.certifications.map(p),
      },
    ],
    [
      {
        title: words.buildChapter,
        subtitle: p(resume.profile.location),
        description: words.contactIntro,
        links: [
          {
            label: resume.contact.email,
            href: `mailto:${resume.contact.email}`,
          },
          { label: "LinkedIn", href: resume.contact.linkedin },
          { label: words.personalWebsite, href: resume.contact.website },
        ],
      },
    ],
  ];
}
export const chapters = getChapters("en");

export function storyIndex(progress, count) {
  return Math.max(
    0,
    Math.min(count - 1, Math.floor(((progress - 11.25) / 80) * count)),
  );
}

export function advanceGuide(
  guide,
  player,
  count,
  dt,
  solids = null,
  enemies = [],
) {
  const entry = storyIndex((player.x / 1200) * 100, count);
  if (entry !== guide.entry) {
    guide.entry = entry;
    guide.remaining = 7;
  }
  if (
    !guide.pipeSeen &&
    solids &&
    availablePipe(player, { solids })?.destination === "languages"
  ) {
    guide.pipeSeen = true;
    guide.remaining = Math.max(guide.remaining, 4);
  }
  guide.remaining = Math.max(0, guide.remaining - dt);
  const direction = guide.remaining > 0 ? 0 : 1;
  const jump =
    direction !== 0 &&
    player.grounded &&
    ((player.x > 440 && player.x < 520) ||
      (player.x > 625 && player.x < 704) ||
      (player.x > 810 && player.x < 890));
  const sceneJump = solids
    ? player.grounded &&
      direction !== 0 &&
      (solids.some(
        (b) =>
          !b.destroyed &&
          b.x - player.x < 100 &&
          b.x + b.w > player.x &&
          b.y >= player.y + 76 - 130 &&
          b.y + b.h > player.y &&
          b.x > player.x - 28,
      ) ||
        enemies.some(
          (e) =>
            !e.dead &&
            e.x - player.x < 150 &&
            e.x + e.w > player.x &&
            (e.kind === "drone" || Math.abs(e.y + e.h - (player.y + 76)) < 60),
        ))
    : jump;
  return { direction, jump: sceneJump };
}
