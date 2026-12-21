import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveHorizontalCollision,
  resolveVerticalLanding,
} from "./collision.js";

const block = { x: 5, y: 1, width: 2, height: 2 };

test("horizontal movement stops before an overlapping solid", () => {
  const result = resolveHorizontalCollision({
    currentX: 3,
    nextX: 4.2,
    currentY: 0,
    playerWidth: 1,
    playerHeight: 2,
    collisions: [block],
  });
  assert.equal(result, 3);
});

test("horizontal movement remains free outside a solid", () => {
  const result = resolveHorizontalCollision({
    currentX: 1,
    nextX: 2,
    currentY: 0,
    playerWidth: 1,
    playerHeight: 2,
    collisions: [block],
  });
  assert.equal(result, 2);
});

test("falling feet land on the highest crossed platform top", () => {
  const result = resolveVerticalLanding({
    currentY: 3,
    nextY: 1,
    playerX: 5,
    playerWidth: 1,
    collisions: [block],
  });
  assert.equal(result, 2);
});

test("upward movement never snaps to a platform", () => {
  const result = resolveVerticalLanding({
    currentY: 1,
    nextY: 3,
    playerX: 5,
    playerWidth: 1,
    collisions: [block],
  });
  assert.equal(result, null);
});
