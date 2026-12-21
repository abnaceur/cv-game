export const scenes = [
  {
    id: "hills",
    name: "The green hills",
    sky: "#c7eadf",
    soil: "#b47a54",
    tile: "#ce9568",
    edge: "#488653",
    accent: "#f3c45c",
    blocks: [
      [350, 265, "question"],
      [390, 265, "brick"],
      [430, 265, "brick"],
      [675, 240, "question"],
      [715, 240, "brick"],
    ],
    terrain: [
      [535, 335, 120, 26, "ledge"],
      [895, 350, 96, 80, "pipe"],
    ],
    enemies: [
      [270, 250, 315, 34],
      [790, 740, 860, 42],
    ],
  },
  {
    id: "cavern",
    name: "The code caverns",
    sky: "#25354c",
    soil: "#34455c",
    tile: "#4b6076",
    edge: "#83b5af",
    accent: "#8de6de",
    blocks: [
      [315, 270, "brick"],
      [355, 270, "question"],
      [395, 270, "brick"],
      [735, 230, "question"],
      [775, 230, "brick"],
    ],
    terrain: [
      [515, 340, 100, 28, "ledge"],
      [650, 315, 62, 115, "pipe"],
      [935, 345, 100, 26, "ledge"],
    ],
    enemies: [
      [470, 430, 505, 38],
      [835, 790, 905, 46],
    ],
  },
  {
    id: "sky",
    name: "Sky-high skills",
    sky: "#dceafb",
    soil: "#7d9bb8",
    tile: "#a8c2d5",
    edge: "#f8fcff",
    accent: "#bda6e9",
    blocks: [
      [340, 255, "question"],
      [380, 255, "brick"],
      [590, 210, "brick"],
      [630, 210, "question"],
      [890, 240, "brick"],
    ],
    terrain: [
      [490, 335, 120, 25, "cloud"],
      [740, 325, 110, 25, "cloud"],
      [1000, 355, 80, 25, "cloud"],
    ],
    enemies: [
      [430, 380, 465, 38],
      [900, 855, 960, 44],
    ],
  },
  {
    id: "desert",
    name: "The knowledge ruins",
    sky: "#f4dfbb",
    soil: "#bd8553",
    tile: "#dcaa6c",
    edge: "#d8b56e",
    accent: "#ecba50",
    blocks: [
      [340, 265, "brick"],
      [380, 265, "question"],
      [420, 265, "brick"],
      [705, 240, "brick"],
      [745, 240, "question"],
    ],
    terrain: [
      [550, 350, 90, 80, "ruin"],
      [855, 325, 100, 105, "ruin"],
    ],
    enemies: [
      [475, 430, 520, 42],
      [795, 740, 825, 45],
    ],
  },
  {
    id: "castle",
    name: "The next-chapter castle",
    sky: "#34334f",
    soil: "#51465d",
    tile: "#79657c",
    edge: "#b49cad",
    accent: "#f1c766",
    blocks: [
      [325, 260, "question"],
      [365, 260, "brick"],
      [405, 260, "brick"],
      [690, 220, "question"],
      [730, 220, "brick"],
    ],
    terrain: [
      [520, 340, 110, 26, "ledge"],
      [845, 350, 70, 80, "ruin"],
      [950, 320, 70, 110, "ruin"],
    ],
    enemies: [
      [465, 415, 500, 37],
      [790, 740, 825, 42],
    ],
  },
];

export const enemyKinds = {
  bug: { name: "Byte bug", hp: 1, h: 30, w: 32 },
  hopper: { name: "Loop hopper", hp: 1, h: 34, w: 30 },
  drone: { name: "Cloud drone", hp: 1, h: 26, w: 38 },
  sentry: { name: "Armored sentry", hp: 2, h: 42, w: 34 },
};
const sceneEnemies = [
  ["bug", "hopper"],
  ["hopper", "sentry"],
  ["drone", "drone"],
  ["hopper", "sentry"],
  ["sentry", "drone"],
];

export function createScene(stage) {
  const scene = scenes[stage];
  return {
    ...scene,
    solids: [
      ...scene.blocks.map(([x, y, type], index) => ({
        id: `block-${index}`,
        x,
        y,
        w: 40,
        h: 32,
        type,
        destroyed: false,
        used: false,
        bump: 0,
      })),
      ...scene.terrain.map(([x, y, w, h, type], index) => ({
        id: `terrain-${index}`,
        x,
        y,
        w,
        h,
        type,
        destination: stage === 0 && type === "pipe" ? "languages" : undefined,
      })),
    ],
    stage,
    enemies: scene.enemies.map(([x, min, max, speed], index) => {
      const kind = sceneEnemies[stage][index],
        spec = enemyKinds[kind];
      const baseY = kind === "drone" ? 330 : 430 - spec.h;
      return {
        id: `enemy-${index}`,
        kind,
        ...spec,
        x,
        y: baseY,
        baseY,
        previousY: baseY,
        min,
        max,
        speed: kind === "sentry" ? speed * 0.7 : speed,
        direction: index % 2 ? -1 : 1,
        age: index * 0.8,
        dead: false,
        deathTimer: 0,
        flash: 0,
      };
    }),
    particles: [],
    coins: [
      { x: 240, y: 394 },
      { x: 290, y: 394 },
      { x: 1045, y: 395 },
      ...scene.blocks.map(([x, y]) => ({ x: x + 20, y: y - 24 })),
      ...scene.terrain.map(([x, y, w]) => ({ x: x + w / 2, y: y - 23 })),
    ],
  };
}
