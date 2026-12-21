import test from "node:test";
import assert from "node:assert/strict";
import { CHARACTER_FRAMES, CHARACTER_SHEET } from "./playerAnimations.js";

test("character atlas manifest contains every unique frame exactly once", () => {
  const indices = Object.values(CHARACTER_FRAMES).flat();
  assert.equal(indices.length, CHARACTER_SHEET.frameCount);
  assert.equal(new Set(indices).size, CHARACTER_SHEET.frameCount);
  assert.deepEqual(
    [...indices].sort((a, b) => a - b),
    Array.from({ length: CHARACTER_SHEET.frameCount }, (_, index) => index)
  );
});

test("character atlas dimensions match its declared grid", () => {
  assert.equal(CHARACTER_SHEET.frameWidth * CHARACTER_SHEET.columns, 2172);
  assert.equal(CHARACTER_SHEET.frameHeight * CHARACTER_SHEET.rows, 1600);
});
