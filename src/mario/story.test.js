import test from "node:test";
import assert from "node:assert/strict";
import { chapters, storyIndex, advanceGuide } from "./story.js";
import { newPlayer, stepPlayer } from "./physics.js";
import { resume } from "../data/resume.js";

test("live CV chapters retain every career, skill, qualification and contact", () => {
  assert.equal(chapters[1].length, resume.experiences.length);
  assert.deepEqual(
    chapters[1].map((item) => item.title),
    [...resume.experiences].reverse().map((item) => item.company),
  );
  const all = JSON.stringify(chapters);
  for (const skill of resume.technicalSkills)
    assert.ok(all.includes(skill.label.en));
  for (const item of resume.education) assert.ok(all.includes(item.award.en));
  for (const cert of resume.certifications) assert.ok(all.includes(cert.en));
  for (const skill of resume.softSkills) assert.ok(all.includes(skill));
  for (const language of resume.spokenLanguages)
    assert.ok(all.includes(language.name.en));
  for (const contact of Object.values(resume.contact))
    assert.ok(all.includes(contact));
});

test("travel reveals entries in order, supports backtracking and clamps at the edges", () => {
  for (const chapter of chapters) {
    assert.equal(storyIndex(0, chapter.length), 0);
    assert.equal(storyIndex(11.25, chapter.length), 0);
    assert.equal(storyIndex(100, chapter.length), chapter.length - 1);
    const seen = new Set();
    for (let progress = 0; progress <= 100; progress += 0.1)
      seen.add(storyIndex(progress, chapter.length));
    assert.equal(seen.size, chapter.length);
    assert.ok(storyIndex(20, chapter.length) <= storyIndex(70, chapter.length));
  }
});

for (const fps of [30, 60])
  test(`guided tour visits every CV entry and finishes at ${fps} FPS`, () => {
    for (const chapter of chapters) {
      const p = newPlayer(),
        guide = { entry: -1, remaining: 0 },
        seen = new Set();
      let stopped = 0;
      for (let i = 0; i < fps * 180 && p.x <= 1090; i++) {
        const input = advanceGuide(guide, p, chapter.length, 1 / fps);
        seen.add(guide.entry);
        if (input.direction === 0) stopped += 1 / fps;
        stepPlayer(p, input, 1 / fps);
      }
      assert.ok(
        p.x > 1090,
        `Tour stuck at ${p.x} for ${chapter.length} entries`,
      );
      assert.equal(seen.size, chapter.length);
      assert.ok(
        stopped > chapter.length * 5,
        "tour leaves time to read each entry",
      );
    }
  });

test("French gameplay exposes all supplied summary paragraphs, role bullets and qualifications", async () => {
  const { getChapters } = await import("./story.js");
  const { skyFacts, getLanguageEntry } = await import("./skyFacts.js");
  const french = getChapters("fr");
  assert.deepEqual(
    french.map((c) => c.length),
    chapters.map((c) => c.length),
  );
  assert.equal(
    french[0].map((e) => e.description).join("\n\n"),
    resume.profile.summary.fr,
  );
  for (const job of resume.experiences) {
    const entry = french[1].find((e) => e.subtitle === job.role.fr);
    assert.deepEqual(entry.bullets, job.highlightsLocalized.fr);
    assert.ok(entry.meta.includes(job.periodLocalized.fr));
    assert.ok(entry.meta.includes(job.locationLocalized.fr));
    const leafText = skyFacts(entry)
      .map((f) => f.text || "")
      .join(" ");
    for (const bullet of job.highlightsLocalized.fr)
      assert.ok(leafText.includes(bullet));
  }
  for (const education of resume.education)
    assert.ok(french[3].some((e) => e.subtitle === education.award.fr));
  assert.deepEqual(
    french[2][0].tags,
    resume.primarySkills.map((s) => s.fr),
  );
  assert.deepEqual(
    getLanguageEntry("fr").details.map((d) => d.label),
    resume.spokenLanguages.map((l) => l.name.fr),
  );
});

test("experience and education start with the newest entries without mutating source data", async () => {
  const { getChapters } = await import("./story.js");
  for (const language of ["en", "fr", "ar", "zh"]) {
    const c = getChapters(language);
    assert.equal(c[1][0].title, "42 Abu Dhabi");
    assert.equal(c[1][0].subtitle, resume.experiences.at(-1).role[language]);
    assert.match(c[1][0].meta, /2024/);
    assert.equal(c[1][1].title, "Dev Weaver IT and Consultancy");
    assert.equal(c[1].at(-1).title, "FOSIR");
    assert.equal(c[3][0].title, "42");
    assert.equal(
      c[3][1].title,
      resume.education[1].institutionLocalized[language],
    );
    assert.equal(
      c[3][4].title,
      resume.education.at(-1).institutionLocalized[language],
    );
  }
  assert.equal(resume.experiences[0].id, "fosir");
  assert.equal(resume.education[0].id, "42");
});
