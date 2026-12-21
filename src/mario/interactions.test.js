import test from "node:test";
import assert from "node:assert/strict";
import { createScene, scenes } from "./scenes.js";
import {
  hitBlock,
  stepScenery,
  createLife,
  damagePlayer,
  stepLife,
  stompEnemies,
  RETRY_DELAY,
  RESPAWN_PROTECTION,
} from "./interactions.js";
import {
  newPlayer,
  stepPlayer,
  PLAYER_HEIGHT,
  FLOOR,
  WIDTH,
} from "./physics.js";
import { advanceGuide, chapters, storyIndex } from "./story.js";

test("five scenes have different scenery and solid layouts; runtime mutations are isolated", () => {
  assert.equal(new Set(scenes.map((s) => s.id)).size, 5);
  assert.equal(new Set(scenes.map((s) => JSON.stringify(s.terrain))).size, 5);
  const first = createScene(0),
    second = createScene(0);
  first.solids[0].used = true;
  first.enemies[0].x = 0;
  assert.equal(second.solids[0].used, false);
  assert.notEqual(second.enemies[0].x, 0);
});

test("a real upward head collision bumps a question block and awards once", () => {
  const scene = createScene(0),
    block = scene.solids.find((b) => b.type === "question"),
    p = newPlayer();
  p.x = block.x + 6;
  const hits = [];
  for (let i = 0; i < 50; i++)
    stepPlayer(p, { direction: 0, jump: i === 0 }, 1 / 60, scene.solids, (b) =>
      hits.push(hitBlock(b, scene)),
    );
  assert.equal(hits[0].type, "reward");
  assert.equal(block.used, true);
  assert.equal(block.destroyed, false);
  assert.equal(hitBlock(block, scene).type, "bump");
  assert.equal(scene.particles.filter((p) => p.type === "reward").length, 1);
});

test("brick destruction produces debris and removes its collider", () => {
  const scene = createScene(0),
    block = scene.solids.find((b) => b.type === "brick");
  assert.equal(hitBlock(block, scene).type, "break");
  assert.equal(block.destroyed, true);
  assert.equal(scene.particles.length, 4);
  assert.equal(hitBlock(block, scene), null);
  const p = newPlayer();
  p.x = block.x + 6;
  let blocked = false;
  for (let i = 0; i < 45; i++)
    stepPlayer(
      p,
      { direction: 0, jump: i === 0 },
      1 / 60,
      scene.solids,
      (b) => {
        if (b === block) blocked = true;
      },
    );
  assert.equal(blocked, false);
  stepScenery(scene, 1, false);
  stepScenery(scene, 0.1, false);
  assert.equal(scene.particles.length, 0);
});

test("side contacts and landings do not break bricks", () => {
  const scene = createScene(0),
    block = scene.solids.find((b) => b.type === "brick");
  const p = newPlayer();
  p.x = block.x + 4;
  p.y = block.y - PLAYER_HEIGHT - 30;
  p.vy = 100;
  p.grounded = false;
  p.coyote = 0;
  for (let i = 0; i < 30; i++)
    stepPlayer(p, { direction: 0 }, 1 / 60, scene.solids, (b) =>
      hitBlock(b, scene),
    );
  assert.equal(block.destroyed, false);
  assert.equal(p.y, block.y - PLAYER_HEIGHT);
});

test("patrol enemies reverse at both limits and freeze when reading", () => {
  const scene = createScene(0),
    enemy = scene.enemies[0];
  enemy.x = enemy.max - 1;
  enemy.direction = 1;
  stepScenery(scene, 0.1);
  assert.equal(enemy.direction, -1);
  enemy.x = enemy.min + 1;
  enemy.direction = -1;
  stepScenery(scene, 0.1);
  assert.equal(enemy.direction, 1);
  const x = enemy.x;
  stepScenery(scene, 1, false);
  assert.equal(enemy.x, x);
});

test("enemy contact kills once, animates, then respawns at the contact spot with protection", () => {
  const scene = createScene(0),
    life = createLife(),
    p = newPlayer();
  p.x = scene.enemies[0].x;
  const x = p.x;
  scene.solids[1].destroyed = true;
  scene.solids[0].used = true;
  assert.equal(damagePlayer(p, life, scene), true);
  assert.equal(damagePlayer(p, life, scene), false);
  assert.equal(life.deaths, 1);
  stepLife(p, life, 0.2);
  assert.equal(life.dead, true);
  assert.ok(p.y < FLOOR - PLAYER_HEIGHT);
  for (let i = 0; i < Math.ceil(RETRY_DELAY * 60); i++)
    stepLife(p, life, 1 / 60);
  assert.equal(life.dead, false);
  assert.equal(p.x, x);
  assert.equal(p.y, FLOOR - PLAYER_HEIGHT);
  assert.ok(life.immune > 0);
  assert.equal(damagePlayer(p, life, scene), false);
  assert.equal(scene.solids[1].destroyed, true);
  assert.equal(scene.solids[0].used, true);
  stepLife(p, life, RESPAWN_PROTECTION + 0.1);
  assert.equal(damagePlayer(p, life, scene), true);
  assert.equal(life.deaths, 2);
});

test("jumping clear is safe and landing from above defeats the enemy", () => {
  const scene = createScene(0),
    p = newPlayer(),
    life = createLife();
  p.x = scene.enemies[0].x;
  p.y = scene.enemies[0].y - PLAYER_HEIGHT - 5;
  assert.equal(damagePlayer(p, life, scene), false);
  const previousFeet = p.y + PLAYER_HEIGHT;
  p.y += 6;
  p.vy = 100;
  assert.equal(stompEnemies(p, scene, previousFeet).length, 1);
  assert.equal(damagePlayer(p, life, scene), false);
});

for (const fps of [30, 60])
  test(`every scene remains traversable with enemies and guided reading at ${fps} FPS`, () => {
    for (let stage = 0; stage < scenes.length; stage++) {
      const scene = createScene(stage),
        life = createLife(),
        p = newPlayer(),
        guide = { entry: -1, remaining: 0 };
      const seen = new Set();
      for (let tick = 0; tick < fps * 220 && p.x <= 1090; tick++) {
        const dt = 1 / fps;
        stepLife(p, life, dt);
        if (life.dead) continue;
        if (life.immune > 0) {
          guide.entry = storyIndex((p.x / WIDTH) * 100, chapters[stage].length);
          guide.remaining = 0;
        }
        const input = advanceGuide(
          guide,
          p,
          chapters[stage].length,
          dt,
          scene.solids,
          scene.enemies,
        );
        seen.add(guide.entry);
        stepPlayer(p, input, dt, scene.solids, (b) => hitBlock(b, scene));
        stepScenery(scene, dt, input.direction !== 0);
        damagePlayer(p, life, scene);
      }
      assert.ok(
        p.x > 1090,
        `${scene.id} stuck at ${p.x} with ${life.deaths} retries`,
      );
      assert.equal(seen.size, chapters[stage].length);
      assert.ok(life.deaths < 8, `${scene.id} has a retry loop`);
    }
  });
