import test from "node:test";
import assert from "node:assert/strict";
import { messageRows, getCopy, interpolate } from "./i18n.js";
import { getSceneStories } from "./sceneLocales.js";
import { getChapters } from "./story.js";
import { getLanguageEntry } from "./skyFacts.js";
import { LANGUAGES, resume } from "../data/resume.js";

test("all active interface messages have four complete translations with matching placeholders", () => {
  for (const [key, versions] of Object.entries(messageRows)) {
    assert.equal(versions.length, 4, key);
    const source = [versions[0]].flat();
    for (const version of versions) {
      const strings = [version].flat();
      assert.equal(strings.length, source.length, key);
      strings.forEach((value, i) => {
        assert.equal(typeof value, "string", key);
        assert.ok(value.trim().length, key);
        assert.deepEqual(
          (value.match(/\{\w+\}/g) || []).sort(),
          (source[i].match(/\{\w+\}/g) || []).sort(),
          key,
        );
      });
    }
  }
  assert.equal(
    interpolate(getCopy("zh").leafCount, { current: 2, total: 4 }),
    "第 2 片叶子，共 4 片",
  );
});
for (const language of LANGUAGES)
  test(`${language}: complete career, education and skills translations reach gameplay without fallback`, () => {
    const chapters = getChapters(language);
    assert.deepEqual(
      chapters.map((c) => c.length),
      [3, 12, 10, 6, 1],
    );
    for (const [index, job] of [...resume.experiences].reverse().entries()) {
      for (const field of [
        "role",
        "periodLocalized",
        "durationSource",
        "highlightsLocalized",
        "locationLocalized",
      ])
        assert.ok(
          Object.hasOwn(job[field], language),
          `${job.id}.${field}.${language}`,
        );
      assert.equal(
        job.highlightsLocalized[language].length,
        job.highlightsLocalized.en.length,
      );
      assert.deepEqual(
        chapters[1][index].bullets,
        job.highlightsLocalized[language],
      );
      if (language === "ar" || language === "zh")
        assert.notDeepEqual(
          chapters[1][index].bullets,
          job.highlightsLocalized.en,
        );
    }
    for (const [index, item] of resume.education.entries()) {
      assert.equal(
        chapters[3][index].title,
        item.institutionLocalized[language],
      );
      assert.ok(item.award[language]);
      if (item.details)
        assert.equal(
          item.detailsLocalized[language].length,
          item.details.length,
        );
    }
    assert.equal(
      resume.softSkillsLocalized[language].length,
      resume.softSkills.length,
    );
    const skills = JSON.stringify(chapters[2]);
    for (const skill of resume.softSkillsLocalized[language])
      assert.ok(skills.includes(skill));
    assert.equal(
      getLanguageEntry(language).title,
      getCopy(language).languagesConnect,
    );
    for (const [index, scene] of getSceneStories(language).entries()) {
      assert.equal(scene.section, getCopy(language).sections[index]);
      for (const field of ["title", "intro", "fact", "lesson"])
        assert.ok(scene[field]);
    }
  });
