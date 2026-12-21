import test from "node:test";
import assert from "node:assert/strict";
import { createScene, enemyKinds } from "./scenes.js";
import {
  createCombat,
  stepCombat,
  stompEnemies,
  damagePlayer,
  createLife,
  stepLife,
  stepScenery,
  hitBlock,
} from "./interactions.js";
import { newPlayer, stepPlayer, PLAYER_HEIGHT, WIDTH } from "./physics.js";
import { journeyExit, sceneStories } from "./journey.js";
import { advanceGuide, chapters, storyIndex } from "./story.js";

test("descending stomp defeats an armored sentry and bounces the player; side contact still hurts", () => {
  const scene = createScene(4),
    enemy = scene.enemies[0],
    p = newPlayer(),
    life = createLife();
  p.x = enemy.x;
  p.y = enemy.y - PLAYER_HEIGHT + 5;
  p.vy = 250;
  assert.equal(enemy.hp, 2);
  assert.deepEqual(stompEnemies(p, scene, enemy.y - 5), [enemy.id]);
  assert.equal(enemy.dead, true);
  assert.ok(p.vy < 0);
  assert.equal(damagePlayer(p, life, scene), false);
  assert.deepEqual(stompEnemies(p, scene, enemy.y - 5), []);
  const another = createScene(0);
  p.x = another.enemies[0].x;
  p.y = 430 - PLAYER_HEIGHT;
  p.vy = 0;
  assert.deepEqual(stompEnemies(p, another, 430), []);
  assert.equal(damagePlayer(p, life, another), true);
});

test("code pulses defeat bugs once; sentries absorb the first hit", () => {
  for (const stage of [0, 4]) {
    const scene = createScene(stage),
      enemy = scene.enemies[0],
      p = newPlayer(),
      combat = createCombat();
    p.x = enemy.x - 100;
    const hits = [];
    for (let i = 0; i < 20; i++)
      hits.push(...stepCombat(p, scene, combat, 1 / 60, i === 0).defeated);
    if (stage === 0) {
      assert.equal(enemy.dead, true);
      assert.equal(hits.length, 1);
    } else {
      assert.equal(enemy.dead, false);
      assert.equal(enemy.hp, 1);
    }
    for (let i = 0; i < 60; i++)
      hits.push(...stepCombat(p, scene, combat, 1 / 60, true).defeated);
    assert.equal(enemy.dead, true);
    assert.equal(hits.length, 1);
  }
});

test("pulse cooldown, walls, expiry and left-facing fire work", () => {
  const scene = createScene(0),
    p = newPlayer(),
    combat = createCombat();
  scene.enemies = [];
  p.x = 300;
  assert.equal(stepCombat(p, scene, combat, 1 / 60, true).fired, true);
  assert.equal(stepCombat(p, scene, combat, 1 / 60, true).fired, false);
  p.facing = -1;
  combat.cooldown = 0;
  stepCombat(p, scene, combat, 1 / 60, true);
  assert.ok(combat.shots.some((s) => s.vx < 0));
  for (let i = 0; i < 60; i++) stepCombat(p, scene, combat, 1 / 60, false);
  assert.equal(combat.shots.length, 0);
  const wallScene = createScene(0);
  wallScene.solids = [{ x: 330, y: 330, w: 40, h: 100 }];
  wallScene.enemies[0].x = 390;
  p.facing = 1;
  for (let i = 0; i < 40; i++)
    stepCombat(p, wallScene, combat, 1 / 60, i === 0);
  assert.equal(wallScene.enemies[0].dead, false);
  assert.equal(combat.shots.length, 0);
});

test("enemy families have different silhouettes, health and movement", () => {
  assert.equal(Object.keys(enemyKinds).length, 4);
  const ground = createScene(0),
    sky = createScene(2);
  stepScenery(ground, 0.2);
  stepScenery(sky, 0.2);
  assert.equal(ground.enemies[0].y, ground.enemies[0].baseY);
  assert.notEqual(ground.enemies[1].y, ground.enemies[1].baseY);
  assert.notEqual(sky.enemies[0].y, sky.enemies[0].baseY);
  assert.equal(createScene(4).enemies[0].hp, 2);
});

