import test from "node:test";
import assert from "node:assert/strict";
import { newPlayer, PLAYER_HEIGHT, stepPlayer } from "./physics.js";
import { createScene } from "./scenes.js";
import {
  availablePipe,
  alignedWithPipe,
  ceilingExit,
  beginPipe,
  stepPipe,
  PIPE_TIME,
  createLanguageRoom,
  beginCastle,
  stepCastle,
  CASTLE_DOOR,
} from "./travel.js";
import { skyFacts, languageEntry } from "./skyFacts.js";
import { chapters } from "./story.js";
import { resume } from "../data/resume.js";

test("language pipe requires standing over the opening; side contact and midair crouch cannot enter", () => {
  const scene = createScene(0),
    pipe = scene.solids.find((b) => b.destination),
    p = newPlayer();
  assert.ok(pipe);
  p.x = pipe.x + pipe.w / 2 - 14;
  assert.equal(availablePipe(p, scene), null);
  p.y = pipe.y - PLAYER_HEIGHT;
  p.grounded = false;
  assert.equal(availablePipe(p, scene), null);
  p.grounded = true;
  assert.equal(availablePipe(p, scene), pipe);
  p.x = pipe.x - 28;
  assert.equal(availablePipe(p, scene), null);
  assert.equal(
    createScene(1).solids.some((b) => b.destination),
    false,
  );
});

for (const fps of [30, 60, 120]) {
  test(`pipe descent and return emergence preserve feet and position at ${fps} FPS`, () => {
    const scene = createScene(0),
      pipe = scene.solids.find((b) => b.destination),
      p = newPlayer();
    const saved = { scene, pipe };
    scene.solids[0].used = true;
    scene.enemies[0].dead = true;
    for (const phase of ["sink", "rise"]) {
      const trip = beginPipe(p, pipe, phase);
      let complete = false;
      for (let i = 0; i < fps * (PIPE_TIME + 0.2); i++)
        complete = stepPipe(p, trip, 1 / fps);
      assert.equal(complete, true);
      assert.equal(p.x + 14, pipe.x + pipe.w / 2);
      assert.equal(p.y + PLAYER_HEIGHT, pipe.y + (phase === "sink" ? 100 : 0));
    }
    assert.equal(saved.scene.solids[0].used, true);
    assert.equal(saved.scene.enemies[0].dead, true);
    const room = createLanguageRoom();
    assert.equal(room.enemies.length, 0);
    assert.equal(room.solids[0].id, "arrival-pipe");
    assert.equal(room.solids[0].destination, undefined);
    assert.equal(room.solids[1].destination, "return");
    assert.notEqual(room.solids[0].x, room.solids[1].x);
    assert.equal(room.stage, -1);
  });
  test(`castle finishes only after walking into the doorway and disappearing at ${fps} FPS`, () => {
    const p = newPlayer(),
      entrance = beginCastle(p);
    p.x = 1091;
    assert.equal(stepCastle(p, entrance, 1 / fps, []), false);
    let finishes = 0;
    for (let i = 0; i < fps * 4; i++) {
      if (stepCastle(p, entrance, 1 / fps, [])) {
        finishes++;
        assert.equal(p.x, CASTLE_DOOR);
        assert.equal(p.castleFade, 0);
      }
    }
    assert.equal(finishes, 1);
    assert.equal(entrance.complete, true);
  });
}

test("story leaves retain every CV detail and language proficiency from the authoritative data", () => {
  for (const chapter of chapters)
    for (const entry of chapter) {
      const facts = skyFacts(entry);
      assert.ok(facts.length > 0);
      for (const text of [
        ...(entry.bullets || []),
        ...(entry.tags || []),
        entry.description,
        entry.note,
      ].filter(Boolean))
        assert.ok(
          facts.some((f) => f.title === text) ||
            facts
              .map((f) => f.text || "")
              .join(" ")
              .includes(text),
        );
      for (const detail of entry.details || []) {
        const leaves = facts.filter((f) => f.title === detail.label);
        assert.equal(leaves.map((f) => f.text).join(" "), detail.context);
        assert.ok(leaves.every((f) => f.source === detail.source));
      }
      for (const link of entry.links || [])
        assert.ok(
          facts.some((f) => f.href === link.href && f.label === link.label),
        );
    }
  assert.deepEqual(
    skyFacts(languageEntry),
    resume.spokenLanguages.map((l) => ({ title: l.name.en, text: l.level.en })),
  );
});

for (const fps of [30, 60, 120])
  test(`underground entrance drops from above and separate ceiling exit requires a jump at ${fps} FPS`, () => {
    const room = createLanguageRoom(),
      p = newPlayer(),
      entry = room.solids[0],
      exit = room.solids[1];
    let trip = beginPipe(p, entry, "drop");
    const startY = p.y;
    for (let i = 0; i < fps; i++) stepPipe(p, trip, 1 / fps);
    assert.ok(p.y > startY);
    assert.ok(p.y > entry.y + entry.h);
    assert.equal(p.grounded, false);
    for (let i = 0; i < fps; i++)
      stepPlayer(p, { direction: 0 }, 1 / fps, room.solids);
    assert.equal(p.y + PLAYER_HEIGHT, 430);
    p.x = exit.x + exit.w / 2 - 14;
    assert.equal(
      availablePipe(p, room),
      null,
      "Crouch cannot use the overhead exit",
    );
    assert.equal(ceilingExit(p, room), exit);
    trip = null;
    for (let i = 0; i < fps && !trip; i++)
      stepPlayer(
        p,
        { direction: 0, jump: i === 0 },
        1 / fps,
        room.solids,
        (block) => {
          if (block.destination === "return" && alignedWithPipe(p, block))
            trip = beginPipe(p, block, "climb");
        },
      );
    assert.ok(trip, "Jump must reach the exit opening");
    const exitStart = p.y;
    for (let i = 0; i < fps; i++) stepPipe(p, trip, 1 / fps);
    assert.ok(p.y < exitStart);
    assert.ok(p.y + PLAYER_HEIGHT < exit.y + exit.h);
    const returned = beginPipe(
      p,
      createScene(0).solids.find((b) => b.destination),
      "rise",
    );
    for (let i = 0; i < fps; i++) stepPipe(p, returned, 1 / fps);
    assert.equal(p.y + PLAYER_HEIGHT, returned.pipe.y);
  });
