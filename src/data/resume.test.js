import assert from "node:assert/strict";
import test from "node:test";
import { LANGUAGES, localeMeta, pick, resume } from "./resume.js";
import { getTranslation } from "./translations.js";

test("authoritative career timeline contains every supplied role", () => {
  assert.equal(resume.experiences.length, 12);
  assert.equal(resume.experiences[0].company, "FOSIR");
  assert.equal(resume.experiences.at(-1).company, "42 Abu Dhabi");
  assert.equal(resume.experiences.at(-1).period, "October 2024 – Present");
  assert.ok(
    resume.experiences.every(
      (item, index) => item.order === index && item.scene === "career",
    ),
  );
});

test("skills and qualifications are complete and contain no invented ratings", () => {
  assert.equal(resume.technicalSkills.length, 20);
  assert.equal(resume.education.length, 5);
  assert.equal(resume.certifications.length, 3);
  assert.equal(resume.softSkills.length, 13);
  assert.equal(resume.spokenLanguages.length, 4);
  assert.equal(resume.education[2].award.fr, "Bac+1 Génie Électrique");
  assert.match(resume.education[1].award.fr, /IRSM/);
  for (const skill of resume.technicalSkills) {
    for (const field of ["rating", "percentage", "proficiency"])
      assert.equal(Object.hasOwn(skill, field), false);
  }
});

test("all supported locales expose navigation and Arabic is RTL", () => {
  assert.deepEqual(LANGUAGES, ["en", "fr", "ar", "zh"]);
  for (const language of LANGUAGES) {
    const translation = getTranslation(language);
    assert.equal(translation.stages.length, 6);
    assert.ok(pick(resume.profile.title, language));
    assert.ok(pick(resume.profile.summary, language));
  }
  assert.equal(localeMeta.ar.dir, "rtl");
  assert.equal(localeMeta.en.dir, "ltr");
});

test("contact actions use the supplied safe destinations", () => {
  assert.equal(resume.contact.email, "hisec4ever@gmail.com");
  assert.equal(
    resume.contact.linkedin,
    "https://www.linkedin.com/in/abdeljalilnaceur-837113184",
  );
  assert.equal(resume.contact.website, "https://naceur-abdeljalil.com/");
  assert.ok(
    Object.values(resume.contact).every(
      (value) => !value.toLowerCase().includes("todo"),
    ),
  );
});

test("supplied French CV retains complete summary, 36 role details, exact addresses and top skills", () => {
  assert.equal(resume.profile.summary.fr.split("\n\n").length, 3);
  assert.match(resume.profile.summary.fr, /leadership humain/);
  assert.match(resume.profile.summary.fr, /performance organisationnelle/);
  assert.equal(
    resume.experiences.reduce(
      (n, job) => n + job.highlightsLocalized.fr.length,
      0,
    ),
    36,
  );
  for (const job of resume.experiences) {
    assert.equal(job.highlightsLocalized.en.length, 3);
    assert.ok(job.periodLocalized.fr && job.durationSource.fr);
  }
  assert.match(
    resume.experiences
      .find((j) => j.id === "liquidity")
      .highlightsLocalized.fr.join(" "),
    /99,9 %/,
  );
  assert.equal(
    resume.experiences.find((j) => j.id === "onepoint").location,
    "29 Rue des Sablons, 75116 Paris",
  );
  assert.deepEqual(
    resume.primarySkills.map((s) => s.en),
    ["Cybersecurity", "Penetration Testing", "Networking"],
  );
  assert.deepEqual(
    resume.spokenLanguages.map((s) => [s.name.en, s.level.en]),
    [
      ["English", "Native or bilingual"],
      ["French", "Native or bilingual"],
      ["Arabic", "Native or bilingual"],
      ["Chinese", "Elementary"],
    ],
  );
});
