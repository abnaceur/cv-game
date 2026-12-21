export const sceneStories = [
  {
    section: "Profile",
    title: "Leading people. Building what’s next.",
    intro:
      "Abdeljalil Naceur — technology leader and CTO connecting business goals, engineering teams and responsible AI adoption. More than a decade of building products and systems.",
    fact: "10+ years of experience",
    lesson: "Jump onto byte bugs, or press X to fire a code pulse.",
  },
  {
    section: "Experience",
    title: "From first commit to technical leadership.",
    intro:
      "Follow 12 roles across cybersecurity, software engineering, fintech, and technology leadership — from France to Abu Dhabi.",
    fact: "12 roles · one evolving journey",
    lesson: "Loop hoppers jump. Time your landing or use a code pulse.",
  },
  {
    section: "Skills",
    title: "Power up your toolkit.",
    intro:
      "Explore the technologies behind the work: AI engineering, software architecture, full-stack development, cloud infrastructure, and technical strategy.",
    fact: "20 technical skills + leadership & languages",
    lesson: "Cloud drones fly. Jump and fire, or land on them from above.",
  },
  {
    section: "Education",
    title: "Built on curiosity.",
    intro:
      "Discover the learning journey, from foundational studies to a Master’s Degree at 42: Expert in Systems Architecture, RNCP Level 7, and professional certifications.",
    fact: "5 education entries + certifications",
    lesson: "Armored sentries take two pulses — or one well-timed stomp.",
  },
  {
    section: "Contact",
    title: "Your next collaborator is here.",
    intro:
      "You’ve met the person behind the player. Cross the final finish line, then start a conversation about what we can build together.",
    fact: "Abu Dhabi, United Arab Emirates",
    lesson: "The final flag unlocks after exploring all five chapters.",
  },
];

export function journeyExit(stage, visited) {
  const explored = new Set([...visited, stage]);
  if (stage === 4 && explored.size === 5)
    return { complete: true, next: null, explored };
  const next =
    stage < 4 ? stage + 1 : [0, 1, 2, 3].find((index) => !explored.has(index));
  return { complete: false, next, explored };
}