test("portals continue the journey; only the final chapter can finish after all five exits", () => {
  let visited = new Set();
  for (let stage = 0; stage < 5; stage++) {
    const result = journeyExit(stage, visited);
    visited = result.explored;
    assert.equal(result.complete, stage === 4);
    assert.equal(result.next, stage === 4 ? null : stage + 1);
  }
  assert.equal(journeyExit(4, new Set()).complete, false);
  assert.equal(journeyExit(4, new Set()).next, 0);
  assert.equal(journeyExit(2, new Set([0, 1, 3, 4])).complete, false);
  assert.deepEqual(
    sceneStories.map((s) => s.section),
    ["Profile", "Experience", "Skills", "Education", "Contact"],
  );
});

for (const fps of [30, 60])
  test(`full combat journey completes through every CV chapter at ${fps} FPS`, () => {
    let visited = new Set(),
      kills = 0;
    for (let stage = 0; stage < 5; stage++) {
      const scene = createScene(stage),
        life = createLife(),
        p = newPlayer(),
        combat = createCombat(),
        guide = { entry: -1, remaining: 0 };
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
          ),
          previousFeet = p.y + PLAYER_HEIGHT;
        stepPlayer(p, input, dt, scene.solids, (b) => hitBlock(b, scene));
        stepScenery(scene, dt, input.direction !== 0);
        kills += stepCombat(p, scene, combat, dt, input.direction !== 0)
          .defeated.length;
        kills += stompEnemies(p, scene, previousFeet).length;
        damagePlayer(p, life, scene);
      }
      assert.ok(p.x > 1090, `${scene.id} stuck at ${p.x}`);
      const result = journeyExit(stage, visited);
      visited = result.explored;
      assert.equal(result.complete, stage === 4);
    }
    assert.ok(kills >= 4, `Only ${kills} enemies defeated`);
    assert.equal(visited.size, 5);
  });

test("standing is hit by an overhead enemy, crouching fits beneath it", () => {
  const scene = createScene(2);
  const p = newPlayer();
  scene.enemies = [{ ...scene.enemies[0], x: p.x, y: 354, h: 26 }];
  stepPlayer(p, { direction: 0, crouch: true }, 1 / 60, []);
  assert.equal(damagePlayer(p, createLife(), scene), false);
  stepPlayer(p, { direction: 0 }, 1 / 60, []);
  assert.equal(damagePlayer(p, createLife(), scene), true);
});

for (const fps of [30, 60, 120])
  test(`landing on every enemy type defeats it before contact damage at ${fps} FPS, including crouched jumps`, () => {
    for (const kind of Object.keys(enemyKinds)) {
      for (const crouch of [false, true]) {
        const scene = createScene(
          kind === "drone" ? 2 : kind === "sentry" ? 4 : 0,
        );
        const enemy = scene.enemies.find((e) => e.kind === kind);
        scene.enemies = [enemy];
        scene.solids = [];
        const p = newPlayer(),
          life = createLife();
        p.x = enemy.x;
        p.y = enemy.y - PLAYER_HEIGHT - 28;
        p.vy = 240;
        p.grounded = false;
        p.coyote = 0;
        for (let i = 0; i < fps && !enemy.dead; i++) {
          const feet = p.y + PLAYER_HEIGHT;
          stepPlayer(p, { direction: 0, crouch }, 1 / fps, []);
          stepScenery(scene, 1 / fps);
          stompEnemies(p, scene, feet);
          assert.equal(
            damagePlayer(p, life, scene),
            false,
            `${kind} killed the player during a top landing`,
          );
        }
        assert.equal(enemy.dead, true, `${kind} was not defeated`);
        assert.ok(p.vy < 0, "A stomp should bounce the character");
      }
    }
  });
