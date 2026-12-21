import test from "node:test";
import assert from "node:assert/strict";
import {
  FLOOR,
  PLAYER_HEIGHT,
  WIDTH,
  newPlayer,
  stepPlayer,
  movementDirection,
} from "./physics.js";

test("player accelerates, brakes and stays within the world", () => {
  const p = newPlayer();
  stepPlayer(p, { direction: 1 }, 1 / 60);
  assert.ok(p.vx > 0 && p.vx < 245);
  for (let i = 0; i < 60; i++) stepPlayer(p, { direction: 0 }, 1 / 60);
  assert.ok(Math.abs(p.vx) < 0.01);
  for (let i = 0; i < 300; i++) stepPlayer(p, { direction: -1 }, 1 / 60);
  assert.equal(p.x, 8);
  assert.equal(p.y, FLOOR - PLAYER_HEIGHT);
  p.x = WIDTH - 37;
  for (let i = 0; i < 30; i++) stepPlayer(p, { direction: 1 }, 1 / 60);
  assert.equal(p.x, WIDTH - 36);
});

test("jump clears the pipe height, forbids midair jumps and lands", () => {
  const p = newPlayer();
  assert.equal(stepPlayer(p, { direction: 0, jump: true }, 1 / 60), true);
  let highest = p.y;
  for (let i = 0; i < 15; i++) {
    stepPlayer(p, { direction: 0 }, 1 / 60);
    highest = Math.min(highest, p.y);
  }
  assert.equal(stepPlayer(p, { direction: 0, jump: true }, 1 / 60), false);
  for (let i = 0; i < 70; i++) {
    stepPlayer(p, { direction: 0 }, 1 / 60);
    highest = Math.min(highest, p.y);
  }
  assert.ok(FLOOR - PLAYER_HEIGHT - highest > 90);
  assert.equal(p.grounded, true);
  assert.equal(p.y, FLOOR - PLAYER_HEIGHT);
});

test("solid pipe blocks horizontal movement and supports landing", () => {
  const p = newPlayer();
  p.x = 850;
  for (let i = 0; i < 50; i++) stepPlayer(p, { direction: 1 }, 1 / 60);
  assert.equal(p.x, 858);
  p.x = 900;
  p.y = 240;
  p.vy = 200;
  p.grounded = false;
  p.coyote = 0;
  for (let i = 0; i < 30; i++) stepPlayer(p, { direction: 0 }, 1 / 60);
  assert.equal(p.y, 350 - PLAYER_HEIGHT);
  assert.equal(p.grounded, true);
});

test("buffered jump fires after landing and coyote jump works just past a ledge", () => {
  const p = newPlayer();
  p.y = FLOOR - PLAYER_HEIGHT - 3;
  p.vy = 250;
  p.grounded = false;
  p.coyote = 0;
  assert.equal(stepPlayer(p, { direction: 0, jump: true }, 1 / 60), false);
  assert.equal(stepPlayer(p, { direction: 0 }, 1 / 60), true);
  const q = newPlayer();
  q.grounded = false;
  q.coyote = 0.07;
  q.y = 250;
  assert.equal(stepPlayer(q, { direction: 1, jump: true }, 1 / 60), true);
});

for (const fps of [30, 60, 120])
  test(`automatic route reaches the flag at ${fps} FPS`, () => {
    const p = newPlayer();
    for (let i = 0; i < fps * 10 && p.x < 1091; i++) {
      const jump =
        p.grounded &&
        ((p.x > 440 && p.x < 520) ||
          (p.x > 625 && p.x < 704) ||
          (p.x > 810 && p.x < 890));
      stepPlayer(p, { direction: 1, jump }, 1 / fps);
    }
    assert.ok(p.x > 1090, `route stopped at ${p.x}`);
  });

test("keyboard and touch input remain finite with unset controls", () => {
  assert.equal(movementDirection(new Set()), 0);
  assert.equal(movementDirection(new Set(["arrowright"])), 1);
  assert.equal(movementDirection(new Set(["a"])), -1);
  assert.equal(movementDirection(new Set(), { right: true }), 1);
  assert.equal(movementDirection(new Set(), { left: true }), -1);
  assert.equal(movementDirection(new Set(["d"]), { left: true }), 0);
});

test("crouch keeps feet planted, slows movement and only stands with headroom", () => {
  const p = newPlayer();
  const ceiling = [{ x: 200, y: 340, w: 110, h: 35 }];
  stepPlayer(p, { direction: 0, crouch: true }, 1 / 60, ceiling);
  assert.equal(p.crouching, true);
  assert.equal(p.y + PLAYER_HEIGHT, FLOOR);
  for (let i = 0; i < 90; i++)
    stepPlayer(p, { direction: 1, crouch: true, run: true }, 1 / 60, ceiling);
  assert.ok(
    p.x > 220 && p.x < 310,
    `Crouch did not pass under the ceiling: ${p.x}`,
  );
  assert.ok(p.vx <= 95);
  stepPlayer(p, { direction: 0 }, 1 / 60, ceiling);
  assert.equal(
    p.crouching,
    true,
    "Releasing Down must not stand inside a ceiling",
  );
  for (let i = 0; i < 75; i++) stepPlayer(p, { direction: 1 }, 1 / 60, ceiling);
  assert.equal(p.crouching, false);
  assert.equal(p.y + PLAYER_HEIGHT, FLOOR);
});

test("crouching jump uses the shorter head collider and lands at the same feet position", () => {
  const p = newPlayer();
  const ceiling = [{ x: 100, y: 300, w: 100, h: 30 }];
  let hits = 0;
  for (let i = 0; i < 90; i++)
    stepPlayer(
      p,
      { direction: 0, crouch: true, jump: i === 0 },
      1 / 60,
      ceiling,
      () => hits++,
    );
  assert.equal(hits, 1);
  assert.equal(p.grounded, true);
  assert.equal(p.y + PLAYER_HEIGHT, FLOOR);
});
