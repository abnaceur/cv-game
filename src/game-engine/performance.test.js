import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

test("real-time simulation stays outside the React journey component", async () => {
  const source = await readFile(new URL("../journey/JourneyGame.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /requestAnimationFrame/);
  assert.match(source, /journey-engine-state/);
});

test("Phaser runtime throttles React state snapshots", async () => {
  const source = await readFile(new URL("./PhaserRuntime.jsx", import.meta.url), "utf8");
  assert.match(source, /import\("phaser"\)/);
  assert.match(source, /reportElapsed >= 100/);
  assert.match(source, /fixedStep: true, fps: 60/);
  assert.match(source, /coyoteTime = grounded \? \.11/);
  assert.match(source, /jumpBuffer = pressed \? \.14/);
  assert.match(source, /setVelocityY\(-590\)/);
});

test("career city uses platform physics and the train is retired", async () => {
  const runtime = await readFile(new URL("./PhaserRuntime.jsx", import.meta.url), "utf8");
  const journey = await readFile(new URL("../journey/JourneyGame.jsx", import.meta.url), "utf8");
  assert.match(runtime, /\[0, 1, 3, 5\]\.includes\(stage\)/);
  assert.doesNotMatch(runtime, /load\.svg\("train"/);
  assert.doesNotMatch(journey, /journey\/train\.svg/);
  assert.match(journey, /className="jump-control"/);
});

test("optimized runtime character atlas remains below one megabyte", async () => {
  const optimized = await stat(new URL("../../public/player/v3/character-atlas.webp", import.meta.url));
  const source = await stat(new URL("../../public/player/v3/character-atlas.png", import.meta.url));
  assert.ok(optimized.size < 1_000_000);
  assert.ok(optimized.size < source.size / 5);
});
